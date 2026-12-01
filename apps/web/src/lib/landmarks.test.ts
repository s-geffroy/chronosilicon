import { describe, expect, it } from 'vitest';
import { corpus } from './corpus';
import { GUIDED_EXAMPLES, HERO_LANDMARKS, OBSERVERS_DEFAULT } from './landmarks';
import { MESSAGES } from './i18n';
import { CROSS_PAIRS } from './crosscomp';

const byId = new Map(corpus.measurements.map((m) => [m.id, m]));

describe('editorial ids resolve to published durations (review 2026-12-01)', () => {
  it.each([...HERO_LANDMARKS, ...GUIDED_EXAMPLES, OBSERVERS_DEFAULT])('%s', (id) => {
    const m = byId.get(id);
    expect(m, id).toBeDefined();
    expect(m!.quantityKind).toBe('duration');
    expect(m!.valueSI).toBeGreaterThan(0);
  });
  it('every hero landmark has a short label in both languages', () => {
    for (const id of HERO_LANDMARKS) {
      expect(Object.hasOwn(MESSAGES.fr, `hero.mark.${id}`), id).toBe(true);
      expect(Object.hasOwn(MESSAGES.en, `hero.mark.${id}`), id).toBe(true);
    }
  });
  it('every cross-comparison value is a published duration', () => {
    for (const p of CROSS_PAIRS) for (const id of [p.a, p.b]) if (id !== 'cycle') expect(byId.get(id)?.quantityKind, id).toBe('duration');
  });
});
