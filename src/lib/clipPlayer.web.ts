import { Asset } from 'expo-asset';

import type { Clip } from './clipPlayer';
import { context } from './webAudio';

/**
 * Web version: a plain <audio> element, so speed changes keep the voice's pitch. Below full
 * volume the element is routed through a Web Audio gain node, because iPhone Safari ignores
 * an element's own volume. At full volume it stays unrouted, the safest way to always be heard.
 */
export function createClip(source: number, rate: number, volume: number, onEnd: () => void, _keepSessionOpen = false): Clip {
  const el = new Audio(Asset.fromModule(source).uri);
  el.preload = 'auto';
  el.playbackRate = rate;
  (el as any).preservesPitch = true;
  (el as any).webkitPreservesPitch = true;
  let gain: GainNode | undefined;
  let ended = false;
  el.onended = () => {
    if (!ended) {
      ended = true;
      onEnd();
    }
  };

  const apply = (v: number) => {
    const level = Math.min(1, Math.max(0, v));
    if (gain) {
      gain.gain.setTargetAtTime(level, gain.context.currentTime, 0.02);
      return;
    }
    if (level >= 0.999) {
      el.volume = 1;
      return;
    }
    try {
      const c = context();
      if (c.state === 'running') {
        gain = c.createGain();
        gain.gain.value = level;
        c.createMediaElementSource(el).connect(gain);
        gain.connect(c.destination);
        el.volume = 1;
        return;
      }
    } catch {}
    el.volume = level; // works everywhere except iPhone
  };
  apply(volume);

  return {
    play: () => {
      el.play().catch(() => {
        if (!ended) {
          ended = true;
          onEnd();
        }
      });
    },
    pause: () => el.pause(),
    setVolume: apply,
    remove: () => {
      ended = true;
      el.pause();
      el.removeAttribute('src');
      try {
        gain?.disconnect();
      } catch {}
    },
  };
}
