import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export type Settings = {
  units: 'mi' | 'km';
  /** Speech rate, 0.8 to 1.2. */
  rate: number;
  length: 'auto' | 'short' | 'long';
  /** Background music under stories. */
  background: 'off' | 'pad' | 'rain' | 'waves' | 'trees';
  /** Music volume slider position, 0 to 1. */
  backgroundVolume: number;
  /** Which volume scale backgroundVolume was saved on; older saves are reset to the middle. */
  volumeScale?: number;
  /** Voice volume slider position, 0 to 1 (1 is full volume). */
  voiceVolume: number;
  /** Which narrator reads the stories, an id from NARRATION_VOICES. */
  narrator: string;
  onboarded: boolean;
};

export type RunRecord = {
  id: string;
  routeId: string;
  title: string;
  date: string;
  mode: 'live' | 'demo' | 'explore' | 'go';
  distanceM: number;
  durationS: number;
  stories: string[];
  /** Story ids, for drawing the recap map. */
  storyIds?: string[];
  /** A thinned copy of the GPS trail, [lat, lng] pairs. */
  trail?: [number, number][];
  /** Set once the stories were added to a Strava activity. */
  stravaActivity?: string;
};

const SETTINGS_KEY = 'arielle.settings.v1';
const RUNS_KEY = 'arielle.runs.v1';

export const DEFAULT_SETTINGS: Settings = { units: 'mi', rate: 1, length: 'auto', background: 'off', backgroundVolume: 0.5, volumeScale: 2, voiceVolume: 1, narrator: 'matilda', onboarded: false };

let cache: Settings | null = null;
const listeners = new Set<(s: Settings) => void>();

/** The settings already loaded, if any. */
export function currentSettings(): Settings | null {
  return cache;
}

export async function loadSettings(): Promise<Settings> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    const saved = raw ? JSON.parse(raw) : {};
    cache = { ...DEFAULT_SETTINGS, ...saved };
    // Piano was removed; anything unknown falls back to no music.
    if (!['off', 'pad', 'rain', 'waves', 'trees'].includes(cache!.background)) cache!.background = 'off';
    if (saved.backgroundVolume !== undefined && saved.volumeScale !== 2) {
      // The old scale topped out far quieter, so an old setting would be nearly silent now.
      cache!.backgroundVolume = 0.5;
      cache!.volumeScale = 2;
    }
  } catch {
    cache = { ...DEFAULT_SETTINGS };
  }
  return cache!;
}

export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await loadSettings()), ...patch };
  cache = next;
  listeners.forEach((l) => l(next));
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}

export function useSettings(): [Settings | null, (patch: Partial<Settings>) => void] {
  const [s, setS] = useState<Settings | null>(cache);
  useEffect(() => {
    loadSettings().then(setS);
    listeners.add(setS);
    return () => {
      listeners.delete(setS);
    };
  }, []);
  const update = useCallback((patch: Partial<Settings>) => {
    saveSettings(patch);
  }, []);
  return [s, update];
}

export async function loadRuns(): Promise<RunRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(RUNS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveRun(run: RunRecord): Promise<void> {
  const runs = await loadRuns();
  await AsyncStorage.setItem(RUNS_KEY, JSON.stringify([run, ...runs].slice(0, 200)));
}

export async function updateRun(id: string, patch: Partial<RunRecord>): Promise<void> {
  const runs = await loadRuns();
  await AsyncStorage.setItem(RUNS_KEY, JSON.stringify(runs.map((r) => (r.id === id ? { ...r, ...patch } : r))));
}

export async function deleteRun(id: string): Promise<void> {
  const runs = await loadRuns();
  await AsyncStorage.setItem(RUNS_KEY, JSON.stringify(runs.filter((r) => r.id !== id)));
}

const HEARD_KEY = 'arielle.heard.v1';
let heardCache: Record<string, number> | null = null;

/** When each story was last heard, story id to epoch ms. Lets Arielle pick what you have heard least. */
export async function loadHeard(): Promise<Record<string, number>> {
  if (heardCache) return heardCache;
  try {
    const raw = await AsyncStorage.getItem(HEARD_KEY);
    heardCache = raw ? JSON.parse(raw) : {};
  } catch {
    heardCache = {};
  }
  return heardCache!;
}

export function heardNow(): Record<string, number> {
  return heardCache ?? {};
}

export async function markHeard(id: string): Promise<void> {
  const h = await loadHeard();
  h[id] = Date.now();
  await AsyncStorage.setItem(HEARD_KEY, JSON.stringify(h)).catch(() => {});
}
