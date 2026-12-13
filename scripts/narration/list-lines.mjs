// Lists every line Arielle should have recorded, as JSON on stdout.
// Run with: node --experimental-strip-types scripts/narration/list-lines.mjs
import { ROUTES as routes } from '../../src/data/routes.ts';
import { fixedLines } from '../../src/lib/lines.ts';

const lines = new Set();
for (const r of routes) {
  for (const st of r.stories) {
    lines.add(st.short);
    lines.add(st.long);
  }
}
for (const l of fixedLines(routes)) lines.add(l);
process.stdout.write(JSON.stringify([...lines], null, 1));
