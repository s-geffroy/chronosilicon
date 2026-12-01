/**
 * Editorial choices of corpus values shown outside the chronology (heroes, guided entry, observers).
 * Kept in one place and guarded by landmarks.test.ts (review 2026-12-01): a renamed or withdrawn
 * value used to disappear silently from a hero.
 */
/** Signal hero: one landmark per universe of experience, from attoseconds to deep time. */
export const HERO_LANDMARKS = [
  'phys-shortest-attosecond-pulse-2026-m1', 'intel-xeon5500-local-dram-latency-m1', 'human-simple-visual-reaction-time-m1',
  'physio-heartbeat-interval-m1', 'trans-flight-paris-new-york-m1', 'physio-life-expectancy-us-2024-m1',
  'geo-age-great-pyramid-m1', 'astro-age-of-earth-m1',
] as const;
/** Guided entry: three familiar durations converted at the observer frequency. */
export const GUIDED_EXAMPLES = ['intel-xeon5500-local-dram-latency-m1', 'human-voluntary-blink-duration-m1', 'physio-heartbeat-interval-m1'] as const;
/** Observers space: the duration observed by default. */
export const OBSERVERS_DEFAULT = 'earth-moon-light-time-one-way-m1';
