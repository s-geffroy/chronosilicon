/** Editorial descriptions (2026-12-02): published as written, for published phenomena, without figures. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Corpus } from '@chronosilicon/ontology';

const corpus = JSON.parse(readFileSync('data/validated/corpus.json', 'utf8')) as Corpus;
const file = JSON.parse(readFileSync('data/editorial/descriptions.json', 'utf8')) as {
  descriptions: Record<string, { fr: string; en: string }>;
};
const entries = Object.entries(file.descriptions);

describe('phenomenon descriptions', () => {
  it('there is at least one description', () => expect(entries.length).toBeGreaterThan(0));
  it('every description reaches the published corpus unchanged', () => {
    const byId = new Map(corpus.phenomena.map((p) => [p.id, p]));
    for (const [id, d] of entries) expect(byId.get(id)?.description, id).toEqual(d);
  });
  it('phenomena without an editorial description keep a null description', () => {
    expect(corpus.phenomena.filter((p) => !file.descriptions[p.id] && p.description !== null).map((p) => p.id)).toEqual([]);
  });
  it('descriptions carry no figures (numbers live in the sourced measurements)', () => {
    // Digits allowed only inside names (isotopes, cache level, a refresh rate named by its label).
    const NAMES = /césium 133|caesium-133|carbone 14|Carbon-14|\bL1\b|60 Hz/g;
    expect(entries.filter(([, d]) => /\d/.test((d.fr + ' ' + d.en).replace(NAMES, ''))).map(([id]) => id)).toEqual([]);
  });
  it('a description says more than the label, in both languages', () => {
    const byId = new Map(corpus.phenomena.map((p) => [p.id, p]));
    for (const [id, d] of entries) {
      const p = byId.get(id)!;
      expect(d.fr, id).not.toBe(p.label.fr);
      expect(d.en, id).not.toBe(p.label.en);
      expect(d.fr, id).not.toBe(d.en);
    }
  });
});
