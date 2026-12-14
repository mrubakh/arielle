import { setAudioModeAsync } from 'expo-audio';
import { createClip, type Clip } from './clipPlayer';
import * as Speech from 'expo-speech';
import { NARRATION, NARRATION_VOICES } from '../data/narration';
import { currentSettings, loadSettings } from './storage';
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

loadSettings().catch(() => {});

/** The chosen narrator first, then the others, so a line missing in one voice still sounds human. */
function voiceOrder(preferred?: string): string[] {
  const chosen = preferred ?? currentSettings()?.narrator;
  const ids = NARRATION_VOICES.map((v) => v.id);
  return chosen && ids.includes(chosen) ? [chosen, ...ids.filter((id) => id !== chosen)] : ids;
}

/** The recordings for a line in one voice: the whole line, or one per sentence. Undefined if any piece is missing. */
function recordingsIn(voice: string, text: string): number[] | undefined {
  const clips = NARRATION[voice];
  if (!clips) return undefined;
  const whole = clips[clipKey(text)];
  if (whole) return [whole];
  const parts = sentences(text).map((s) => clips[clipKey(s)]);
  return parts.length && parts.every(Boolean) ? parts : undefined;
}

function recordingsFor(text: string, voice?: string): number[] | undefined {
  for (const v of voiceOrder(voice)) {
    const r = recordingsIn(v, text);
    if (r) return r;
  }
  return undefined;
}

let current: Clip | undefined;

function releaseCurrent() {
  const p = current;
  current = undefined;
  if (!p) return;
  try {
    p.remove();
  } catch {}
}

/** The narrator's loudness for a Settings slider position: 0 to 1 covers -24 dB to full. */
export function voiceVolumeFor(position: number): number {
  const p = Math.min(1, Math.max(0.05, position));
  return p >= 0.999 ? 1 : Math.pow(10, ((p - 1) * 24) / 20);
}

/** Changes the voice volume now, including a line that is already playing. */
export function setVoiceVolumeLive(position: number) {
  try {
    current?.setVolume(voiceVolumeFor(position));
  } catch {}
}

export type SpeakHandle = { stop: () => void };

/** Speaks text and resolves when finished or stopped. Uses Arielle's recorded voice when it has one. */
let speakCount = 0;

/** voice: a narrator id to use instead of the saved choice, e.g. for a preview in Settings. */
export function speak(text: string, rate: number, onDone: () => void, voice?: string): SpeakHandle {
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

  const clips = recordingsFor(text, voice);
  if (clips) {
    releaseCurrent();
    Speech.stop();
    ensureAudioMode();
    let i = 0;
    // Pieces of one line overlap by a moment (the next starts before the last is released),
    // and all but the last keep the audio session open, so the runner's own music stays
    // lowered for the whole line instead of popping back up between sentences.
    const drop = (clip?: Clip) => {
      if (!clip) return;
      if (clip === current) releaseCurrent();
      else
        try {
          clip.remove();
        } catch {}
    };
    const playPiece = (prev?: Clip) => {
      if (finished) return drop(prev);
      if (i >= clips.length) {
        drop(prev);
        return doneOnce();
      }
      try {
        const pos = currentSettings()?.voiceVolume ?? 1;
        const last = i === clips.length - 1;
        const clip: Clip = createClip(
          clips[i++],
          rate,
          voiceVolumeFor(pos),
          () => {
            if (clip !== current) return;
            setTimeout(() => playPiece(clip), 120);
          },
          !last,
        );
        current = clip;
        clip.play();
        if (prev)
          try {
            prev.remove();
          } catch {}
      } catch {
        drop(prev);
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
