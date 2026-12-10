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
    p.volume = from + ((to - from) * i) / steps;
    if (i >= steps) {
      clearInterval(fade);
      fade = undefined;
      then?.();
    }
  }, 50);
}

function start(kind: BackgroundKind, level: BackgroundLevel) {
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = undefined;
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
    fadeTo(LEVELS[level].volume, 1200);
  } catch {}
}

/** Softly brings in the background under a story, if the runner has one picked. */
export function backgroundIn() {
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = undefined;
  loadSettings()
    .then((s) => {
      if (s.background === 'off' || stopTimer) return;
      start(s.background, s.backgroundLevel);
    })
    .catch(() => {});
}

/** Lets the background linger a moment after a story, then fades it out. */
export function backgroundOut(delayMs = 1500) {
  if (!player) return;
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = setTimeout(() => {
    fadeTo(0, 1800, () => {
      try {
        player?.pause();
      } catch {}
    });
  }, delayMs);
}

/** Plays a few seconds of a background at a level, for choosing in Settings. */
export function previewBackground(kind: BackgroundKind, level: BackgroundLevel) {
  start(kind, level);
  backgroundOut(4000);
}
