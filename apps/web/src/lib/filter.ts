/**
 * Chronology filters as a pure function (review 2026-12-01: the logic lived inside
 * Timeline.svelte, out of reach of unit tests). The export uses the same result as the chart.
 */
import { UNIVERSE_OF, type Domain, type NormalizedMeasurement, type Phenomenon, type ProvenanceType, type Universe } from '@chronosilicon/ontology';

export interface FilterState {
  readonly domains: readonly Domain[] | null;
  readonly provenance: readonly ProvenanceType[] | null;
  readonly universes: readonly Universe[] | null;
  readonly query: string;
}

/** Accent-, ligature- and case-insensitive form used by the search ("coeur" finds "cœur"). */
export const fold = (x: string): string =>
  x.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/gi, 'oe').replace(/æ/gi, 'ae').toLowerCase();

/** Universes of a phenomenon: the editorial projection, else the universe of its domain. */
export const universesOfPhenomenon = (p: Phenomenon): readonly Universe[] => p.universes ?? [UNIVERSE_OF[p.domain]];

/** `null` lists mean "all"; an empty list means "none". The search covers both languages. */
export function filterMeasurements(
  ms: readonly NormalizedMeasurement[],
  phenomenonOf: (m: NormalizedMeasurement) => Phenomenon,
  s: FilterState,
): NormalizedMeasurement[] {
  const q = fold(s.query.trim());
  return ms.filter((m) => {
    const p = phenomenonOf(m);
    return (s.domains === null || s.domains.includes(p.domain))
      && (s.provenance === null || s.provenance.includes(m.provenanceType))
      && (s.universes === null || universesOfPhenomenon(p).some((u) => s.universes!.includes(u)))
      && (!q || fold(`${p.label.fr} ${p.label.en}`).includes(q));
  });
}
