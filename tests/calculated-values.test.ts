/**
 * Independent recomputation of every qualified `calculated` value (review M-3).
 * Each entry recomputes from the corpus inputs (or from the documented figure
 * of the cited source, quoted in the comment). A new calculated value without
 * an oracle here makes the coverage test fail.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Corpus } from '@chronosilicon/ontology';

const corpus = JSON.parse(readFileSync('data/validated/corpus.json', 'utf8')) as Corpus;
/** Exactly one published measurement per input phenomenon (review 2026-12-01: the first match was taken). */
const one = (phen: string) => {
  const ms = corpus.measurements.filter((x) => x.phenomenonId === phen);
  if (ms.length !== 1) throw new Error(`input ${phen}: expected exactly one measurement, found ${ms.length}`);
  return ms[0]!;
};
const si = (phen: string) => one(phen).valueSI;
const c = () => si('speed-of-light-vacuum');

const ORACLE: Record<string, () => number> = {
  'caesium-period': () => 1 / si('caesium-hyperfine-frequency'),
  'light-distance-per-ns': () => c() * 1e-9,
  'astronomical-unit-light-time': () => si('astronomical-unit') / c(),
  'earth-moon-light-time-one-way': () => si('earth-moon-semimajor-axis') / c(),
  'earth-mars-light-time-min': () => si('earth-mars-distance-min') / c(),
  'earth-mars-light-time-max': () => si('earth-mars-distance-max') / c(),
  'voyager1-light-time-2026-11-18': () => si('voyager1-distance-2026-11-18') / c(),
  // 64 B frame + 8 B preamble + 12 B inter-frame gap = 84 B = 672 bit (RFC 2544 App. B structure)
  'ethernet-min-frame-wire-time-1g': () => ((si('ethernet-min-frame-size') + 8 + 12) * 8) / 1e9,
  'ethernet-min-frame-wire-time-10g': () => ((si('ethernet-min-frame-size') + 8 + 12) * 8) / 1e10,
  'ethernet-min-frame-wire-time-100g': () => ((si('ethernet-min-frame-size') + 8 + 12) * 8) / 1e11,
  'linux-tick-period-hz1000': () => 1 / 1000, // Kconfig option HZ_1000 (cited source)
  // R1 v2.1 lot 2 (2026-11-27): inputs are the figures printed by the cited sources.
  'nat-hummingbird-heartbeat': () => 60 / 1200, // NPS: 1200 beats per minute
  'phys-red-light-oscillation-period': () => 1 / 4.3e14, // Nobel 2023: about 4.3e14 Hz
  'chem-water-oh-stretch-vibration-period': () => 1 / (2.99792458e10 * 3657), // NIST WebBook: 3657 cm^-1
  'chem-carbonic-anhydrase-turnover': () => 1 / 1e6, // BioNumbers: kcat 10^6 /s (lower end)
  'chem-median-enzyme-turnover': () => 1 / 10, // BioNumbers: median kcat about 10 /s
  'geo-cambrian-duration': () => (538.8 - 486.85) * 1e6 * 31_557_600, // ICS chart v2026/06 boundaries (Ma)
  'geo-mesozoic-duration': () => (251.902 - 66.0) * 1e6 * 31_557_600, // ICS chart v2026/06
  'geo-age-great-pyramid': () => ((2026 + 2551 - 1 + 2026 + 2528 - 1) / 2) * 31_557_600, // Met: Khufu r. ca. 2551–2528 B.C., no year 0
  'geo-time-since-cuneiform': () => (2026 + 3200 - 1) * 31_557_600, // Met: 3200–3000 B.C. (upper end), no year 0
  'geo-time-since-gutenberg-bible': () => (2026 - 1455) * 31_557_600, // Library of Congress: 1455
  'chem-ch-stretch-vibration-period-methane': () => 1 / (2.99792458e10 * 2917), // NIST WebBook: methane ν1 = 2917 cm^-1
  'day-meals-france-2010': () => (2 * 60 + 22) * 60, // INSEE: 2 h 22
  'trans-container-shanghai-rotterdam': () => [35, 37, 35, 37, 45, 48, 37, 38, 36, 50].sort((x, y) => x - y).slice(4, 6).reduce((a, b) => a + b) / 2 * 86_400, // user-provided CMA CGM copy: median of 10 sailings
  'trans-flight-paris-new-york': () => ((510 + 515) / 2) * 60, // user-provided Air France copy: median of 6 CDG-JFK block times
  'cog-saccade-duration': () => [31.52, 31.44, 56.17, 47.95, 36.85, 44.94, 68.22, 49.41, 43.91].sort((x, y) => x - y)[4]! * 1e-3, // Gibaldi & Sabatini 2021, Table 5: median of subject means
  'usb-fs-max-polling-rate': () => 1 / si('usb-fs-interrupt-min-period'),
  'usb-hs-max-polling-rate': () => 1 / si('usb-hs-microframe'), // bInterval = 1 → 2^0 × 125 µs
  'frame-time-60hz': () => 1 / si('hdmi-8k60-refresh'),
  'frame-time-120hz': () => 1 / si('hdmi-4k120-refresh'),
  'b200-per-gpu-hbm-bandwidth': () => si('dgx-b200-total-hbm-bandwidth') / 8, // 8 GPUs per DGX B200
  'exos-x20-spindle-frequency': () => 7200 / 60, // 7200 RPM documented in the cited data sheet
  'hdd-7200rpm-half-rotation': () => 0.5 / si('exos-x20-spindle-frequency'),
  'hdd-7200rpm-full-rotation': () => 1 / si('exos-x20-spindle-frequency'),
  'solidigm-p5520-4k-qd16-latency-derived': () => 16 / 233_700, // Little's law, QD16, 233.7k IOPS documented
  // lot 2 (M01)
  'fdsoi28-ro101-frequency-296k-1v': () => 1 / (2 * 101 * si('fdsoi28-ro-stage-delay-296k-1v')), // ring oscillator, 101 stages
  'gps-zenith-one-way-light-time': () => si('gps-orbit-altitude') / c(),
  'geo-one-way-light-time-subsatellite': () => si('geo-orbit-altitude') / c(),
  'ethernet-min-frame-wire-time-800g': () => 672 / si('ethernet-800gbe-rate') / 8, // 672 bit; rate stored in B/s
  'hdd-15k-spindle-frequency': () => 15_000 / 60, // 15 000 RPM documented
  'hdd-5400rpm-spindle-frequency': () => 5400 / 60, // 5400 RPM documented
  'hdd-5400rpm-half-rotation': () => 0.5 / si('hdd-5400rpm-spindle-frequency'),
  'frame-time-144hz': () => 1 / si('vesa-adaptivesync-min-max-refresh'),
  'frame-time-240hz': () => 1 / si('vesa-adaptivesync-display240-tier'),
  // lot Q1 (2026-12-02): inputs are the figures printed by the cited sources.
  'bio-ribosome-time-per-amino-acid': () => 1 / 20, // Cell Biology by the Numbers: about 20 aa/s
  'nat-m2-tide-period': () => (360 / 28.984104) * 3600, // NOAA CO-OPS: M2 speed 28.984104 °/h
  'trans-perseverance-earth-to-mars': () => (Date.UTC(2021, 1, 18) - Date.UTC(2020, 6, 30)) / 1000, // NASA: 30 Jul 2020 → 18 Feb 2021
  'ind-boeing-737-interval-2026': () => 31_557_600 / 12 / 42, // Boeing: 42 aircraft per month; month = 1/12 Julian year
  'geo-hundred-years-war-duration': () => (1453 - 1337) * 31_557_600, // Larousse: 1337 to 1453
};

const JY = 365.25 * 86_400;
const cmInv = (nu: number) => 1 / (29_979_245_800 * nu); // period of a vibration of wavenumber ν̃ (cm⁻¹)
/**
 * Interval bounds of calculated values (review 2026-12-01: only the central value was recomputed).
 * Each bound is recomputed from the inputs, or from the figures written in the formula and notes.
 */
const BOUNDS: Record<string, { low?: () => number; high?: () => number }> = {
  'earth-moon-light-time-one-way': { low: () => one('earth-moon-semimajor-axis').lowSI! / c(), high: () => one('earth-moon-semimajor-axis').highSI! / c() },
  'usb-hs-max-polling-rate': { high: () => 1 / si('usb-hs-microframe') },
  // Stage delay rounded to 18 ps (±0.5 ps): 1/(202 × 18.5 ps) to 1/(202 × 17.5 ps).
  'fdsoi28-ro101-frequency-296k-1v': { low: () => 1 / (202 * 18.5e-12), high: () => 1 / (202 * 17.5e-12) },
  'frame-time-144hz': { high: () => 1 / si('vesa-adaptivesync-min-max-refresh') },
  'chem-water-oh-stretch-vibration-period': { low: () => cmInv(3756), high: () => cmInv(3657) },
  'chem-carbonic-anhydrase-turnover': { low: () => 1 / 1e7, high: () => 1 / 1e6 },
  'geo-cambrian-duration': { low: () => (538.8 - 486.85 - 2.1) * 1e6 * JY, high: () => (538.8 - 486.85 + 2.1) * 1e6 * JY },
  'geo-mesozoic-duration': { low: () => (251.902 - 66.0 - 0.024) * 1e6 * JY, high: () => (251.902 - 66.0 + 0.024) * 1e6 * JY },
  'geo-age-great-pyramid': { low: () => (2026 + 2528 - 1) * JY, high: () => (2026 + 2551 - 1) * JY },
  'geo-time-since-cuneiform': { low: () => (2026 + 3000 - 1) * JY, high: () => (2026 + 3200 - 1) * JY },
  // Extremes of the per-subject means listed in the formula (Table 5 of the source).
  'cog-saccade-duration': { low: () => 31.44e-3, high: () => 68.22e-3 },
  'chem-ch-stretch-vibration-period-methane': { low: () => cmInv(2918), high: () => cmInv(2916) },
  'trans-container-shanghai-rotterdam': { low: () => 35 * 86_400, high: () => 50 * 86_400 },
  'trans-flight-paris-new-york': { low: () => 505 * 60, high: () => 519 * 60 },
};

describe('calculated values are reproducible from their inputs', () => {
  const calculated = corpus.measurements.filter((m) => m.provenanceType === 'calculated');
  it('every calculated value has an oracle, and no oracle is left without its value', () => {
    expect(calculated.map((m) => m.phenomenonId).filter((id) => !ORACLE[id])).toEqual([]);
    // An oracle may also cover a calculated value withheld from publication (kept for when it returns).
    const withheld = new Set(corpus.withheld.map((w) => w.id.replace(/-m1$/, '')));
    expect(Object.keys(ORACLE).filter((id) => !calculated.some((m) => m.phenomenonId === id) && !withheld.has(id))).toEqual([]);
  });
  it('every calculated interval bound has an oracle', () => {
    const missing = calculated.flatMap((m) => [
      ...(m.lowSI !== null && !BOUNDS[m.phenomenonId]?.low ? [`${m.phenomenonId} low`] : []),
      ...(m.highSI !== null && !BOUNDS[m.phenomenonId]?.high ? [`${m.phenomenonId} high`] : []),
    ]);
    expect(missing).toEqual([]);
  });
  for (const m of calculated.filter((x) => x.lowSI !== null || x.highSI !== null)) {
    it(`${m.phenomenonId}: interval bounds`, () => {
      const b = BOUNDS[m.phenomenonId]!;
      if (m.lowSI !== null) expect(Math.abs(m.lowSI - b.low!()) / b.low!(), 'low').toBeLessThan(1e-9);
      if (m.highSI !== null) expect(Math.abs(m.highSI - b.high!()) / b.high!(), 'high').toBeLessThan(1e-9);
    });
  }
  for (const m of calculated) {
    it(`${m.phenomenonId}`, () => {
      const expected = ORACLE[m.phenomenonId]!();
      // Full precision is required (CS-03): only floating-point noise is tolerated.
      expect(Math.abs(m.valueSI - expected) / expected).toBeLessThan(1e-12);
    });
  }
});
