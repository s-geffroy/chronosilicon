import { describe, expect, it } from 'vitest';
import { csvEscape } from './export';
import { formatCalendar, formatCalendarShort, formatPhysicalDuration, formatSI, formatValue } from './format';

describe('CSV escaping', () => {
  it('quotes separators and doubles quotes', () => {
    expect(csvEscape('a,b')).toBe('"a,b"');
    expect(csvEscape('say "hi"')).toBe('"say ""hi"""');
    expect(csvEscape(null)).toBe('');
  });
  it('neutralises formula injection but keeps negative numbers', () => {
    expect(csvEscape('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvEscape('@cmd')).toBe("'@cmd");
    expect(csvEscape(-3)).toBe('-3');
    expect(csvEscape('-2+3')).toBe("'-2+3");
    expect(csvEscape(' =1+1')).toBe("' =1+1"); // leading blank (review 2026-12-01)
    expect(csvEscape('\tx')).toBe("'\tx");
  });
});

const n = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');

describe('display formatting', () => {
  it('published values keep every significant digit, without E notation or long digit strings (review 2026-12-01)', () => {
    expect(n(formatValue(9192631770, 'Hz', 'fr'))).toBe('9 192 631 770 Hz');
    expect(n(formatValue(299792458, 'm/s', 'en'))).toBe('299,792,458 m/s');
    expect(n(formatValue(5.391247e-44, 's', 'fr'))).toBe('5,391247 × 10⁻⁴⁴ s');
    expect(n(formatValue(13787000000, 'a', 'fr'))).toBe('1,3787 × 10¹⁰ a');
    expect(n(formatValue(13787000000, 'a', 'en'))).toBe('1.3787 × 10¹⁰ y');
    expect(n(formatValue(182.12634, 's', 'fr', 4))).toBe('182,1 s');
    expect(n(formatValue(25, 'GB/s', 'fr'))).toBe('25 Go/s');
    expect(n(formatValue(3, 'd', 'fr'))).toBe('3 j');
    for (const v of [1e-44, 5e-9, 0.75, 4.54e9, 1e17]) expect(formatValue(v, 's', 'en')).not.toMatch(/E[-+]?\d|\d{7,}/);
  });
  it('the SI line keeps the published precision', () => {
    expect(n(formatSI(1.28222e0, 1.28222, 's', 'en', 4))).toBe('1.282 × 10⁰ s');
    expect(n(formatSI(0.75, 0.75, 's', 'fr'))).toBe('7,5 × 10⁻¹ s');
  });
  it('stored ASCII unit us is displayed as µs', () => {
    expect(n(formatValue(63, 'us', 'en'))).toBe('63 µs');
  });
  it('physical durations use SI prefixes', () => {
    expect(n(formatPhysicalDuration(1e-7, 'en'))).toBe('100 ns');
    expect(n(formatPhysicalDuration(0.25, 'fr'))).toBe('250 ms');
  });
  it('subjective durations use calendar units in each language', () => {
    expect(formatCalendar(13342.56, 'en')).toBe('3 hours 42 minutes');
    expect(n(formatCalendar(13342.56, 'fr'))).toBe('3 heures 42 minutes');
    expect(formatCalendar(4e9, 'en')).toBe('126 years 275 days');
    expect(formatCalendar(7199.99, 'en')).toBe('2 hours');
    expect(formatCalendar(1234 * 31557600, 'en')).toBe('1,234 years');
  });
  it('axis ticks use one compact unit', () => {
    expect(n(formatCalendarShort(1e4, 'en'))).toBe('2.8 hrs');
    expect(n(formatCalendarShort(1e10, 'fr'))).toBe('320 ans');
    expect(n(formatCalendarShort(1e16, 'en'))).toBe('320 M y');
    expect(n(formatCalendarShort(1e5 * 31557600, 'fr'))).toBe('100 k a');
    expect(n(formatCalendarShort(30, 'en'))).toBe('30 secs');
  });
});
