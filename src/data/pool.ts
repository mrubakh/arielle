import { distance, LatLng } from '../lib/geo';
import { ROUTES, Story } from './routes';

/** A story in the one-tap pool, with the area it belongs to. */
export type PoolStory = Story & { area: string };

/** Routes whose stories are told in any order on a free run. The marathon course stays its own mode. */
const POOL_ROUTES = ['full-loop', 'reservoir', 'heart', 'prospect', 'greenway'];

/** Stories that retell another pool story at the same spot (the panther, the marathon gate). */
const RETELLINGS = new Set(['Still Hunt', "Engineers' Gate"]);

function buildPool(): PoolStory[] {
  const out: PoolStory[] = [];
  const titles = new Set<string>(RETELLINGS);
  for (const r of ROUTES) {
    if (!POOL_ROUTES.includes(r.id)) continue;
    for (const st of r.stories) {
      // A landmark that two routes share is told once.
      if (titles.has(st.title)) continue;
      titles.add(st.title);
      out.push({ ...st, area: r.area });
    }
  }
  return out;
}

export const STORY_POOL: PoolStory[] = buildPool();

export function poolStory(id: string): PoolStory | undefined {
  return STORY_POOL.find((s) => s.id === id);
}

/** Pool stories sorted by distance from a point. */
export function nearestPool(at: LatLng, skip: Set<string> = new Set()): { story: PoolStory; m: number }[] {
  return STORY_POOL.filter((s) => !skip.has(s.id))
    .map((story) => ({ story, m: distance(at, story.at) }))
    .sort((a, b) => a.m - b.m);
}
