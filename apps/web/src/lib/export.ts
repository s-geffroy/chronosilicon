/** JSON/CSV export with units, versions and sources (CS-02 F07/F08). */
import type { NormalizedMeasurement } from '@chronosilicon/ontology';
import { BASE_UNIT } from '@chronosilicon/metrology';
import { toSubjective, clockedObserver } from '@chronosilicon/observers';
import { corpus, phenomenonOf, sourceById } from './corpus';
import type { Lang } from './i18n';

export interface ExportContext {
  readonly appVersion: string;
  readonly commit: string;
  readonly frequencyHz: number;
  readonly lang: Lang;
}

function subjectiveFor(m: NormalizedMeasurement, f: number): number | null {
  return m.quantityKind === 'duration' ? toSubjective(m.valueSI, clockedObserver(f)).subjectiveSeconds : null;
}

export function buildJsonExport(ms: readonly NormalizedMeasurement[], ctx: ExportContext): string {
  const usedSources = new Set(ms.flatMap((m) => m.sourceIds));
  return JSON.stringify(
    {
      generator: 'CHRONOSILICON',
      appVersion: ctx.appVersion,
      commit: ctx.commit,
      corpusVersion: corpus.corpusVersion,
      schemaVersion: corpus.schemaVersion,
      observer: { kind: 'clocked', frequencyHz: ctx.frequencyHz, tauSeconds: 1 },
      units: BASE_UNIT,
      measurements: ms.map((m) => ({
        ...m,
        label: phenomenonOf(m).label,
        domain: phenomenonOf(m).domain,
        siUnit: BASE_UNIT[m.quantityKind],
        subjectiveSeconds: subjectiveFor(m, ctx.frequencyHz),
      })),
      sources: corpus.sources.filter((s) => usedSources.has(s.id)),
    },
    null,
    2,
  );
}

const CSV_COLUMNS = [
  'id', 'label', 'domain', 'quantityKind', 'value', 'unit', 'valueSI', 'siUnit', 'low', 'high',
  'uncertaintyType', 'uncertaintyValue', 'uncertaintyLow', 'uncertaintyHigh', 'uncertaintyLevel', 'uncertaintyN',
  'uncertaintyValueSI', 'uncertaintyLowSI', 'uncertaintyHighSI', 'uncertaintyStatement', 'quantiles', 'quantilesSI', 'statisticsN', 'statisticsNNote', 'statisticsMethod',
  'subjectiveSeconds', 'observerFrequencyHz', 'configuration', 'conditions', 'provenanceType',
  'verificationStatus', 'sourceIds', 'sourceUrls', 'locator', 'era', 'corpusVersion', 'appVersion',
  // AUD-016: same traceability as the JSON export (appended, existing column order unchanged).
  'schemaVersion', 'commit',
  // AUD-012/017: whether verbatim source text was withheld from this row and from the JSON export.
  'excerptStatus',
] as const;

export function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return String(v);
  const s = String(v);
  // Neutralise spreadsheet formula injection: a string whose first non-blank character is
  // = + - @ (or that starts with tab/CR) is prefixed with a quote, then the cell is quoted.
  const safe = /^[\t\r]|^\s*[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n\r;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function buildCsvExport(ms: readonly NormalizedMeasurement[], ctx: ExportContext): string {
  const rows = ms.map((m) => {
    const p = phenomenonOf(m);
    const row: Record<(typeof CSV_COLUMNS)[number], unknown> = {
      id: m.id,
      label: p.label[ctx.lang],
      domain: p.domain,
      quantityKind: m.quantityKind,
      value: m.value,
      unit: m.unit,
      valueSI: m.valueSI,
      siUnit: BASE_UNIT[m.quantityKind],
      low: m.low,
      high: m.high,
      uncertaintyType: m.uncertainty?.type ?? null,
      uncertaintyValue: m.uncertainty?.value ?? null,
      uncertaintyLow: m.uncertainty?.low ?? null,
      uncertaintyHigh: m.uncertainty?.high ?? null,
      uncertaintyLevel: m.uncertainty?.level ?? null,
      uncertaintyN: m.uncertainty?.sampleCount ?? null,
      uncertaintyValueSI: m.uncertaintySI?.value ?? null,
      uncertaintyLowSI: m.uncertaintySI?.low ?? null,
      uncertaintyHighSI: m.uncertaintySI?.high ?? null,
      uncertaintyStatement: m.uncertainty && m.uncertainty.statement !== null ? `${m.uncertainty.statement} (${m.uncertainty.locator})` : null,
      quantiles: m.statistics ? m.statistics.quantiles.map((q) => `p${q.p}=${q.value}`).join(' ') : null,
      quantilesSI: m.quantilesSI ? m.quantilesSI.map((q) => `p${q.p}=${q.value}`).join(' ') : null,
      // n unknown is an empty cell, as for uncertaintyN; statisticsNNote says why.
      statisticsN: m.statistics?.sampleCount ?? null,
      statisticsNNote: m.statistics?.sampleCountNote ?? null,
      statisticsMethod: m.statistics?.method ?? null,
      subjectiveSeconds: subjectiveFor(m, ctx.frequencyHz),
      observerFrequencyHz: ctx.frequencyHz,
      configuration: m.configuration,
      conditions: m.conditions[ctx.lang],
      provenanceType: m.provenanceType,
      verificationStatus: m.verificationStatus,
      sourceIds: m.sourceIds.join(' '),
      sourceUrls: m.sourceIds.map((s) => sourceById.get(s)?.url ?? '').join(' '),
      locator: m.locator,
      era: m.era,
      corpusVersion: corpus.corpusVersion,
      appVersion: ctx.appVersion,
      schemaVersion: corpus.schemaVersion,
      commit: ctx.commit,
      excerptStatus: m.excerpt?.status ?? null,
    };
    return CSV_COLUMNS.map((c) => csvEscape(row[c])).join(',');
  });
  return [CSV_COLUMNS.join(','), ...rows].join('\r\n') + '\r\n';
}

/** CSV files start with a UTF-8 byte order mark so spreadsheet software reads the accents correctly. */
export const CSV_BOM = '\ufeff';

export function download(filename: string, content: string, mime: string): void {
  const blob = new Blob([mime.startsWith('text/csv') ? CSV_BOM + content : content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
