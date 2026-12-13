import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

/** A looping background sound with a volume that can glide. Phone version (expo-audio). */
export type LoopPlayer = {
  play(): void;
  pause(): void;
  /** Moves the volume to v (0 to 1) over rampMs. */
  setVolume(v: number, rampMs?: number): void;
  readonly volume: number;
  readonly playing: boolean;
  remove(): void;
};

export function createLoop(source: number): LoopPlayer {
  const p: AudioPlayer = createAudioPlayer(source);
  p.loop = true;
  p.volume = 0;
  let target = 0;
  let fade: ReturnType<typeof setInterval> | undefined;
  const clear = () => {
    if (fade) clearInterval(fade);
    fade = undefined;
  };
  return {
    play: () => p.play(),
    pause: () => {
      clear();
      p.pause();
    },
    setVolume(v, rampMs = 0) {
      clear();
      target = Math.min(1, Math.max(0, v));
      if (rampMs <= 0) {
        p.volume = target;
        return;
      }
      const from = p.volume;
      const steps = Math.max(1, Math.round(rampMs / 40));
      let i = 0;
      fade = setInterval(() => {
        i++;
        p.volume = i >= steps ? target : from + ((target - from) * i) / steps;
        if (i >= steps) clear();
      }, 40);
    },
    get volume() {
      return target;
    },
    get playing() {
      return p.playing;
    },
    remove: () => {
      clear();
      p.remove();
    },
  };
}
