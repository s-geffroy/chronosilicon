/**
 * curate — writes the curated data derived by scripts/lib/curate.ts (ADR-0005). Never edit
 * data/curated/{phenomena,measurements}.json or data/sources/sources.json by hand: edit
 * data/curated/decisions.json and re-run `npm run curate` (validate:data detects hand edits).
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/corpus';
import { deriveCurated } from './lib/curate';

const r = deriveCurated();
for (const [rel, content] of Object.entries(r.files)) writeFileSync(join(ROOT, rel), content);
console.log(`curate OK: ${r.summary}`);
