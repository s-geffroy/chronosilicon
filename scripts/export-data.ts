/**
 * Writes the open data files served next to the site (review 2026-12-01, SEO C):
 * apps/web/public/data/corpus.json and corpus.csv, built with the same functions as the
 * in-app export (all published values, default 4 GHz observer). Generated, not committed.
 * Usage: npm run export:data   (after npm run build:data; run by npm run build)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { ROOT } from './lib/corpus';
import { buildCsvExport, buildJsonExport, CSV_BOM } from '../apps/web/src/lib/export';
import { corpus } from '../apps/web/src/lib/corpus';

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as { version: string };
const commit = process.env.GITHUB_SHA ?? (() => {
  try { return execSync('git rev-parse HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return 'unknown'; }
})();
const ctx = { appVersion: pkg.version, commit, frequencyHz: 4e9, lang: 'en' as const };
const out = join(ROOT, 'apps/web/public/data');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'corpus.json'), buildJsonExport(corpus.measurements, ctx) + '\n');
writeFileSync(join(out, 'corpus.csv'), CSV_BOM + buildCsvExport(corpus.measurements, ctx));
console.log(`export:data OK ${corpus.measurements.length} values -> apps/web/public/data/corpus.{json,csv}`);
