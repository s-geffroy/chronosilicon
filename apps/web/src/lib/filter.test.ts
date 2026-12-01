import { describe, expect, it } from 'vitest';
import { UNIVERSES, universesOf } from '@chronosilicon/ontology';
import { corpus, phenomenonOf } from './corpus';
import { filterMeasurements, fold } from './filter';

const all = { domains: null, provenance: null, universes: null, query: '' } as const;

describe('chronology filters (pure, review 2026-12-01)', () => {
  it('no filter keeps every value; empty lists keep none', () => {
    expect(filterMeasurements(corpus.measurements, phenomenonOf, all)).toHaveLength(corpus.measurements.length);
    expect(filterMeasurements(corpus.measurements, phenomenonOf, { ...all, universes: [] })).toHaveLength(0);
    expect(filterMeasurements(corpus.measurements, phenomenonOf, { ...all, domains: [] })).toHaveLength(0);
  });
  it('search folds accents, ligatures and case, in both languages', () => {
    expect(fold('Cœur À')).toBe('coeur a');
    const heart = filterMeasurements(corpus.measurements, phenomenonOf, { ...all, query: 'coeur' });
    expect(heart.length).toBeGreaterThan(0);
    expect(heart.map((m) => m.id)).toEqual(filterMeasurements(corpus.measurements, phenomenonOf, { ...all, query: 'CŒUR' }).map((m) => m.id));
    expect(filterMeasurements(corpus.measurements, phenomenonOf, { ...all, query: 'heartbeat' }).some((m) => m.id === 'physio-heartbeat-interval-m1')).toBe(true);
  });
  it('a phenomenon listed in two universes is found under each (editorial projection)', () => {
    const multi = corpus.phenomena.find((p) => (p.universes?.length ?? 0) > 1)!;
    expect(multi).toBeDefined();
    for (const u of multi.universes!) {
      expect(filterMeasurements(corpus.measurements, phenomenonOf, { ...all, universes: [u] }).some((m) => m.phenomenonId === multi.id), u).toBe(true);
    }
  });
  it('every one of the twelve universes holds at least one published value', () => {
    for (const u of UNIVERSES) {
      expect(corpus.measurements.some((m) => universesOf(phenomenonOf(m).domain, phenomenonOf(m).universes).includes(u)), u).toBe(true);
    }
    expect(UNIVERSES).toHaveLength(12);
  });
  it('filters compose (universe ∩ provenance ∩ search)', () => {
    const r = filterMeasurements(corpus.measurements, phenomenonOf, { ...all, universes: ['physiology'], provenance: ['documented'], query: 'c' });
    for (const m of r) expect(m.provenanceType).toBe('documented');
  });
});
