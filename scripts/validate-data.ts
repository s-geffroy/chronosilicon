/**
 * validate:data — blocking data gate (CS-11 V00–V04):
 * schemas, invariants, raw immutability, and no drift between curated data
 * and the committed derived corpus.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { readdirSync } from 'node:fs';
import { ROOT, P, runPipeline, serialize } from './lib/corpus';
import { checkExtraction, LEGACY_EXTRACTIONS } from './contribute-check';
import { deriveCurated } from './lib/curate';

const r = runPipeline();
const errors = [...r.errors];
if (r.corpus) {
  const path = join(ROOT, P.corpus);
  if (!existsSync(path)) errors.push(`${P.corpus} missing — run npm run build:data`);
  else if (readFileSync(path, 'utf8') !== serialize(r.corpus)) errors.push(`${P.corpus} is stale — run npm run build:data`);
}
// Curated data must be exactly what curate derives (review 2026-12-01: a hand edit used to pass).
try {
  for (const [rel, content] of Object.entries(deriveCurated().files)) {
    const path = join(ROOT, rel);
    if (!existsSync(path)) errors.push(`${rel} missing — run npm run curate`);
    else if (readFileSync(path, 'utf8') !== content) errors.push(`${rel} differs from its derivation — edit data/curated/decisions.json and run npm run curate, never the file itself`);
  }
} catch (e) {
  errors.push(`curate: ${(e as Error).message}`);
}
for (const f of readdirSync(join(ROOT, P.rawDir)).filter((x) => /^m00-.*\.json$/.test(x))) {
  let data: unknown;
  try { data = JSON.parse(readFileSync(join(ROOT, P.rawDir, f), 'utf8')); } catch (e) { errors.push(`${f}: not readable JSON (${(e as Error).message})`); continue; }
  for (const e of checkExtraction(data, { strict: !LEGACY_EXTRACTIONS.includes(f) })) errors.push(`${f}: ${e}`);
}
if (errors.length) {
  console.error(`validate:data FAILED (${errors.length} errors)`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log('validate:data OK', JSON.stringify(r.stats));
