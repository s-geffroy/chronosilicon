/**
 * secret:scan — refuses tracked files that look like credentials (review 2026-12-01, devops 14).
 * A small, dependency-free check run by CI; it complements GitHub's own secret scanning.
 * Patterns: private keys, GitHub/AWS/Google/Slack/npm tokens, generic "secret = <long value>".
 * Usage: npm run secret:scan
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/corpus';

const PATTERNS: Array<[string, RegExp]> = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/],
  ['GitHub token', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ['npm token', /\bnpm_[A-Za-z0-9]{36}\b/],
  ['Anthropic/OpenAI key', /\bsk-(?:ant-)?[A-Za-z0-9_-]{32,}\b/],
  ['assigned secret', /\b(?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["'][^"'\s]{16,}["']/i],
];
/** Files that legitimately contain pattern examples (this scanner, its test, a redaction tool's fixtures). */
const ALLOW = new Set(['scripts/secret-scan.ts', 'tests/secret-scan.test.ts']);
const ALLOW_DIRS = ['.claude/skills/session-handoff/'];
/** Published documentation examples, never real credentials. */
const EXAMPLES = [/AKIAIOSFODNN7EXAMPLE/, /ghp_a{36}/];

export function scan(text: string): string[] {
  const found: string[] = [];
  for (const [name, re] of PATTERNS) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    if ([...text.matchAll(g)].some((m) => !EXAMPLES.some((ex) => ex.test(m[0])))) found.push(name);
  }
  return found;
}

if (process.argv[1]?.endsWith('secret-scan.ts')) {
  // safe.directory: in the CI container the checkout belongs to another uid (git refuses it otherwise).
  const files = execFileSync('git', ['-c', 'safe.directory=*', 'ls-files', '-z'], { cwd: ROOT }).toString().split('\0').filter(Boolean);
  const hits: string[] = [];
  for (const f of files) {
    if (ALLOW.has(f) || ALLOW_DIRS.some((d) => f.startsWith(d))) continue;
    const p = join(ROOT, f);
    let st; try { st = statSync(p); } catch { continue; }
    if (!st.isFile() || st.size > 5_000_000) continue;
    const buf = readFileSync(p);
    if (buf.includes(0)) continue; // binary
    for (const name of scan(buf.toString('utf8'))) hits.push(`${f}: ${name}`);
  }
  if (hits.length) {
    console.error(`secret:scan FAILED (${hits.length})`);
    for (const h of hits) console.error('  - ' + h);
    process.exit(1);
  }
  console.log(`secret:scan OK ${files.length} tracked files`);
}
