import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { NARRATION } from '../data/narration';
import { clipKey, sentences } from './clipKey';
import { loadSettings } from './storage';

const BED_SOURCE = require('../../assets/sound/bed.mp3');
const BED_VOLUME = 0.06;
let bed: AudioPlayer | undefined;
let bedFade: ReturnType<typeof setInterval> | undefined;
let bedStopTimer: ReturnType<typeof setTimeout> | undefined;

function fadeBed(to: number, ms: number, then?: () => void) {
  if (!bed) return;
  if (bedFade) clearInterval(bedFade);
  const from = bed.volume;
  const steps = Math.max(1, Math.round(ms / 50));
  let i = 0;
  bedFade = setInterval(() => {
    i++;
    if (!bed) return clearInterval(bedFade);
    bed.volume = from + ((to - from) * i) / steps;
    if (i >= steps) {
      clearInterval(bedFade);
      bedFade = undefined;
      then?.();
    }
  }, 50);
}

/** Softly brings in the sound bed under a story, if the runner has it on. */
function bedIn() {
  if (bedStopTimer) clearTimeout(bedStopTimer);
  bedStopTimer = undefined;
  loadSettings()
    .then((s) => {
      if (!s.ambience || bedStopTimer) return;
      if (!bed) {
        bed = createAudioPlayer(BED_SOURCE);
        bed.loop = true;
        bed.volume = 0;
      }
      bed.play();
      fadeBed(BED_VOLUME, 1200);
    })
    .catch(() => {});
}

/** Lets the bed linger a moment after a story, then fades it out. */
function bedOut(delayMs = 1500) {
  if (!bed) return;
  if (bedStopTimer) clearTimeout(bedStopTimer);
  bedStopTimer = setTimeout(() => {
    fadeBed(0, 1800, () => {
      try {
        bed?.pause();
      } catch {}
    });
  }, delayMs);
}


let preferredVoice: string | undefined;
let voiceChecked = false;

/** Picks the best-sounding English voice the device has, once. Used only for lines with no recording. */
async function pickVoice() {
  if (voiceChecked) return;
  voiceChecked = true;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const en = voices.filter((v) => v.language?.toLowerCase().startsWith('en'));
    const rank = (q: string | undefined) => (q === 'Enhanced' ? 2 : q === 'Premium' ? 3 : 0);
    const preferredNames = ['Samantha', 'Ava', 'Zoe', 'Google US English', 'Karen', 'Daniel'];
    en.sort((a, b) => {
      const qa = rank(a.quality as string) + (preferredNames.some((n) => a.name?.includes(n)) ? 1 : 0);
      const qb = rank(b.quality as string) + (preferredNames.some((n) => b.name?.includes(n)) ? 1 : 0);
      return qb - qa;
    });
    preferredVoice = en[0]?.identifier;
  } catch {
    preferredVoice = undefined;
  }
}

let audioModeSet = false;
/** Lower the runner's music while Arielle talks, keep playing with the screen off, ignore the silent switch. */
function ensureAudioMode() {
  if (audioModeSet) return;
  audioModeSet = true;
  setAudioModeAsync({ interruptionMode: 'duckOthers', shouldPlayInBackground: true, playsInSilentMode: true }).catch(() => {});
}

/** The recordings for a line: the whole line, or one per sentence. Undefined if any piece is missing. */
function recordingsFor(text: string): number[] | undefined {
  const whole = NARRATION[clipKey(text)];
  if (whole) return [whole];
  const parts = sentences(text).map((s) => NARRATION[clipKey(s)]);
  return parts.length && parts.every(Boolean) ? parts : undefined;
}

let current: AudioPlayer | undefined;

function releaseCurrent() {
  const p = current;
  current = undefined;
  if (!p) return;
  try {
    p.pause();
    p.remove();
  } catch {}
}

export type SpeakHandle = { stop: () => void };

/** Speaks text and resolves when finished or stopped. Uses Arielle's recorded voice when it has one. */
export function speak(text: string, rate: number, onDone: () => void): SpeakHandle {
  let finished = false;
  const doneOnce = () => {
    if (finished) return;
    finished = true;
    clearTimeout(fallback);
    bedOut();
    onDone();
  };
  bedIn();
  // Safety net: some browsers never report that speech finished.
  const fallback = setTimeout(doneOnce, (spokenSeconds(text, rate) * 1.8 + 5) * 1000);

  const clips = recordingsFor(text);
  if (clips) {
    releaseCurrent();
    Speech.stop();
    ensureAudioMode();
    let i = 0;
    const playPiece = () => {
      if (finished) return;
      if (i >= clips.length) return doneOnce();
      try {
        const player = createAudioPlayer(clips[i++]);
        current = player;
        player.setPlaybackRate(rate, 'high');
        player.addListener('playbackStatusUpdate', (status) => {
          if (player !== current) return;
          if (status.didJustFinish) {
            releaseCurrent();
            setTimeout(playPiece, 120);
          }
        });
        player.play();
      } catch {
        releaseCurrent();
        doneOnce();
      }
    };
    playPiece();
    return {
      stop: () => {
        releaseCurrent();
        doneOnce();
      },
    };
  }

  pickVoice().finally(() => {
    if (finished) return;
    try {
      Speech.speak(text, {
        language: 'en-US',
        voice: preferredVoice,
        rate,
        useApplicationAudioSession: false,
        onDone: doneOnce,
        onStopped: doneOnce,
        onError: doneOnce,
      });
    } catch {
      doneOnce();
    }
  });
  return {
    stop: () => {
      Speech.stop();
      doneOnce();
    },
  };
}

export function stopSpeaking() {
  bedOut(0);
  releaseCurrent();
  Speech.stop();
}

export function pauseSpeaking() {
  bedOut(0);
  if (current) {
    try {
      current.pause();
    } catch {}
    return;
  }
  Speech.pause().catch(() => Speech.stop());
}

export function resumeSpeaking() {
  if (current) {
    try {
      current.play();
    } catch {}
    return;
  }
  Speech.resume().catch(() => {});
}

/** Rough spoken duration in seconds at the given rate. About 2.6 words per second at rate 1. */
export function spokenSeconds(text: string, rate: number): number {
  const words = text.trim().split(/\s+/).length;
  return words / (2.6 * rate);
}
