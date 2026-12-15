/**
 * Arielle's fixed lines, kept free of runtime imports so the narration
 * script (scripts/narration) can list every sentence it needs to record.
 */

// Arielle is the narrator's name too: one voice, one character.
export const WELCOME = 'Hey, it’s Arielle.';
export const ENJOY_LINE = 'Hey, it’s Arielle. Have a great run.';
export const EXPLORE_INTRO = 'Hey, it’s Arielle. Run wherever you like, and whenever you pass somewhere with a good story, I’ll tell you about it.';
export const GO_INTRO = 'Hey, it’s Arielle. Run wherever you like, and I’ll tell you a story whenever we pass somewhere good.';
export const GO_FAR = 'There’s nothing with a story close by yet, so I’ll tell you about whatever we pass.';
export const SETTINGS_PREVIEW = 'Hi, I’m Arielle, your running buddy. Whenever we pass somewhere with a good story, I’ll tell it to you.';

/** Farther than this, Arielle says the first story is "a little way off" instead of a number. */
const MAX_MI = 3;
const MAX_KM = 5;

export function distanceSentence(firstInM: number, unitsMi: boolean): string {
  if (unitsMi) {
    if (firstInM < 160) return 'The first one’s just ahead.';
    const mi = firstInM / 1609.344;
    if (mi > MAX_MI) return 'The first one’s a little way off.';
    return `The first one’s about ${mi.toFixed(1)} miles away.`;
  }
  if (firstInM < 150) return 'The first one’s just ahead.';
  const km = firstInM / 1000;
  if (km > MAX_KM) return 'The first one’s a little way off.';
  return `The first one’s about ${km.toFixed(1)} kilometers away.`;
}

export function routeSentence(routeName: string, storyCount: number): string {
  return `Today it’s ${routeName.replace(/^The /, 'the ')}, and I’ve got ${storyCount} stories for you along the way.`;
}

export function introLine(routeName: string, storyCount: number, firstInM: number, unitsMi: boolean): string {
  return `${WELCOME} ${routeSentence(routeName, storyCount)} ${distanceSentence(firstInM, unitsMi)}`;
}

/** Every fixed sentence or line Arielle can say, for pre-recording. */
export function fixedLines(routes: { name: string; stories: unknown[] }[]): string[] {
  const out = new Set<string>([ENJOY_LINE, EXPLORE_INTRO, GO_INTRO, GO_FAR, SETTINGS_PREVIEW, WELCOME]);
  for (const r of routes) out.add(routeSentence(r.name, r.stories.length));
  out.add('The first one’s just ahead.');
  out.add('The first one’s a little way off.');
  for (let i = 1; i <= MAX_MI * 10; i++) out.add(`The first one’s about ${(i / 10).toFixed(1)} miles away.`);
  for (let i = 1; i <= MAX_KM * 10; i++) out.add(`The first one’s about ${(i / 10).toFixed(1)} kilometers away.`);
  return [...out];
}
