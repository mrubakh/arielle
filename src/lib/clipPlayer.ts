import { createAudioPlayer } from 'expo-audio';

/** One recorded line playing once. Phone version (expo-audio). */
export type Clip = {
  play(): void;
  pause(): void;
  setVolume(v: number): void;
  remove(): void;
};

/**
 * keepSessionOpen: leave the audio session active when this clip ends, so other apps' music
 * stays lowered until the next clip of the same line starts. Releasing the clip lets it go.
 */
export function createClip(source: number, rate: number, volume: number, onEnd: () => void, keepSessionOpen = false): Clip {
  const p = createAudioPlayer(source, { keepAudioSessionActive: keepSessionOpen });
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
