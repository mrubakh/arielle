import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import type { Route, Story } from '../data/routes';
import { distance, LatLng, pathLength, pointAt, projectOnPath } from './geo';
import { ENJOY_LINE, EXPLORE_INTRO, GO_FAR, GO_INTRO, introLine } from './lines';
import { nearestPool, poolStory, PoolStory } from '../data/pool';
import { startRunLocation } from './runLocation';
import { stravaTypicalSpeed } from './strava';

/** GPS speed once it is steady; before that, the runner's usual Strava pace, or an easy jog. */
function runnerSpeed(gps: number): number {
  if (gps > 1.2) return gps;
  return stravaTypicalSpeed() ?? 2.6;
}
import { hasRecording, SpeakHandle, speak, spokenSeconds, stopSpeaking } from './narrator';
import { heardNow, loadHeard, markHeard, type Settings } from './storage';
import { fetchNearby, NearbyPlace } from './wiki';

export type RunMode = 'live' | 'demo' | 'explore' | 'go';

export type NowPlaying = { id: string; title: string; text: string; startedAt: number; seconds: number };

export type RunState = {
  status: 'starting' | 'running' | 'paused' | 'denied' | 'error';
  message?: string;
  position?: LatLng;
  trail: LatLng[];
  distanceM: number;
  elapsedS: number;
  speedMps: number;
  played: { id: string; title: string }[];
  nowPlaying?: NowPlaying;
  upNext?: { title: string; inM: number };
  nearby: NearbyPlace[];
};

type Opts = {
  mode: RunMode;
  route?: Route;
  settings: Settings;
  /** Runner pace for demo runs, meters per second. */
  demoSpeed?: number;
};

const DEMO_FAST = 22; // demo moves 14x faster between stories, real speed while a story plays
const RADIUS_FALLBACK = 90;
/** Free run: a landmark this close starts its story, unless the story sets its own radius.
 *  Generous on purpose: hearing about something a block away beats missing it. */
const GO_RADIUS = 150;
/** Free run: at least this much music between stories. */
const GO_GAP_MS = 45_000;
/** GPS fixes blurrier than this are ignored. */
const MAX_FIX_ERROR_M = 100;

/** Prefer the full story, but fall back to the quick one if only the quick one is recorded yet. */
function fullOrQuick(st: Story): string {
  if (st.long === st.short || hasRecording(st.long) || !hasRecording(st.short)) return st.long;
  return st.short;
}
/** Free run: farther than this from every written story, Arielle reads nearby places from Wikipedia instead. */
const GO_FAR_M = 5000;

/** Compass bearing from a to b in degrees. */
function bearing(a: LatLng, b: LatLng): number {
  const dy = b.lat - a.lat;
  const dx = (b.lng - a.lng) * Math.cos((a.lat * Math.PI) / 180);
  return (Math.atan2(dx, dy) * 180) / Math.PI;
}

function angleBetween(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

export function useRunEngine({ mode, route, settings, demoSpeed = 2.7 }: Opts) {
  const [state, setState] = useState<RunState>({
    status: 'starting',
    trail: [],
    distanceM: 0,
    elapsedS: 0,
    speedMps: 0,
    played: [],
    nearby: [],
  });

  const s = useRef({
    paused: false,
    distanceM: 0,
    elapsedS: 0,
    speed: 0,
    last: undefined as LatLng | undefined,
    lastTime: 0,
    trail: [] as LatLng[],
    played: new Set<string>(),
    playedList: [] as { id: string; title: string }[],
    now: undefined as NowPlaying | undefined,
    handle: undefined as SpeakHandle | undefined,
    queue: [] as { id: string; title: string; text: string }[],
    demoAlong: 0,
    lastFetchAt: undefined as LatLng | undefined,
    lastFetchTime: 0,
    nearby: [] as NearbyPlace[],
    fetching: false,
    lap: 0,
    lastAlong: 0,
    lastEndAt: 0,
    goChecked: false,
    wiki: false,
  });

  const isGo = mode === 'go';
  useEffect(() => {
    loadHeard().catch(() => {});
  }, []);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const total = route ? pathLength(route.path) : 0;
  const storyAlong = useRef<Map<string, number>>(new Map());
  if (route && storyAlong.current.size === 0) {
    route.stories.forEach((st) => storyAlong.current.set(st.id, projectOnPath(st.at, route.path).along));
  }

  const publish = useCallback(() => {
    const r = s.current;
    let upNext: RunState['upNext'];
    if (route && r.last) {
      const next = nextStory(r.last);
      if (next) upNext = { title: next.story.title, inM: next.ahead };
    } else if (isGo && !r.wiki && r.last) {
      const n = nearestPool(r.last, r.played)[0];
      if (n) upNext = { title: n.story.title, inM: n.m };
    } else if ((mode === 'explore' || isGo) && r.last) {
      const n = r.nearby.find((p) => !r.played.has(p.id));
      if (n) upNext = { title: n.title, inM: distance(r.last, n.at) };
    }
    setState((prev) => ({
      ...prev,
      status: r.paused ? 'paused' : prev.status === 'starting' && r.last ? 'running' : prev.status,
      position: r.last,
      trail: r.trail.slice(-600),
      distanceM: r.distanceM,
      elapsedS: r.elapsedS,
      speedMps: r.speed,
      played: [...r.playedList],
      nowPlaying: r.now,
      upNext,
      nearby: r.nearby,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, mode]);

  /** The next unplayed story ahead of the runner, and how far ahead it is along the route. */
  const nextStory = (pos: LatLng): { story: Story; ahead: number } | undefined => {
    if (!route) return;
    const { along, offset } = projectOnPath(pos, route.path);
    let best: { story: Story; ahead: number } | undefined;
    for (const st of route.stories) {
      if (s.current.played.has(st.id)) continue;
      let ahead: number;
      if (offset > 150) ahead = distance(pos, st.at);
      else {
        ahead = (storyAlong.current.get(st.id) ?? 0) - along;
        if (route.loop) {
          ahead = ((ahead % total) + total) % total;
          // A story just behind you on a loop is due now, not a lap away.
          if (ahead > total - 60) ahead -= total;
        }
        if (!route.loop && ahead < -30) continue;
      }
      if (!best || ahead < best.ahead) best = { story: st, ahead };
    }
    return best;
  };

  const playNext = useCallback(() => {
    const r = s.current;
    if (r.now || r.paused) return;
    const item = r.queue.shift();
    if (!item) return;
    const rate = settingsRef.current.rate;
    r.now = { ...item, startedAt: Date.now(), seconds: spokenSeconds(item.text, rate) };
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    r.handle = speak(item.text, rate, () => {
      r.now = undefined;
      if (!item.id.startsWith('sys-')) r.lastEndAt = Date.now();
      r.handle = undefined;
      publish();
      setTimeout(playNext, 600);
    });
    publish();
  }, [publish]);

  const enqueue = useCallback(
    (item: { id: string; title: string; text: string }, front = false) => {
      const r = s.current;
      if (!item.id.startsWith('sys-')) {
        if (r.played.has(item.id)) return;
        r.played.add(item.id);
        r.playedList.push({ id: item.id, title: item.title });
        if (mode !== 'demo') markHeard(item.id).catch(() => {});
      }
      if (front) r.queue.unshift(item);
      else r.queue.push(item);
      playNext();
    },
    [playNext],
  );

  /** Pace-aware choice between the short and long telling. */
  const chooseText = (st: Story, pos: LatLng): string => {
    if (settingsRef.current.length === 'short') return st.short;
    const rate = settingsRef.current.rate;
    const speed = runnerSpeed(s.current.speed);
    // Time until the story after this one.
    const others = route!.stories.filter((o) => o.id !== st.id && !s.current.played.has(o.id));
    const along = projectOnPath(pos, route!.path).along;
    let gap = Infinity;
    for (const o of others) {
      let d = (storyAlong.current.get(o.id) ?? 0) - along;
      if (route!.loop) d = ((d % total) + total) % total;
      if (d > 0) gap = Math.min(gap, d);
    }
    const secondsToNext = gap / speed;
    return spokenSeconds(st.long, rate) + 6 < secondsToNext ? fullOrQuick(st) : st.short;
  };

  /** Free run: the full telling unless another story is close enough to be cut off. */
  const chooseGoText = (st: PoolStory, pos: LatLng): string => {
    if (settingsRef.current.length === 'short') return st.short;
    // Full by default. Only go quick when another untold landmark is right on top of this one.
    const others = nearestPool(pos, s.current.played).filter((c) => c.story.id !== st.id);
    const room = others.length ? others[0].m : Infinity;
    return room < 100 ? st.short : fullOrQuick(st);
  };

  const checkTriggers = useCallback(
    (pos: LatLng) => {
      const r = s.current;
      if (route) {
        // Anything unplayed that you are standing next to plays first.
        const close = route.stories.find((st) => !r.played.has(st.id) && distance(pos, st.at) < 45);
        if (close) {
          enqueue({ id: close.id, title: close.title, text: chooseText(close, pos) });
          return;
        }
        const next = nextStory(pos);
        if (!next) return;
        const text = chooseText(next.story, pos);
        const lead = Math.max(35, Math.min(160, runnerSpeed(r.speed) * spokenSeconds(text, settingsRef.current.rate) * 0.3));
        const near = distance(pos, next.story.at) < RADIUS_FALLBACK;
        if (next.ahead <= lead || near) enqueue({ id: next.story.id, title: next.story.title, text });
      } else if (isGo && !r.wiki) {
        if (!r.goChecked) {
          r.goChecked = true;
          const first = nearestPool(pos)[0];
          if (!first || first.m > GO_FAR_M) {
            r.wiki = true;
            return;
          }
        }
        if (r.now || r.queue.length) return;
        if (r.lastEndAt && Date.now() - r.lastEndAt < GO_GAP_MS) return;
        const near = nearestPool(pos, r.played).filter((c) => c.m < (c.story.radius ?? GO_RADIUS));
        if (!near.length) return;
        // Prefer the landmark you are running toward, then the story you have heard least lately.
        const back = r.trail.length > 6 ? r.trail[r.trail.length - 7] : undefined;
        const heading = back && distance(back, pos) > 8 ? bearing(back, pos) : undefined;
        const heard = heardNow();
        const week = 7 * 24 * 3600 * 1000;
        const score = (c: { story: PoolStory; m: number }) => {
          let v = c.m;
          if (heading !== undefined && c.m > 15 && angleBetween(heading, bearing(pos, c.story.at)) > 100) v += 60;
          const last = heard[c.story.id];
          if (last && Date.now() - last < week) v += 40;
          return v;
        };
        const pick = near.sort((a, b) => score(a) - score(b))[0].story;
        enqueue({ id: pick.id, title: pick.title, text: chooseGoText(pick, pos) });
      } else if (mode === 'explore' || isGo) {
        const moved = r.lastFetchAt ? distance(pos, r.lastFetchAt) : Infinity;
        if (!r.fetching && (moved > 150 || Date.now() - r.lastFetchTime > 60000)) {
          r.fetching = true;
          r.lastFetchAt = pos;
          r.lastFetchTime = Date.now();
          fetchNearby(pos, 500)
            .then((places) => {
              r.nearby = places;
              publish();
            })
            .catch(() => {
              setState((p) => ({ ...p, message: 'Could not reach Wikipedia. Check your connection.' }));
            })
            .finally(() => {
              r.fetching = false;
            });
        }
        if (!r.now && r.queue.length === 0) {
          const n = r.nearby.find((p) => !r.played.has(p.id) && distance(pos, p.at) < 450);
          if (n) enqueue({ id: n.id, title: n.title, text: `${n.title}. ${n.text}` });
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [route, mode, enqueue, publish],
  );

  const onPosition = useCallback(
    (pos: LatLng, t: number, reportedSpeed?: number | null) => {
      const r = s.current;
      if (r.paused) {
        r.last = pos;
        r.lastTime = t;
        return;
      }
      if (r.last) {
        const d = distance(r.last, pos);
        const dt = (t - r.lastTime) / 1000;
        if (d > 2 && d < 200) {
          r.distanceM += d;
          r.trail.push(pos);
          const inst = dt > 0 ? d / dt : 0;
          const sp = reportedSpeed && reportedSpeed > 0 ? reportedSpeed : inst;
          r.speed = r.speed ? r.speed * 0.7 + sp * 0.3 : sp;
        }
      } else {
        r.trail.push(pos);
      }
      r.last = pos;
      r.lastTime = t;
      checkTriggers(pos);
      publish();
    },
    [checkTriggers, publish],
  );

  // Start the location source.
  useEffect(() => {
    let sub: { remove(): void } | undefined;
    let demoTimer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;
    const r = s.current;

    const intro = (firstIn?: number) => {
      const unitsMi = settingsRef.current.units === 'mi';
      let line = ENJOY_LINE;
      if (route && firstIn !== undefined) {
        line = introLine(route.name, route.stories.length, firstIn, unitsMi);
      } else if (mode === 'explore') {
        line = EXPLORE_INTRO;
      } else if (isGo && firstIn !== undefined) {
        // Just a hello, then quiet until the first landmark.
        line = firstIn > GO_FAR_M ? `${GO_INTRO} ${GO_FAR}` : GO_INTRO;
      } else if (isGo) {
        line = GO_INTRO;
      }
      enqueue({ id: `sys-intro-${Date.now()}`, title: 'Arielle', text: line }, true);
    };

    if (mode === 'demo' && route) {
      r.demoAlong = 0;
      const start = route.path[0];
      r.last = start;
      r.trail = [start];
      setState((p) => ({ ...p, status: 'running' }));
      const first = nextStory(start);
      intro(first?.ahead);
      let lastTick = Date.now();
      demoTimer = setInterval(() => {
        const now = Date.now();
        const dt = (now - lastTick) / 1000;
        lastTick = now;
        if (r.paused) return;
        const fast = !r.now && r.queue.length === 0;
        const step = demoSpeed * dt * (fast ? DEMO_FAST : 1);
        r.demoAlong += step;
        // The drawn path is simplified, so scale to the route's official distance.
        const scale = route.officialM / total;
        r.elapsedS += (step * scale) / demoSpeed;
        r.speed = demoSpeed;
        if (!route.loop && r.demoAlong >= total) r.demoAlong = total;
        const pos = pointAt(route.path, r.demoAlong, route.loop);
        r.distanceM += step * scale;
        r.trail.push(pos);
        r.last = pos;
        checkTriggers(pos);
        publish();
      }, 250);
    } else {
      (async () => {
        try {
          const perm = await Location.requestForegroundPermissionsAsync();
          if (cancelled) return;
          if (perm.status !== 'granted') {
            setState((p) => ({
              ...p,
              status: 'denied',
              message: 'Arielle needs your location during a run to know which story to tell.',
            }));
            return;
          }
          const first = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(() => null);
          if (cancelled) return;
          if (first) {
            const pos = { lat: first.coords.latitude, lng: first.coords.longitude };
            const firstStory = route ? nextStory(pos) : undefined;
            intro(isGo ? nearestPool(pos)[0]?.m ?? Infinity : firstStory?.ahead);
            onPosition(pos, Date.now(), first.coords.speed);
          } else {
            intro();
          }
          // Keeps going with the screen locked or another app in front, so Arielle can
          // cut in over the runner's own music at each landmark.
          const started = await startRunLocation((fix) => {
            if (fix.accuracy && fix.accuracy > MAX_FIX_ERROR_M) return;
            onPosition({ lat: fix.lat, lng: fix.lng }, fix.at, fix.speed);
          });
          if (cancelled) {
            started.remove();
            return;
          }
          sub = started;
          setState((p) => ({ ...p, status: 'running' }));
        } catch (e: any) {
          setState((p) => ({ ...p, status: 'error', message: e?.message ?? 'Location is unavailable.' }));
        }
      })();
    }

    // Wall clock for live and explore runs.
    const clock = setInterval(() => {
      if (mode !== 'demo' && !r.paused && r.last) {
        r.elapsedS += 1;
        // Standing still sends no new fixes, so look again once a story ends or the gap passes.
        if (isGo && !r.now && r.queue.length === 0) checkTriggers(r.last);
        publish();
      }
    }, 1000);

    return () => {
      cancelled = true;
      sub?.remove();
      if (demoTimer) clearInterval(demoTimer);
      clearInterval(clock);
      r.handle?.stop();
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pause = useCallback(() => {
    s.current.paused = true;
    s.current.handle?.stop();
    publish();
  }, [publish]);

  const resume = useCallback(() => {
    s.current.paused = false;
    publish();
    playNext();
  }, [publish, playNext]);

  const skip = useCallback(() => {
    s.current.handle?.stop();
  }, []);

  const replay = useCallback(() => {
    const r = s.current;
    const last = r.now ?? (r.playedList.length ? r.playedList[r.playedList.length - 1] : undefined);
    if (!last) return;
    const story = route?.stories.find((st) => st.id === last.id) ?? poolStory(last.id);
    const place = r.nearby.find((p) => p.id === last.id);
    const text = story ? story.long : place ? `${place.title}. ${place.text}` : undefined;
    if (!text) return;
    r.handle?.stop();
    r.queue.unshift({ id: `sys-replay-${Date.now()}`, title: last.title, text });
    setTimeout(playNext, 300);
  }, [route, playNext]);

  /** Plays a specific story now, e.g. tapped from the list. */
  const playStory = useCallback(
    (id: string) => {
      const r = s.current;
      const story = route?.stories.find((st) => st.id === id) ?? poolStory(id);
      const place = r.nearby.find((p) => p.id === id);
      const item = story
        ? { id: `sys-tap-${id}`, title: story.title, text: story.long }
        : place
          ? { id: `sys-tap-${id}`, title: place.title, text: `${place.title}. ${place.text}` }
          : undefined;
      if (!item) return;
      if (!r.played.has(id)) {
        r.played.add(id);
        r.playedList.push({ id, title: item.title });
      }
      r.handle?.stop();
      r.queue.unshift(item);
      setTimeout(playNext, 300);
    },
    [route, playNext],
  );

  return { state, pause, resume, skip, replay, playStory, totalM: total };
}
