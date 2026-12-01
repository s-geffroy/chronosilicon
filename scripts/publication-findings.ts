/**
 * publication:findings — dumps every PUB-1 finding (quoted or overlapping text in a non-open
 * scope) with its current decision, for the drafting step of the publication policy:
 *   1. npm run publication:findings          → .cache/r02/findings.json
 *   2. python3 -I scripts/draft-text-decisions.py → proposes data/publication/text-decisions.json
 *   3. the maintainer reads the proposals (basis rule:…) and decides case by case (basis review)
 *   4. npm run build:data                    → fails while a finding is undecided
 * Review 2026-12-01: this producer was missing, so the loop could not be run from a fresh clone.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, runPipeline } from './lib/corpus';

const r = runPipeline();
if (!r.findings) {
  console.error('publication:findings FAILED: the pipeline stopped before the publication policy');
  for (const e of r.errors.slice(0, 20)) console.error('  - ' + e);
  process.exit(1);
}
const out = join(ROOT, '.cache/r02');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'findings.json'), JSON.stringify({ findings: r.findings }, null, 1) + '\n');
const undecided = r.findings.filter((f) => f.decision === null).length;
console.log(`publication:findings OK ${r.findings.length} findings (${undecided} undecided) -> .cache/r02/findings.json`);
