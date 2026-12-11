import { Asset } from 'expo-asset';

import type { LoopPlayer } from './loopPlayer';

/**
 * Web version, built on the Web Audio API. A gain node sets the volume, because
 * iPhone Safari ignores the volume of an <audio> element, which made the music
 * full volume there with a slider that did nothing.
 */
let ctx: AudioContext | undefined;
const buffers = new Map<number, Promise<AudioBuffer>>();

function context(): AudioContext {
  if (!ctx) {
    // iPhone: Web Audio is silenced by the ring/silent switch unless the page asks for
    // "playback", the same treatment the narrator's voice already gets.
    try {
      const session = (navigator as any).audioSession;
      if (session && session.type !== 'playback') session.type = 'playback';
    } catch {}
    const C = (window as any).AudioContext || (window as any).webkitAudioContext;
    ctx = new C() as AudioContext;
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}

/**
 * Browsers (iPhone Safari above all) only let sound start from inside a tap. Music under a
 * story starts a moment after the tap, so wake the audio on the first touch anywhere and
 * keep it awake, playing one silent sample to fully unlock it.
 */
function unlock() {
  try {
    const c = context();
    const b = c.createBuffer(1, 1, 22050);
    const src = c.createBufferSource();
    src.buffer = b;
    src.connect(c.destination);
    src.start(0);
  } catch {}
}
if (typeof document !== 'undefined') {
  for (const ev of ['touchend', 'pointerup', 'click', 'keydown']) {
    document.addEventListener(ev, unlock, { capture: true, passive: true });
  }
}

function load(source: number): Promise<AudioBuffer> {
  let b = buffers.get(source);
  if (!b) {
    const uri = Asset.fromModule(source).uri;
    b = fetch(uri)
      .then((r) => r.arrayBuffer())
      .then((data) => new Promise<AudioBuffer>((ok, fail) => context().decodeAudioData(data, ok, fail)));
    b.catch(() => buffers.delete(source));
    buffers.set(source, b);
  }
  return b;
}

export function createLoop(source: number): LoopPlayer {
  const c = context();
  const gain = c.createGain();
  gain.gain.value = 0;
  gain.connect(c.destination);
  let node: AudioBufferSourceNode | undefined;
  let wantPlaying = false;
  let removed = false;
  let target = 0;
  load(source).catch(() => {});

  const stopNode = () => {
    try {
      node?.stop();
      node?.disconnect();
    } catch {}
    node = undefined;
  };

  const player: LoopPlayer & { __gain: GainNode } = {
    __gain: gain,
    play() {
      wantPlaying = true;
      context();
      if (node) return;
      load(source)
        .then((buf) => {
          if (!wantPlaying || removed || node) return;
          node = c.createBufferSource();
          node.buffer = buf;
          node.loop = true;
          node.connect(gain);
          node.start();
        })
        .catch(() => {});
    },
    pause() {
      wantPlaying = false;
      gain.gain.cancelScheduledValues(c.currentTime);
      gain.gain.setValueAtTime(target, c.currentTime);
      stopNode();
    },
    setVolume(v, rampMs = 0) {
      target = Math.min(1, Math.max(0, v));
      const now = c.currentTime;
      const g = gain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      // A short glide even for "instant" changes, so slider moves never click.
      g.linearRampToValueAtTime(target, now + Math.max(0.03, rampMs / 1000));
    },
    get volume() {
      return target;
    },
    get playing() {
      return wantPlaying;
    },
    remove() {
      removed = true;
      wantPlaying = false;
      stopNode();
      try {
        gain.disconnect();
      } catch {}
    },
  };
  return player;
}
