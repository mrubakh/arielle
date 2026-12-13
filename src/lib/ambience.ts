import { Platform } from 'react-native';

import { createLoop, type LoopPlayer } from './loopPlayer';
import { loadSettings } from './storage';

/** Background sounds that play under stories. All are generated, seamless loops. */
export const BACKGROUNDS = {
  pad: { label: 'Soft pad', source: require('../../assets/sound/pad.mp3') },
  rain: { label: 'Rain', source: require('../../assets/sound/rain.mp3') },
  waves: { label: 'Ocean', source: require('../../assets/sound/waves.mp3') },
  trees: { label: 'Trees', source: require('../../assets/sound/trees.mp3') },
} as const;

export type BackgroundKind = keyof typeof BACKGROUNDS;

/** At the top of the slider the music is about as loud as the voice. */
const MAX_VOLUME = 1;
/** The slider covers this many decibels, so each step sounds like the same change. */
const RANGE_DB = 36;

/** Maps the Settings slider (0 to 1) to a player volume. 0 is silent; the rest is even in loudness. */
export function volumeFor(position: number): number {
  const p = Math.min(1, Math.max(0, position));
  if (p <= 0.001) return 0;
  return MAX_VOLUME * Math.pow(10, ((p - 1) * RANGE_DB) / 20);
}

let player: LoopPlayer | undefined;
let playerKind: BackgroundKind | undefined;
/** Pauses the player once a fade-out ends. */
let pauseTimer: ReturnType<typeof setTimeout> | undefined;
/** Starts a fade-out later (after a story, or after a Settings sample). */
let stopTimer: ReturnType<typeof setTimeout> | undefined;
/** True while a story or the voice test is playing. */
let speaking = false;

function clearTimers() {
  if (pauseTimer) clearTimeout(pauseTimer);
  if (stopTimer) clearTimeout(stopTimer);
  pauseTimer = stopTimer = undefined;
}

function start(kind: BackgroundKind, position: number, fadeMs = 1200) {
  clearTimers();
  try {
    if (player && playerKind !== kind) {
      player.remove();
      player = undefined;
    }
    if (!player) {
      player = createLoop(BACKGROUNDS[kind].source);
      playerKind = kind;
    }
    player.play();
    player.setVolume(volumeFor(position), fadeMs);
  } catch {}
}

/** Fades the music out, then pauses it. */
function stop(fadeMs: number) {
  clearTimers();
  const p = player;
  if (!p) return;
  try {
    p.setVolume(0, fadeMs);
  } catch {}
  pauseTimer = setTimeout(() => {
    try {
      p.pause();
    } catch {}
  }, fadeMs + 50);
}

function stopLater(afterMs: number, fadeMs: number) {
  if (stopTimer) clearTimeout(stopTimer);
  stopTimer = setTimeout(() => stop(fadeMs), afterMs);
}

/** Softly brings in the music under a story, if one is picked. */
export function backgroundIn() {
  speaking = true;
  clearTimers();
  loadSettings()
    .then((s) => {
      if (s.background === 'off' || !(s.background in BACKGROUNDS) || !speaking) return;
      start(s.background as BackgroundKind, s.backgroundVolume);
    })
    .catch(() => {});
}

/** Lets the music linger a moment after a story, then fades it out. */
export function backgroundOut(delayMs = 600) {
  speaking = false;
  if (!player) return;
  if (delayMs <= 0) stop(300);
  else stopLater(delayMs, 1000);
}

/**
 * Applies a change from Settings right away. Off stops the music now. A sound change
 * plays at once: under the voice if it is talking, otherwise as a short sample.
 */
export function applyBackground(kind: BackgroundKind | 'off', position: number) {
  if (kind === 'off') {
    stop(200);
    return;
  }
  start(kind, position, 300);
  if (!speaking) stopLater(4000, 1200);
}

/** Follows the volume slider live while it is dragged, playing the music so you can hear it. */
export function setBackgroundVolumeLive(kind: BackgroundKind | 'off', position: number) {
  if (kind === 'off') return;
  clearTimers();
  try {
    if (!player || playerKind !== kind || !player.playing) start(kind, position, 120);
    else player.setVolume(volumeFor(position), 60);
  } catch {}
  if (!speaking) stopLater(2500, 1000);
}

/** Call when leaving Settings: a sample stops at once, music under a story carries on. */
export function endBackgroundPreview() {
  if (!speaking) stop(200);
}

/** For tests and debugging: what the music is doing now. */
export function backgroundState() {
  return { kind: playerKind, playing: !!player?.playing, volume: player?.volume ?? 0, speaking };
}

if (Platform.OS === 'web' && typeof window !== 'undefined') (window as any).__arielleMusic = backgroundState;
