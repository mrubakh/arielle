import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { NARRATION } from '../data/narration';
import { clipKey, sentences } from './clipKey';
import { backgroundIn, backgroundOut } from './ambience';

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
let speakCount = 0;

export function speak(text: string, rate: number, onDone: () => void): SpeakHandle {
  let finished = false;
  const myTurn = ++speakCount;
  const doneOnce = () => {
    if (finished) return;
    finished = true;
    clearTimeout(fallback);
    // Only the latest line controls the music, so an older, replaced line can't stop it.
    if (myTurn === speakCount) backgroundOut();
    onDone();
  };
  backgroundIn();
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
  backgroundOut(0);
  releaseCurrent();
  Speech.stop();
}

export function pauseSpeaking() {
  backgroundOut(0);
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
