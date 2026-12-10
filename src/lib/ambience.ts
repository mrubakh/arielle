import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import { loadSettings } from './storage';

/** Background music that plays softly under stories. All three are generated, seamless loops. */
export const BACKGROUNDS = {
  pad: { label: 'Soft pad', source: require('../../assets/sound/pad.mp3') },
  rain: { label: 'Rain', source: require('../../assets/sound/rain.mp3') },
  piano: { label: 'Piano', source: require('../../assets/sound/piano.mp3') },
} as const;

export type BackgroundKind = keyof typeof BACKGROUNDS;
export type BackgroundLevel = 'low' | 'medium' | 'high';

/** Player volumes. Even "high" sits far below Arielle's voice. */
export const LEVELS: Record<BackgroundLevel, { label: string; volume: number }> = {
  low: { label: 'Quiet', volume: 0.03 },
  medium: { label: 'Medium', volume: 0.06 },
  high: { label: 'Louder', volume: 0.12 },
};

let player: AudioPlayer | undefined;
let playerKind: BackgroundKind | undefined;
let fade: ReturnType<typeof setInterval> | undefined;
let stopTimer: ReturnType<typeof setTimeout> | undefined;
/** True while Arielle is talking (a story or the voice test). */
let speaking = false;

function fadeTo(to: number, ms: number, then?: () => void) {
  if (!player) return;
  if (fade) clearInterval(fade);
  const p = player;
  const from = p.volume;
  const steps = Math.max(1, Math.round(ms / 50));
  let i = 0;
  fade = setInterval(() => {
    i++;
    if (player !== p) return clearInterval(fade);
    p.volume = Math.min(1, Math.max(0, i >= steps ? to : from + ((to - from) * i) / steps));
    if (i >= steps) {
      clearInterval(fade);
      fade = undefined;
      then?.();
    }
  }, 50);
}

function cancelStop() {
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = undefined;
}

function start(kind: BackgroundKind, level: BackgroundLevel, fadeMs = 1200) {
  cancelStop();
  try {
    if (player && playerKind !== kind) {
      player.remove();
      player = undefined;
    }
    if (!player) {
      player = createAudioPlayer(BACKGROUNDS[kind].source);
      player.loop = true;
      player.volume = 0;
      playerKind = kind;
    }
    player.play();
    fadeTo(LEVELS[level].volume, fadeMs);
  } catch {}
}

/** Fades the music out and pauses it. */
function stop(fadeMs: number) {
  cancelStop();
  fadeTo(0, fadeMs, () => {
    try {
      player?.pause();
    } catch {}
  });
}

/** Softly brings in the music under a story, if the runner has one picked. */
export function backgroundIn() {
  speaking = true;
  cancelStop();
  loadSettings()
    .then((s) => {
      if (s.background === 'off' || !speaking) return;
      start(s.background, s.backgroundLevel);
    })
    .catch(() => {});
}

/** Lets the music linger a moment after a story, then fades it out. */
export function backgroundOut(delayMs = 1500) {
  speaking = false;
  if (!player) return;
  cancelStop();
  stopTimer = setTimeout(() => stop(1800), delayMs);
}

/**
 * Applies a change from Settings right away. Off stops the music now. A sound or
 * volume change plays at once: under Arielle if she is talking, or as a short sample.
 */
export function applyBackground(kind: BackgroundKind | 'off', level: BackgroundLevel) {
  if (kind === 'off') {
    stop(250);
    return;
  }
  start(kind, level, 400);
  if (!speaking) stopTimer = setTimeout(() => stop(1500), 4000);
}
