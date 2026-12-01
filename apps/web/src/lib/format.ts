/** Localised number/duration formatting (display only — never stored). */
import { calendarParts, prefixDuration, type CalendarUnit } from '@chronosilicon/observers';
import type { Lang } from './i18n';
import { JULIAN_YEAR_S } from '@chronosilicon/metrology';

const LOCALE: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB' };
/** Non-breaking space between a number and its unit (never split across lines). */
export const NBSP = '\u00a0';

/** Number formats are costly to build: one per language and option set (review 2026-12-01). */
const nfCache = new Map<string, Intl.NumberFormat>();
export function nf(lang: Lang, opts: Intl.NumberFormatOptions = {}): Intl.NumberFormat {
  const key = `${lang}|${JSON.stringify(opts)}`;
  let f = nfCache.get(key);
  if (!f) { f = new Intl.NumberFormat(LOCALE[lang], opts); nfCache.set(key, f); }
  return f;
}

/** Significant digits written in a stored value (trailing zeros of an integer are not significant). */
export function sigDigits(x: number): number {
  if (!Number.isFinite(x) || x === 0) return 1;
  const digits = Math.abs(x).toPrecision(15).replace(/e.*$/, '').replace('.', '').replace(/^0+/, '').replace(/0+$/, '');
  return Math.max(1, digits.length);
}

/**
 * Digits shown for a value: a calculated value (unit conversion, arithmetic on sources) never
 * shows more than 4 significant digits (review 2026-12-01: "182,126 s" implied false precision).
 */
export function digitsFor(m: { provenanceType: string }): number | undefined {
  return m.provenanceType === 'calculated' ? 4 : undefined;
}

export function formatNumber(x: number, lang: Lang, maxSig = 4): string {
  if (x !== 0 && (Math.abs(x) >= 1e15 || Math.abs(x) < 1e-3)) return sci(x, lang, maxSig);
  return nf(lang, { maximumSignificantDigits: maxSig }).format(x);
}

/** e.g. 2.5e-10 → "250 ps" ; SI symbols are language-independent. */
export function formatPhysicalDuration(seconds: number, lang: Lang): string {
  // R1 v2.1: the universal chronology spans 1e-44 s (Planck time) to 1e18 s: no "1E17 s", no long digit strings.
  if (seconds > 0 && seconds < 1e-18) return `${sci(seconds, lang)}${NBSP}s`;
  if (seconds >= 60) return longDuration(seconds, lang);
  const p = prefixDuration(seconds);
  return `${formatNumber(p.value, lang)}${NBSP}${p.unit}`;
}

/** ≥ 1 min: one readable unit, 3 significant digits; beyond 10 000 years, "× 10ⁿ". */
function longDuration(seconds: number, lang: Lang): string {
  const y = lang === 'fr' ? 'a' : 'y';
  if (seconds < 3600) return `${formatNumber(seconds / 60, lang, 3)}${NBSP}min`;
  if (seconds < 86_400) return `${formatNumber(seconds / 3600, lang, 3)}${NBSP}h`;
  if (seconds < JULIAN_YEAR_S) return `${formatNumber(seconds / 86_400, lang, 3)}${NBSP}${lang === 'fr' ? 'j' : 'd'}`;
  const years = seconds / JULIAN_YEAR_S;
  return years < 1e4 ? `${formatNumber(years, lang, 3)}${NBSP}${y}` : `${sci(years, lang)}${NBSP}${y}`;
}

const INTL_UNIT: Record<CalendarUnit, string> = { year: 'year', day: 'day', hour: 'hour', minute: 'minute', second: 'second' };

/**
 * Subjective seconds → "3 heures 42 minutes" / "126 years 275 days".
 * The second part is rounded to the nearest unit with carry (review m-4);
 * a single part keeps 3 significant digits.
 */
export function formatCalendar(seconds: number, lang: Lang): string {
  const parts = calendarParts(seconds);
  const fmt = (unit: CalendarUnit, n: number, opts: Intl.NumberFormatOptions = {}) =>
    nf(lang, { style: 'unit', unit: INTL_UNIT[unit], unitDisplay: 'long', ...opts }).format(n);
  const [a, b] = parts;
  if (seconds > 0 && seconds < 1e-3) return `${sci(seconds, lang)}${NBSP}${fmt('second', 2).replace(/^[\d\s.,\u202f\u00a0]+/, '')}`;
  if (!a) return fmt('second', 0);
  if (a.unit === 'year' && a.value >= 1e6) {
    // Rounded: announce it explicitly; powers of ten beyond a million years (R1 v2.1).
    return `≈${NBSP}${sci(a.value, lang)}${NBSP}${fmt('year', 2).replace(/^[\d\s.,\u202f\u00a0]+/, '')}`;
  }
  if (!b) return fmt(a.unit, a.value, { maximumSignificantDigits: a.value >= 1000 ? 21 : 3, maximumFractionDigits: a.value >= 1000 ? 0 : undefined } as Intl.NumberFormatOptions);
  let whole = a.value;
  let rest = Math.round(b.value);
  const perUnit: Record<CalendarUnit, number> = { year: 365.25, day: 24, hour: 60, minute: 60, second: 1 };
  if (rest >= Math.round(perUnit[a.unit])) { whole += 1; rest = 0; }
  return rest > 0 ? `${fmt(a.unit, whole)} ${fmt(b.unit, rest)}` : fmt(a.unit, whole);
}

export function formatFrequency(hz: number, lang: Lang): string {
  const steps: Array<[string, number]> = [['THz', 1e12], ['GHz', 1e9], ['MHz', 1e6], ['kHz', 1e3], ['Hz', 1]];
  const [u, f] = steps.find(([, f]) => hz >= f) ?? ['Hz', 1];
  return `${formatNumber(hz / f, lang)}${NBSP}${u}`;
}

/** French symbols for bytes (o, ko, Mo, Go, To) and days (j); 'us' is the ASCII spelling of µs. */
const FR_UNITS: Record<string, string> = { B: 'o', kB: 'ko', KB: 'ko', MB: 'Mo', GB: 'Go', TB: 'To', PB: 'Po', d: 'j' };
/** Display symbol of a stored unit, localised (review 2026-12-01: "GB/s", "d" in French). */
export function displayUnit(unit: string, lang: Lang = 'en'): string {
  if (unit === 'us') return 'µs';
  if (lang === 'en') return unit === 'a' ? 'y' : unit;
  const [num, ...den] = unit.split('/');
  return [FR_UNITS[num!] ?? num, ...den.map((d) => FR_UNITS[d] ?? d)].join('/');
}

/**
 * A stored value as published: every significant digit of the source (9 192 631 770 Hz stays exact),
 * powers of ten instead of long digit strings (13 787 000 000 a → 1,3787 × 10¹⁰ a), never "E" notation.
 * `maxSig` caps the digits shown (calculated values: see digitsFor).
 */
export function formatValue(value: number, unit: string, lang: Lang, maxSig?: number): string {
  const sig = Math.min(sigDigits(value), maxSig ?? 15);
  const a = Math.abs(value);
  const text = value !== 0 && (a < 1e-3 || a >= 1e15 || (a >= 1e6 && sig <= 6))
    ? sci(value, lang, sig)
    : nf(lang, { maximumSignificantDigits: sig }).format(value);
  return `${text}${NBSP}${displayUnit(unit, lang)}`;
}

/** SI value in powers of ten, with no more digits than the published value carries. */
export function formatSI(valueSI: number, published: number, unit: string, lang: Lang, maxSig?: number): string {
  const sig = Math.min(sigDigits(published), maxSig ?? 15);
  return `${valueSI === 0 ? '0' : sci(valueSI, lang, sig, true)}${NBSP}${unit}`;
}

/** Compact single-unit label for axis ticks, e.g. "2,8 h", "317 a" (narrow units). */
export function formatCalendarShort(seconds: number, lang: Lang): string {
  const [first] = calendarParts(seconds);
  if (!first) return '0 s';
  const size: Record<CalendarUnit, number> = { year: JULIAN_YEAR_S, day: 86_400, hour: 3600, minute: 60, second: 1 };
  const v = seconds / size[first.unit];
  if (first.unit === 'year' && v >= 1e4) {
    // Explicit multiplier words: 'm' could be read as minutes (review).
    const y = lang === 'fr' ? 'a' : 'y';
    if (v >= 1e9) return `${formatNumber(v / 1e9, lang, 2)}${NBSP}${lang === 'fr' ? 'Md' : 'bn'}${NBSP}${y}`;
    if (v >= 1e6) return `${formatNumber(v / 1e6, lang, 2)}${NBSP}M${NBSP}${y}`;
    return `${formatNumber(v / 1e3, lang, 2)}${NBSP}k${NBSP}${y}`;
  }
  // Short unit with a space ("1,5 min", not "1.5m" which reads as metres; review 2026-12-01).
  return nf(lang, { style: 'unit', unit: INTL_UNIT[first.unit], unitDisplay: 'short', maximumSignificantDigits: 2 }).format(v).replace(/ /g, NBSP);
}

/** Confidence level as a percentage without misleading rounding (0.995 → "99.5"). */
export function formatLevel(level: number, lang: Lang): string {
  return nf(lang, { maximumFractionDigits: 2 }).format(level * 100);
}

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
/** 10 to an integer power in superscript: pow10(-18) = "10⁻¹⁸". */
export const pow10 = (e: number): string => `10${String(e).replace(/./g, (c) => SUP[c] ?? c)}`;

/**
 * Readable label of a decade 10^e seconds for the universal chronology (R1 v2.1):
 * SI prefixes below one second ("100 ps"), then minutes, hours, days, years, and powers of ten
 * of years beyond 10 000 ("10⁶ a"). Never "1E18" or long digit strings.
 */
export function formatDecade(e: number, lang: Lang): string {
  const s = 10 ** e;
  const y = lang === 'fr' ? 'a' : 'y';
  if (e < 0) {
    const prefixes: Array<[string, number]> = [['as', -18], ['fs', -15], ['ps', -12], ['ns', -9], ['µs', -6], ['ms', -3]];
    const [u, p] = prefixes.find(([, p]) => e >= p && e < p + 3) ?? ['as', -18];
    return e < -18 ? `${pow10(e)}${NBSP}s` : `${10 ** (e - p)}${NBSP}${u}`;
  }
  if (s < 60) return `${s}${NBSP}s`;
  if (s < 3600) return `${formatNumber(s / 60, lang, 2)}${NBSP}min`;
  if (s < 86_400) return `${formatNumber(s / 3600, lang, 2)}${NBSP}h`;
  if (s < JULIAN_YEAR_S) return `${formatNumber(s / 86_400, lang, 2)}${NBSP}${lang === 'fr' ? 'j' : 'd'}`;
  const years = s / JULIAN_YEAR_S;
  if (years < 1e4) return `${formatNumber(years, lang, 2)}${NBSP}${y}`;
  return `${sci(years, lang)}${NBSP}${y}`;
}

/**
 * "3,2 × 10¹⁰" (`sig` significant digits, 2 by default), or "10⁶" when the mantissa is 1
 * (unless `keepOne`, for the SI line where "1 × 10⁶" is the expected form).
 */
export function sci(v: number, lang: Lang, sig = 2, keepOne = false): string {
  if (v < 0) return `−${sci(-v, lang, sig, keepOne)}`;
  let k = Math.floor(Math.log10(v));
  let m = Number((v / 10 ** k).toPrecision(sig));
  if (m >= 10) { m /= 10; k += 1; }
  const mant = nf(lang, { maximumSignificantDigits: sig }).format(m);
  return m === 1 && !keepOne ? pow10(k) : `${mant}${NBSP}×${NBSP}${pow10(k)}`;
}

/** Same, for a subjective duration in seconds (any real exponent). */
export function formatDecadeSubjective(seconds: number, lang: Lang): string {
  const years = seconds / JULIAN_YEAR_S;
  const y = lang === 'fr' ? 'a' : 'y';
  if (years >= 1e4) return `${sci(years, lang)}${NBSP}${y}`;
  if (seconds < 1e-3) return `${sci(seconds, lang)}${NBSP}s`;
  return formatCalendarShort(seconds, lang);
}

/**
 * Ratio between two durations, in words: "4 millions" / "4 million", "3 milliards" / "3 billion".
 * Inputs are themselves rounded or estimated, so a ratio keeps one significant digit from a
 * million up and two below (review 2026-12-01: "4,3 millions" implied false precision).
 * The rounding is done before choosing the word, so 999,6 millions reads "1 milliard".
 */
export function formatCount(n: number, lang: Lang): string {
  if (n >= 1e6) {
    const k = Math.floor(Math.log10(Number(n.toPrecision(1))));
    if (k >= 15) return sci(n, lang, 1);
    const m = Number(n.toPrecision(1));
    if (lang === 'en') {
      const [v, w] = k >= 12 ? [1e12, 'trillion'] : k >= 9 ? [1e9, 'billion'] : [1e6, 'million'];
      return `${nf(lang, { maximumSignificantDigits: 1 }).format(m / v)}${NBSP}${w}`;
    }
    // French: million(s), milliard(s); 10¹² and up as "2 000 milliards" (unambiguous).
    const [v, one, many] = k >= 9 ? [1e9, 'milliard', 'milliards'] : [1e6, 'million', 'millions'];
    const q = m / v;
    return `${nf(lang, { maximumSignificantDigits: k >= 12 ? 4 : 1 }).format(q)}${NBSP}${q < 2 ? one : many}`;
  }
  return formatNumber(n, lang, 2);
}

/** ISO date (YYYY-MM-DD) in the reader's language: "1 décembre 2026" / "1 December 2026" (review 2026-12-01). */
export function formatDate(iso: string, lang: Lang): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
}
