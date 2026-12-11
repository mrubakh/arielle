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
    const C = (window as any).AudioContext || (window as any).webkitAudioContext;
    ctx = new C() as AudioContext;
  }
  // Browsers start the context suspended until a tap; any tap that plays music resumes it.
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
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
