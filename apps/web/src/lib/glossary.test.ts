import { describe, expect, it } from 'vitest';
import { corpus } from './corpus';
import { GLOSSARY } from './glossary';

describe('glossary (review 2026-12-01)', () => {
  it('every term explains at least one published label, in both languages', () => {
    const labels = corpus.phenomena.map((p) => `${p.label.fr} ${p.label.en}`);
    for (const g of GLOSSARY) {
      expect(labels.some((l) => g.match.test(l)), g.term).toBe(true);
      expect(g.def.fr.length).toBeGreaterThan(20);
      expect(g.def.en.length).toBeGreaterThan(20);
    }
  });
});
