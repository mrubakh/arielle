// Lists every line Arielle should have recorded, as JSON on stdout.
// Run with: node --experimental-strip-types scripts/narration/list-lines.mjs
// Order matters when credits run short: the recorder goes top to bottom and keeps what it made.
// Short versions and fixed lines come first (so every story has a voice), then the full versions,
// Central Park and the Hudson before Brooklyn and the marathon.
import { ROUTES as routes } from '../../src/data/routes.ts';
import { fixedLines } from '../../src/lib/lines.ts';

const PRIORITY = ['full-loop', 'reservoir', 'heart', 'greenway', 'prospect'];
const ordered = [...routes].sort((a, b) => {
  const ia = PRIORITY.indexOf(a.id);
  const ib = PRIORITY.indexOf(b.id);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
});

const lines = new Set();
for (const l of fixedLines(routes)) lines.add(l);
for (const r of ordered) for (const st of r.stories) lines.add(st.short);
for (const r of ordered) for (const st of r.stories) lines.add(st.long);
process.stdout.write(JSON.stringify([...lines], null, 1));
