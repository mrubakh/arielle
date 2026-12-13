import { createAudioPlayer } from 'expo-audio';

/** One recorded line playing once. Phone version (expo-audio). */
export type Clip = {
  play(): void;
  pause(): void;
  setVolume(v: number): void;
  remove(): void;
};

export function createClip(source: number, rate: number, volume: number, onEnd: () => void): Clip {
  const p = createAudioPlayer(source);
  p.setPlaybackRate(rate, 'high');
  p.volume = volume;
  let ended = false;
  p.addListener('playbackStatusUpdate', (status) => {
    if (status.didJustFinish && !ended) {
      ended = true;
      onEnd();
    }
  });
  return {
    play: () => p.play(),
    pause: () => p.pause(),
    setVolume: (v) => {
      p.volume = v;
    },
    remove: () => {
      ended = true;
      try {
        p.pause();
        p.remove();
      } catch {}
    },
  };
}
