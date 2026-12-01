/**
 * ADR-0002: the tool image is written in several places and must be the same everywhere
 * (review 2026-12-01: a copy in run-gate.sh had no test).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const IMAGE = /mcr\.microsoft\.com\/playwright:v([\d.]+)-noble@sha256:[0-9a-f]{64}/g;
const images = (f: string) => [...readFileSync(f, 'utf8').matchAll(IMAGE)].map((m) => m[0]);

describe('one tool image everywhere', () => {
  it('compose.yaml, ci.yml, pages.yml and run-gate.sh pin the same image, matching @playwright/test', () => {
    const all = ['compose.yaml', '.github/workflows/ci.yml', 'scripts/run-gate.sh'].flatMap(images);
    expect(all.length).toBeGreaterThanOrEqual(3);
    expect(new Set(all).size).toBe(1);
    const version = /playwright:v([\d.]+)-/.exec(all[0]!)![1];
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { devDependencies: Record<string, string> };
    expect(pkg.devDependencies['@playwright/test']).toBe(version);
    for (const f of ['.github/workflows/pages.yml']) for (const i of images(f)) expect(i).toBe(all[0]);
  });
});
