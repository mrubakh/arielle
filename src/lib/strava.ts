import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/** Where the sign-in functions live. The web app uses its own site. */
const API_BASE = Platform.OS === 'web' ? '' : 'https://arielle-i6sh.vercel.app';
const KEY = 'arielle.strava.v1';
const API = 'https://www.strava.com/api/v3';

export type StravaRun = { id: number; name: string; start: string; distanceM: number; movingS: number; speedMps: number };

export type StravaState = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  name: string;
  canWrite: boolean;
  /** Median average speed of recent runs, m/s. */
  typicalMps?: number;
  /** Median distance of recent runs, meters. */
  typicalM?: number;
  recent?: StravaRun[];
  syncedAt?: number;
};

let cache: StravaState | null | undefined;
const listeners = new Set<(s: StravaState | null) => void>();

async function save(s: StravaState | null) {
  cache = s;
  listeners.forEach((l) => l(s));
  if (s) await AsyncStorage.setItem(KEY, JSON.stringify(s));
  else await AsyncStorage.removeItem(KEY);
}

export async function loadStrava(): Promise<StravaState | null> {
  if (cache !== undefined) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    cache = raw ? JSON.parse(raw) : null;
  } catch {
    cache = null;
  }
  return cache ?? null;
}

export function useStrava(): StravaState | null {
  const [s, setS] = useState<StravaState | null>(cache ?? null);
  useEffect(() => {
    loadStrava().then(setS);
    listeners.add(setS);
    return () => {
      listeners.delete(setS);
    };
  }, []);
  return s;
}

/** The runner's usual pace from Strava, if connected. Used before GPS has a speed. */
export function stravaTypicalSpeed(): number | undefined {
  return cache?.typicalMps;
}

/** Reads the tokens Strava's sign-in left in a URL fragment. */
async function absorb(fragment: string): Promise<string | undefined> {
  const q = new URLSearchParams(fragment.replace(/^#/, ''));
  if (q.get('strava_error')) return q.get('strava_error') ?? 'Strava sign-in failed.';
  const access = q.get('strava_access');
  if (!access) return 'Strava sign-in was cancelled.';
  await save({
    accessToken: access,
    refreshToken: q.get('strava_refresh') ?? '',
    expiresAt: Number(q.get('strava_expires') ?? 0),
    name: q.get('strava_name') ?? '',
    canWrite: (q.get('strava_scope') ?? '').includes('activity:write'),
  });
  await syncStrava().catch(() => {});
  return undefined;
}

/** On the web, finishes a sign-in that just came back to the settings page. Returns an error message, if any. */
export async function finishWebSignIn(): Promise<string | undefined> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  const hash = window.location.hash;
  if (!hash.includes('strava_')) return;
  window.history.replaceState(null, '', window.location.pathname);
  return absorb(hash);
}

/** Starts Strava sign-in. Returns an error message, if any. */
export async function connectStrava(): Promise<string | undefined> {
  if (Platform.OS === 'web') {
    window.location.href = `${API_BASE}/api/strava/login?state=web`;
    return;
  }
  const result = await WebBrowser.openAuthSessionAsync(`${API_BASE}/api/strava/login?state=app`, 'arielle://strava');
  if (result.type !== 'success') return 'Strava sign-in was cancelled.';
  const hash = result.url.split('#')[1] ?? '';
  return absorb(hash);
}

export async function disconnectStrava() {
  const s = await loadStrava();
  if (s) {
    fetch('https://www.strava.com/oauth/deauthorize', { method: 'POST', headers: { Authorization: `Bearer ${s.accessToken}` } }).catch(() => {});
  }
  await save(null);
}

async function accessToken(): Promise<string> {
  const s = await loadStrava();
  if (!s) throw new Error('Not connected to Strava.');
  if (s.expiresAt * 1000 > Date.now() + 60_000) return s.accessToken;
  const res = await fetch(`${API_BASE}/api/strava/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: s.refreshToken }),
  });
  const t = await res.json();
  if (!res.ok) throw new Error(t?.error ?? 'Could not refresh the Strava connection.');
  await save({ ...s, accessToken: t.access_token, refreshToken: t.refresh_token, expiresAt: t.expires_at });
  return t.access_token;
}

async function api(path: string, init?: RequestInit): Promise<any> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${await accessToken()}` },
  });
  if (res.status === 401) throw new Error('Strava needs you to sign in again.');
  if (!res.ok) throw new Error(`Strava said ${res.status}.`);
  return res.json();
}

const median = (xs: number[]) => {
  if (!xs.length) return undefined;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

/** Pulls recent runs and works out the runner's usual pace and distance. */
export async function syncStrava(): Promise<StravaState | null> {
  const s = await loadStrava();
  if (!s) return null;
  const acts: any[] = await api('/athlete/activities?per_page=60');
  const runs: StravaRun[] = acts
    .filter((a) => /Run/.test(a.sport_type ?? a.type ?? '') && a.distance > 1000)
    .map((a) => ({
      id: a.id,
      name: a.name,
      start: a.start_date,
      distanceM: a.distance,
      movingS: a.moving_time,
      speedMps: a.average_speed,
    }));
  const last20 = runs.slice(0, 20);
  const next: StravaState = {
    ...((await loadStrava()) ?? s),
    recent: runs.slice(0, 30),
    typicalMps: median(last20.map((r) => r.speedMps)),
    typicalM: median(last20.map((r) => r.distanceM)),
    syncedAt: Date.now(),
  };
  await save(next);
  return next;
}

/** Finds the Strava run that matches an Arielle run, by start time. */
async function matchActivity(startISO: string): Promise<{ id: number; name: string } | undefined> {
  const start = Date.parse(startISO) / 1000;
  const acts: any[] = await api(`/athlete/activities?after=${Math.floor(start - 3 * 3600)}&before=${Math.floor(start + 6 * 3600)}&per_page=10`);
  const runs = acts.filter((a) => /Run/.test(a.sport_type ?? a.type ?? ''));
  runs.sort((a, b) => Math.abs(Date.parse(a.start_date) / 1000 - start) - Math.abs(Date.parse(b.start_date) / 1000 - start));
  return runs[0] ? { id: runs[0].id, name: runs[0].name } : undefined;
}

/** Text Arielle adds to a Strava activity. */
export function stravaNote(routeTitle: string, stories: string[]): string {
  const list = stories.length ? `Stories I heard: ${stories.join(', ')}.` : '';
  return [`🎧 Ran ${routeTitle} with Arielle.`, list, 'arielle-i6sh.vercel.app'].filter(Boolean).join(' ');
}

/** Adds the stories to the matching Strava activity's description. Returns the activity name. */
export async function addToStrava(startISO: string, routeTitle: string, stories: string[]): Promise<string> {
  const s = await loadStrava();
  if (!s?.canWrite) throw new Error('Reconnect Strava and allow Arielle to update your activities.');
  const match = await matchActivity(startISO);
  if (!match) throw new Error('No Strava run found around this time yet. Once your watch uploads, try again from the Journal.');
  const full = await api(`/activities/${match.id}`);
  const note = stravaNote(routeTitle, stories);
  const existing: string = full.description ?? '';
  if (existing.includes('with Arielle')) return match.name;
  const description = existing ? `${existing}\n\n${note}` : note;
  await api(`/activities/${match.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description }),
  });
  return match.name;
}
