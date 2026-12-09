import * as Speech from 'expo-speech';

let preferredVoice: string | undefined;
let voiceChecked = false;

/** Picks the best-sounding English voice the device has, once. */
async function pickVoice() {
  if (voiceChecked) return;
  voiceChecked = true;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const en = voices.filter((v) => v.language?.toLowerCase().startsWith('en'));
    const rank = (q: string | undefined) => (q === 'Enhanced' ? 2 : q === 'Premium' ? 3 : 0);
    const preferredNames = ['Samantha', 'Ava', 'Zoe', 'Google US English', 'Karen', 'Daniel'];
    en.sort((a, b) => {
      const qa = rank(a.quality as string) + (preferredNames.some((n) => a.name?.includes(n)) ? 1 : 0);
      const qb = rank(b.quality as string) + (preferredNames.some((n) => b.name?.includes(n)) ? 1 : 0);
      return qb - qa;
    });
    preferredVoice = en[0]?.identifier;
  } catch {
    preferredVoice = undefined;
  }
}

export type SpeakHandle = { stop: () => void };

/** Speaks text and resolves when finished or stopped. */
export function speak(text: string, rate: number, onDone: () => void): SpeakHandle {
  let finished = false;
  const done = () => {
    if (finished) return;
    finished = true;
    onDone();
  };
  // Safety net: some browsers never report that speech finished.
  const fallback = setTimeout(done, (spokenSeconds(text, rate) * 1.8 + 5) * 1000);
  const original = done;
  const doneOnce = () => {
    clearTimeout(fallback);
    original();
  };
  pickVoice().finally(() => {
    if (finished) return;
    try {
      Speech.speak(text, {
      language: 'en-US',
      voice: preferredVoice,
      rate,
      useApplicationAudioSession: false,
        onDone: doneOnce,
        onStopped: doneOnce,
        onError: doneOnce,
      });
    } catch {
      doneOnce();
    }
  });
  return {
    stop: () => {
      Speech.stop();
      doneOnce();
    },
  };
}

export function stopSpeaking() {
  Speech.stop();
}

export function pauseSpeaking() {
  Speech.pause().catch(() => Speech.stop());
}

export function resumeSpeaking() {
  Speech.resume().catch(() => {});
}

/** Rough spoken duration in seconds at the given rate. About 2.6 words per second at rate 1. */
export function spokenSeconds(text: string, rate: number): number {
  const words = text.trim().split(/\s+/).length;
  return words / (2.6 * rate);
}
