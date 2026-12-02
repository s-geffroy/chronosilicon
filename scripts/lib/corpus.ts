/** Shared corpus pipeline: schema validation, invariants, normalisation. */
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { simulate, scenarioFromDefinition } from '@chronosilicon/simulator';
import {
  SCHEMA_VERSION, checkInvariants, checkScenarios, checkV2Invariants, normalize, resolveObservers,
  type Corpus, type Evidence, type Group, type Measurement, type ObserverDef, type Phenomenon, type ScenarioDef, type Universe, type RangeKind, type CentralKind, universesOf, applyPublicationPolicy, type Finding, type TextDecision } from '@chronosilicon/ontology';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const P = {
  sources: 'data/sources/sources.json',
  phenomena: 'data/curated/phenomena.json',
  measurements: 'data/curated/measurements.json',
  groups: 'data/curated/groups.json',
  observers: 'data/curated/observers.json',
  scenarios: 'data/curated/scenarios.json',
  corpus: 'data/validated/corpus.json',
  rawDir: 'data/raw',
  rawManifest: 'data/raw/MANIFEST.sha256',
  textDecisions: 'data/publication/text-decisions.json',
  universes: 'data/editorial/universes.json',
  ranges: 'data/editorial/ranges.json',
  descriptions: 'data/editorial/descriptions.json',
} as const;

export const sha256 = (buf: Buffer | string) => createHash('sha256').update(buf).digest('hex');
const read = (rel: string) => readFileSync(join(ROOT, rel));
const readJson = (rel: string): unknown => JSON.parse(read(rel).toString('utf8'));

export function makeAjv(): Ajv2020 {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  for (const f of readdirSync(join(ROOT, 'schemas')).filter((f) => f.endsWith('.schema.json')).sort()) {
    ajv.addSchema(readJson(`schemas/${f}`) as object);
  }
  return ajv;
}

export interface PipelineResult {
  readonly errors: string[];
  readonly corpus: Corpus | null;
  readonly stats: Record<string, number>;
  /** Publication policy PUB-1 (AUD02-002): every finding and its decision. */
  readonly findings?: Finding[];
  readonly publicationCheck?: { withheldTexts: string[]; approvedSpans: string[]; openTexts: string[] };
}

/** Raw quotes (data/raw) keyed by curated measurement id, through rawRef. */
function rawQuotes(ms: readonly Measurement[]): Map<string, string[]> {
  const files = new Map<string, Map<string, string>>();
  const out = new Map<string, string[]>();
  for (const m of ms) {
    const [file, item] = m.rawRef.split('#');
    if (!file || !item) continue;
    if (!files.has(file)) {
      const d = readJson(file) as { items?: Array<{ id: string; quote?: string | null }>; itemsNonConforming?: Array<{ id: string; quote?: string | null }> };
      files.set(file, new Map([...(d.items ?? []), ...(d.itemsNonConforming ?? [])].filter((x) => x.quote).map((x) => [x.id, x.quote!])));
    }
    const q = files.get(file)!.get(item);
    if (q) out.set(m.id, [q]);
  }
  return out;
}

/** Runs schema validation + invariants and builds the qualified corpus. */
export function runPipeline(): PipelineResult {
  const ajv = makeAjv();
  const errors: string[] = [];
  const load = <T>(rel: string, schemaId: string): T | null => {
    const data = readJson(rel);
    const validate = ajv.getSchema(`https://chronosilicon.local/schemas/${schemaId}`);
    if (!validate) throw new Error(`schema ${schemaId} missing`);
    if (!validate(data)) {
      for (const e of validate.errors ?? []) errors.push(`${rel}${e.instancePath}: ${e.message ?? 'invalid'}`);
      return null;
    }
    return data as T;
  };
  const s = load<{ sources: Evidence[] }>(P.sources, 'sources.schema.json');
  const ph = load<{ phenomena: Phenomenon[] }>(P.phenomena, 'phenomena.schema.json');
  const ms = load<{ measurements: Measurement[] }>(P.measurements, 'measurements.schema.json');
  const gr = load<{ groups: Group[] }>(P.groups, 'groups.schema.json');
  const ob = load<{ observers: ObserverDef[] }>(P.observers, 'observers.schema.json');
  const sc = load<{ scenarios: ScenarioDef[] }>(P.scenarios, 'scenarios.schema.json');
  const td = load<{ decisions: TextDecision[] }>(P.textDecisions, 'text-decisions.schema.json');
  const un = load<{ overrides: Record<string, Universe[]> }>(P.universes, 'universes.schema.json');
  const rg = load<{ ranges: Record<string, { rangeKind: RangeKind; centralKind: CentralKind }> }>(P.ranges, 'ranges.schema.json');
  const ds = load<{ descriptions: Record<string, { fr: string; en: string }> }>(P.descriptions, 'descriptions.schema.json');
  errors.push(...checkRawManifest());
  if (!s || !ph || !ms || !gr || !ob || !sc || !td || !un || !rg || !ds) return { errors, corpus: null, stats: {} };
  errors.push(...checkInvariants({ sources: s.sources, phenomena: ph.phenomena, measurements: ms.measurements }));
  if (errors.length) return { errors, corpus: null, stats: {} };

  const qualified = ms.measurements.filter((m) => m.verificationStatus === 'qualified');
  const normalized = normalize(ph.phenomena, qualified);
  errors.push(...checkV2Invariants(gr.groups, ob.observers, normalized));
  errors.push(...checkScenarios(sc.scenarios, normalized));
  // Every scenario must actually run (no cycle, no deadlock) with its default capacities.
  if (!errors.length) {
    const dur = new Map(normalized.map((m) => [m.id, m.valueSI]));
    for (const def of sc.scenarios) {
      try {
        // Same mapping as the app (scenarioFromDefinition), so the build checks what users run.
        simulate(scenarioFromDefinition(def, (id) => dur.get(id)!, { seed: 1 }));
      } catch (e) {
        errors.push(`scenario ${def.id}: ${(e as Error).message}`);
      }
    }
  }
  if (errors.length) return { errors, corpus: null, stats: {} };
  const usedPh = new Set(qualified.map((m) => m.phenomenonId));
  const usedSrc = new Set(qualified.flatMap((m) => m.sourceIds));
  const inputs: Record<string, string> = {};
  for (const rel of [P.sources, P.phenomena, P.measurements, P.groups, P.observers, P.scenarios, P.textDecisions, P.universes, P.ranges, P.descriptions]) inputs[rel] = sha256(read(rel));
  // Editorial projection (directive R1 v2.1): universes per phenomenon, main first.
  const proj = un.overrides;
  for (const id of Object.keys(proj)) {
    if (!ph.phenomena.some((p) => p.id === id)) errors.push(`${P.universes}: unknown phenomenon ${id}`);
  }
  // Short descriptions (editorial, 2026-12-02): only for known phenomena; checked by PUB-1 like every published text.
  for (const id of Object.keys(ds.descriptions)) {
    if (!ph.phenomena.some((p) => p.id === id)) errors.push(`${P.descriptions}: unknown phenomenon ${id}`);
  }
  if (errors.length) return { errors, corpus: null, stats: {} };
  // Every published value with a bound says what the range and the central value are (review 2026-12-01).
  for (const m of normalized) {
    const r = rg.ranges[m.id];
    const ranged = m.low !== null || m.high !== null;
    if (ranged && !r) errors.push(`${P.ranges}: ${m.id} has a range but no rangeKind/centralKind`);
    if (!ranged && r) errors.push(`${P.ranges}: ${m.id} has no range`);
    if (!r) continue;
    if (r.centralKind === 'lower-bound' && m.low !== m.value && r.rangeKind !== 'one-sided') errors.push(`${P.ranges}: ${m.id} lower-bound but value ≠ low`);
    if (r.centralKind === 'upper-bound' && m.high !== m.value) errors.push(`${P.ranges}: ${m.id} upper-bound but value ≠ high`);
    if (r.rangeKind === 'one-sided' && m.low !== null && m.high !== null && m.low !== m.value && m.high !== m.value) errors.push(`${P.ranges}: ${m.id} one-sided but two distinct bounds`);
  }
  for (const id of Object.keys(rg.ranges)) {
    if (!ms.measurements.some((m) => m.id === id)) errors.push(`${P.ranges}: unknown measurement ${id}`);
  }
  if (errors.length) return { errors, corpus: null, stats: {} };
  const notQualified = ms.measurements.filter((m) => m.verificationStatus !== 'qualified');
  // AUD-012/017, AUD02-002 (ADR-0011): publication policy PUB-1, explicit fields and text-by-text decisions.
  const pub = applyPublicationPolicy({
    measurements: normalized,
    sources: s.sources.filter((x) => usedSrc.has(x.id)),
    groups: gr.groups,
    phenomena: ph.phenomena.filter((p) => usedPh.has(p.id)).map((p) => ({ ...p, description: ds.descriptions[p.id] ?? p.description, universes: universesOf(p.domain, proj[p.id]) })),
    observers: resolveObservers(ob.observers, normalized),
    scenarios: sc.scenarios,
    withheld: notQualified.map((m) => ({
      id: m.id,
      label: ph.phenomena.find((p) => p.id === m.phenomenonId)!.label,
      status: m.verificationStatus,
      reason: m.notes?.split(' | ').find((x) => x.startsWith('Decision: '))?.slice(10) ?? 'No independent verdict yet.',
    })),
    rawQuotes: rawQuotes(ms.measurements),
    withheldQuotes: new Map(notQualified.filter((m) => m.quote).map((m) => [m.id, [m.quote!]])),
    decisions: td.decisions,
  });
  errors.push(...pub.problems.map((p) => `publication ${p}`));
  if (errors.length) return { errors, corpus: null, stats: {}, findings: pub.findings };
  const corpus = {
    schemaVersion: SCHEMA_VERSION,
    corpusVersion: `0.4.0+${sha256(Object.values(inputs).join('')).slice(0, 12)}`,
    inputs,
    phenomena: pub.phenomena,
    measurements: pub.measurements.map((m) => {
      const r = rg.ranges[m.id];
      return r ? { ...m, rangeKind: r.rangeKind, centralKind: r.centralKind } : m;
    }),
    sources: pub.sources,
    groups: pub.groups,
    observers: pub.observers,
    scenarios: pub.scenarios,
    withheld: pub.withheld,
  } as Corpus;
  // The spaces assume a non-empty corpus (first duration, comparison group, scenario): guaranteed here
  // rather than by a crash in the browser (review 2026-12-01).
  if (!corpus.measurements.some((m) => m.quantityKind === 'duration' && m.valueSI > 0)) errors.push('corpus: no published duration');
  if (!corpus.groups.some((g) => g.kind === 'comparison')) errors.push('corpus: no comparison group');
  if (!corpus.groups.some((g) => g.kind === 'hierarchy')) errors.push('corpus: no hierarchy group');
  if (!corpus.scenarios.length) errors.push('corpus: no scenario');
  if (errors.length) return { errors, corpus: null, stats: {}, findings: pub.findings };
  // The published data product has a schema of its own (review 2026-12-01).
  const validateCorpus = ajv.getSchema('https://chronosilicon.local/schemas/corpus.schema.json')!;
  if (!validateCorpus(JSON.parse(JSON.stringify(corpus)))) {
    for (const e of (validateCorpus.errors ?? []).slice(0, 20)) errors.push(`corpus${e.instancePath}: ${e.message ?? 'invalid'}`);
    return { errors, corpus: null, stats: {}, findings: pub.findings };
  }
  const count = (st: string) => ms.measurements.filter((m) => m.verificationStatus === st).length;
  return {
    errors,
    corpus,
    findings: pub.findings,
    publicationCheck: pub.check,
    stats: {
      sources: s.sources.length,
      phenomena: ph.phenomena.length,
      measurements: ms.measurements.length,
      qualified: count('qualified'),
      pending: count('pending'),
      contested: count('contested'),
      rejected: count('rejected'),
      qualifiedPhenomena: usedPh.size,
      groups: gr.groups.length,
      observers: ob.observers.length,
      scenarios: sc.scenarios.length,
    },
  };
}

/** data/raw is immutable: every raw file must match its recorded checksum. */
export function checkRawManifest(): string[] {
  const errors: string[] = [];
  const lines = read(P.rawManifest).toString('utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  const listed = new Map(lines.map((l) => { const [h, f] = l.trim().split(/\s+/); return [f!, h!]; }));
  const files = readdirSync(join(ROOT, P.rawDir)).filter((f) => f.endsWith('.json'));
  for (const f of files) {
    const h = listed.get(f);
    if (!h) errors.push(`raw file ${f} not listed in MANIFEST.sha256`);
    else if (h !== sha256(read(`${P.rawDir}/${f}`))) errors.push(`raw file ${f} modified (checksum mismatch)`);
  }
  for (const f of listed.keys()) if (!files.includes(f)) errors.push(`raw file ${f} listed but missing`);
  return errors;
}

export const serialize = (c: Corpus) => JSON.stringify(c, null, 2) + '\n';
