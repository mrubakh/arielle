import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import { loadSettings } from './storage';

/** Background music that plays softly under stories. All three are generated, seamless loops. */
export const BACKGROUNDS = {
  pad: { label: 'Soft pad', source: require('../../assets/sound/pad.mp3') },
  rain: { label: 'Rain', source: require('../../assets/sound/rain.mp3') },
  piano: { label: 'Piano', source: require('../../assets/sound/piano.mp3') },
} as const;

export type BackgroundKind = keyof typeof BACKGROUNDS;

/** The loudest the music ever plays, far below Arielle's voice. */
const MAX_VOLUME = 0.05;

/** Maps the Settings slider (0 to 1) to a player volume, with finer control at the quiet end. */
export function volumeFor(position: number): number {
  const p = Math.min(1, Math.max(0, position));
  return MAX_VOLUME * Math.pow(p, 1.6);
}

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

function start(kind: BackgroundKind, position: number, fadeMs = 1200) {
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
    fadeTo(volumeFor(position), fadeMs);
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
      start(s.background, s.backgroundVolume);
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
 * Applies a change from Settings right away. Off stops the music now. A sound change
 * plays at once: under Arielle if she is talking, or as a short sample.
 */
export function applyBackground(kind: BackgroundKind | 'off', position: number) {
  if (kind === 'off') {
    stop(250);
    return;
  }
  start(kind, position, 400);
  if (!speaking) stopTimer = setTimeout(() => stop(1500), 4000);
}

/** Follows the volume slider live while it is dragged, playing the music so you can hear it. */
export function setBackgroundVolumeLive(kind: BackgroundKind | 'off', position: number) {
  if (kind === 'off') return;
  cancelStop();
  if (fade) clearInterval(fade);
  fade = undefined;
  try {
    if (!player || playerKind !== kind) start(kind, position, 150);
    else {
      if (!player.playing) player.play();
      player.volume = volumeFor(position);
    }
  } catch {}
  if (!speaking) stopTimer = setTimeout(() => stop(1200), 3000);
}
