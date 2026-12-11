/**
 * Arielle's fixed lines, kept free of runtime imports so the narration
 * script (scripts/narration) can list every sentence it needs to record.
 */

// Lines name the app, not the narrator, since more than one voice reads them.
export const WELCOME = 'Welcome to Arielle.';
export const ENJOY_LINE = 'Enjoy your run.';
export const EXPLORE_INTRO = 'Welcome to Arielle. I’ll tell you about the places around you as you go.';
export const SETTINGS_PREVIEW = 'Hi there. I’ll tell you the stories of the places you run past.';

/** Farther than this, Arielle says the first story is "a little way off" instead of a number. */
const MAX_MI = 3;
const MAX_KM = 5;

export function distanceSentence(firstInM: number, unitsMi: boolean): string {
  if (unitsMi) {
    if (firstInM < 160) return 'Your first one is just ahead.';
    const mi = firstInM / 1609.344;
    if (mi > MAX_MI) return 'Your first one is a little way off.';
    return `Your first one is in about ${mi.toFixed(1)} miles.`;
  }
  if (firstInM < 150) return 'Your first one is just ahead.';
  const km = firstInM / 1000;
  if (km > MAX_KM) return 'Your first one is a little way off.';
  return `Your first one is in about ${km.toFixed(1)} kilometers.`;
}

export function routeSentence(routeName: string, storyCount: number): string {
  return `${routeName}, with ${storyCount} stories.`;
}

export function introLine(routeName: string, storyCount: number, firstInM: number, unitsMi: boolean): string {
  return `${WELCOME} ${routeSentence(routeName, storyCount)} ${distanceSentence(firstInM, unitsMi)}`;
}

/** Every fixed sentence or line Arielle can say, for pre-recording. */
export function fixedLines(routes: { name: string; stories: unknown[] }[]): string[] {
  const out = new Set<string>([ENJOY_LINE, EXPLORE_INTRO, SETTINGS_PREVIEW, WELCOME]);
  for (const r of routes) out.add(routeSentence(r.name, r.stories.length));
  out.add('Your first one is just ahead.');
  out.add('Your first one is a little way off.');
  for (let i = 1; i <= MAX_MI * 10; i++) out.add(`Your first one is in about ${(i / 10).toFixed(1)} miles.`);
  for (let i = 1; i <= MAX_KM * 10; i++) out.add(`Your first one is in about ${(i / 10).toFixed(1)} kilometers.`);
  return [...out];
}
