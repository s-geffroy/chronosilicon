/**
 * @chronosilicon/simulator — abstract discrete-event engine (CS-08).
 * Not a hardware emulator.
 *
 * Time representation: integer femtoseconds as BigInt (resolution 1 fs,
 * exact over the 20+ orders of magnitude between gate delays and deep-space
 * light times; 2^53 fs ≈ 9 s would overflow a double-precision integer).
 * Serialised as decimal strings. Inputs are IEEE doubles: near 86 400 s two
 * neighbouring doubles are ~15 ps apart, so exactness is that of the input.
 *
 * Simultaneity semantics (ADR-0010):
 * - queued events are ordered by (time, event type [cancel < end < ready],
 *   priority, declaration order); starts are never queued, they happen
 *   immediately when a ready task finds a free unit (or none is needed);
 * - all cancellations of one instant, cascades included, are applied as one
 *   atomic phase; freed units are reallocated only after that phase
 *   (resources in declaration order), so a task cancelled at t never starts at t;
 * - a cancellation at the exact end time wins (the task is cancelled);
 * - a resource serves its waiting tasks by (ready time, priority, declaration order).
 * Stale events (end of a cancelled task, ready of a cancelled task, cancel of a
 * finished task) are discarded and do not advance the clock.
 */

/** 1.1.0 (AUDIT-01, ADR-0010): atomic cancellations, completedEnd/horizon, activity, critical links. */
export const SIMULATOR_MODEL_VERSION = '1.1.0';
export const FS_PER_S = 1_000_000_000_000_000n;

export type Fs = bigint;

/** Converts SI seconds (finite, >= 0) to integer femtoseconds (round half up). */
export function secondsToFs(seconds: number): Fs {
  if (!Number.isFinite(seconds) || seconds < 0) throw new SimulationError(`invalid duration ${seconds}`);
  // Split to keep precision for large values: integer seconds + fractional part.
  const whole = Math.floor(seconds);
  const frac = seconds - whole;
  return BigInt(whole) * FS_PER_S + BigInt(Math.round(frac * 1e15));
}
export const fsToSeconds = (t: Fs): number => Number(t / FS_PER_S) + Number(t % FS_PER_S) / 1e15;

export class SimulationError extends Error {
  override name = 'SimulationError';
}

export type DurationSpec =
  | { readonly kind: 'fixed'; readonly seconds: number; readonly measurementId: string | null }
  /** Draw uniformly among sourced empirical samples (no invented distribution). */
  | { readonly kind: 'empirical'; readonly samplesSeconds: readonly number[]; readonly measurementId: string };

export interface Dependency {
  readonly predecessor: string;
  readonly relation: 'finish-to-start' | 'start-to-start';
  /** Extra delay after the predecessor event, s (>= 0). */
  readonly lagSeconds: number;
}

export interface Task {
  readonly id: string;
  readonly label: string;
  readonly actor: string;
  readonly resourceId: string | null;
  readonly duration: DurationSpec;
  /** Lower value = served first among tasks ready at the same time. */
  readonly priority: number;
  readonly dependencies: readonly Dependency[];
  /** Earliest physical start, s (release time). */
  readonly releaseSeconds?: number;
  /** If set, the task is cancelled when this time is reached before it ends. */
  readonly cancelAtSeconds?: number;
}

export interface Resource {
  readonly id: string;
  readonly kind: 'cpu' | 'ram' | 'gpu' | 'storage' | 'network' | 'display' | 'other';
  readonly capacity: number;
}

export interface Scenario {
  readonly id: string;
  readonly modelVersion: string;
  readonly seed: number;
  readonly resources: readonly Resource[];
  readonly tasks: readonly Task[];
  /** Limit on QUEUED events processed (ready, end, cancel); starts are immediate. */
  readonly maxEvents?: number;
}

export type EventKind = 'ready' | 'start' | 'end' | 'cancel';
export interface SimEvent {
  readonly seq: number;
  readonly time: Fs;
  readonly kind: EventKind;
  readonly taskId: string;
  readonly resourceId: string | null;
}

export interface TaskResult {
  readonly id: string;
  readonly ready: Fs | null;
  readonly start: Fs | null;
  readonly end: Fs | null;
  /** Time spent waiting for a resource after being ready. */
  readonly wait: Fs;
  readonly duration: Fs;
  readonly status: 'done' | 'cancelled';
}

export interface ResourceUsage {
  readonly id: string;
  readonly busy: Fs; // ∫ occupied units dt
  readonly maxConcurrent: number;
  readonly capacity: number;
}

/** What fixed the start time of a task on the critical path (ADR-0010 §5). */
export interface CriticalLink {
  readonly taskId: string;
  /**
   * origin: started at t = 0, nothing constrained it;
   * release: started at its release date;
   * finish-to-start / start-to-start: start = predecessor end / start + lag;
   * resource: waited for a unit, start = end (or cancellation) of the task that freed it.
   */
  readonly via: 'origin' | 'release' | 'finish-to-start' | 'start-to-start' | 'resource';
  /** The constraining task (null for origin and release). */
  readonly from: string | null;
  /** Dependency lag (0 for the other causes). */
  readonly lag: Fs;
}

export interface SimulationResult {
  readonly scenarioId: string;
  readonly modelVersion: string;
  readonly seed: number;
  /**
   * Effective end of the run: time of the last recorded event, cancellations
   * included (0 for an empty run). Equals completedEnd when nothing is cancelled.
   */
  readonly makespan: Fs;
  /** End of the last successfully completed task; null when no task completed. */
  readonly completedEnd: Fs | null;
  /** Queue horizon: clock after the last non-stale queued event (stale events excluded). Equals makespan by construction. */
  readonly horizon: Fs;
  /** Stale queued events discarded without effect (they never advance the clock). */
  readonly discardedEvents: number;
  readonly events: readonly SimEvent[];
  readonly tasks: ReadonlyMap<string, TaskResult>;
  readonly resources: readonly ResourceUsage[];
  /**
   * Constraint path explaining completedEnd: from the last-finishing completed
   * task (tie: last declared) back through the cause that fixed each start.
   * Its length is NOT Σ durations (lags, start-to-start, release). Empty if completedEnd is null.
   */
  readonly criticalPath: readonly string[];
  /** criticalPath with the cause of each start, root first (replayable). */
  readonly criticalLinks: readonly CriticalLink[];
  /** Σ executed intervals (end − start) of all started tasks, cancelled ones truncated. */
  readonly sumOfDurations: Fs;
  /** Measure of the union of execution intervals: time during which at least one task runs. */
  readonly activeTime: Fs;
  /** makespan − activeTime: time with no task running (release dates, lags, waits on nothing). */
  readonly idleTime: Fs;
}

/** Mulberry32 — small deterministic PRNG for reproducible sampling. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Validates the scenario statically: ids, references, cycles, values. */
export function validateScenario(s: Scenario): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  for (const t of s.tasks) {
    if (ids.has(t.id)) errs.push(`duplicate task ${t.id}`);
    ids.add(t.id);
  }
  const res = new Map(s.resources.map((r) => [r.id, r]));
  if (res.size !== s.resources.length) errs.push('duplicate resource id');
  if (s.maxEvents !== undefined && !(Number.isInteger(s.maxEvents) && s.maxEvents > 0)) errs.push('maxEvents must be a positive integer');
  for (const r of s.resources) if (!(Number.isInteger(r.capacity) && r.capacity >= 1)) errs.push(`resource ${r.id}: capacity must be an integer >= 1`);
  for (const t of s.tasks) {
    if (t.resourceId !== null && !res.has(t.resourceId)) errs.push(`task ${t.id}: unknown resource ${t.resourceId}`);
    for (const d of t.dependencies) {
      if (!ids.has(d.predecessor)) errs.push(`task ${t.id}: unknown predecessor ${d.predecessor}`);
      if (d.predecessor === t.id) errs.push(`task ${t.id}: depends on itself`);
      if (!Number.isFinite(d.lagSeconds) || d.lagSeconds < 0) errs.push(`task ${t.id}: negative or invalid lag`);
    }
    const dur = t.duration;
    if (dur.kind === 'fixed' && !(Number.isFinite(dur.seconds) && dur.seconds >= 0)) errs.push(`task ${t.id}: invalid duration`);
    if (dur.kind === 'empirical' && (dur.samplesSeconds.length === 0 || dur.samplesSeconds.some((x) => !(Number.isFinite(x) && x >= 0)))) errs.push(`task ${t.id}: invalid samples`);
    if (t.releaseSeconds !== undefined && !(Number.isFinite(t.releaseSeconds) && t.releaseSeconds >= 0)) errs.push(`task ${t.id}: invalid release`);
    if (t.cancelAtSeconds !== undefined && !(Number.isFinite(t.cancelAtSeconds) && t.cancelAtSeconds >= 0)) errs.push(`task ${t.id}: invalid cancellation time`);
    if (!Number.isFinite(t.priority)) errs.push(`task ${t.id}: priority must be finite`);
  }
  // Cycle detection: iterative DFS with colours (no recursion; O(V+E)).
  const byId = new Map(s.tasks.map((t) => [t.id, t]));
  const colour = new Map<string, 0 | 1 | 2>();
  const parent = new Map<string, string>();
  for (const root of s.tasks) {
    if ((colour.get(root.id) ?? 0) !== 0) continue;
    const stack: Array<{ id: string; i: number }> = [{ id: root.id, i: 0 }];
    colour.set(root.id, 1);
    while (stack.length) {
      const top = stack[stack.length - 1]!;
      const deps = byId.get(top.id)!.dependencies.filter((d) => byId.has(d.predecessor));
      if (top.i >= deps.length) { colour.set(top.id, 2); stack.pop(); continue; }
      const next = deps[top.i++]!.predecessor;
      const c = colour.get(next) ?? 0;
      if (c === 1) {
        const cycle = [next];
        for (let x = top.id; x !== next && x !== undefined; x = parent.get(x)!) cycle.push(x);
        errs.push(`dependency cycle: ${cycle.reverse().join(' → ')}`);
        if (errs.length > 50) return errs;
      } else if (c === 0) {
        colour.set(next, 1);
        parent.set(next, top.id);
        stack.push({ id: next, i: 0 });
      }
    }
  }
  return errs;
}

type QueuedKind = Exclude<EventKind, 'start'>;
interface QueueItem { time: Fs; prio: number; order: number; kind: QueuedKind; taskId: string }
const KIND_ORDER: Record<QueuedKind, number> = { cancel: 0, end: 1, ready: 2 };

/** Binary min-heap ordered by (time, event type, priority, declaration order). */
class EventQueue {
  private h: QueueItem[] = [];
  private static less(a: QueueItem, b: QueueItem): boolean {
    if (a.time !== b.time) return a.time < b.time;
    if (KIND_ORDER[a.kind] !== KIND_ORDER[b.kind]) return KIND_ORDER[a.kind] < KIND_ORDER[b.kind];
    if (a.prio !== b.prio) return a.prio < b.prio;
    return a.order < b.order;
  }
  get size() { return this.h.length; }
  peek(): QueueItem | undefined { return this.h[0]; }
  push(x: QueueItem) {
    const h = this.h; h.push(x);
    let i = h.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (!EventQueue.less(h[i]!, h[p]!)) break; [h[i], h[p]] = [h[p]!, h[i]!]; i = p; }
  }
  pop(): QueueItem | undefined {
    const h = this.h; if (!h.length) return undefined;
    const top = h[0]!; const last = h.pop()!;
    if (h.length) {
      h[0] = last; let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < h.length && EventQueue.less(h[l]!, h[m]!)) m = l;
        if (r < h.length && EventQueue.less(h[r]!, h[m]!)) m = r;
        if (m === i) break; [h[i], h[m]] = [h[m]!, h[i]!]; i = m;
      }
    }
    return top;
  }
}

export function simulate(s: Scenario): SimulationResult {
  const problems = validateScenario(s);
  if (problems.length) throw new SimulationError(`invalid scenario: ${problems.join('; ')}`);
  const maxEvents = s.maxEvents ?? 1_000_000;
  const rng = mulberry32(s.seed);
  const order = new Map(s.tasks.map((t, i) => [t.id, i]));
  const tasks = new Map(s.tasks.map((t) => [t.id, t]));
  // Durations drawn once, in declaration order, for reproducibility.
  const duration = new Map<string, Fs>();
  for (const t of s.tasks) {
    const d = t.duration;
    const sec = d.kind === 'fixed' ? d.seconds : d.samplesSeconds[Math.floor(rng() * d.samplesSeconds.length)]!;
    duration.set(t.id, secondsToFs(sec));
  }
  const successors = new Map<string, Array<{ id: string; dep: Dependency }>>();
  for (const t of s.tasks) for (const dep of t.dependencies) {
    const arr = successors.get(dep.predecessor) ?? [];
    arr.push({ id: t.id, dep });
    successors.set(dep.predecessor, arr);
  }
  const pendingDeps = new Map(s.tasks.map((t) => [t.id, t.dependencies.length]));
  const earliestRelease = new Map<string, Fs>(s.tasks.map((t) => [t.id, secondsToFs(t.releaseSeconds ?? 0)]));
  const earliest = new Map<string, Fs>(earliestRelease);
  /** Which predecessor event determined readiness (for the critical path); null = release date or origin. */
  const readyCause = new Map<string, { by: string; dep: Dependency } | null>(s.tasks.map((t) => [t.id, null]));
  /** Task whose release of a unit let this task start after waiting (null = no wait). */
  const startCause = new Map<string, string | null>();

  const res = new Map(s.resources.map((r) => [r.id, { ...r, inUse: 0, maxConcurrent: 0, busy: 0n, lastChange: 0n, waiting: [] as string[], lastFreedBy: null as string | null }]));
  const q = new EventQueue();
  const events: SimEvent[] = [];
  const out = new Map<string, { ready: Fs | null; start: Fs | null; end: Fs | null; status: 'done' | 'cancelled' | 'open' }>(
    s.tasks.map((t) => [t.id, { ready: null, start: null, end: null, status: 'open' }]),
  );
  let now = 0n;
  // Activity: number of running tasks and ∫ [running > 0] dt (union of execution intervals).
  let running = 0;
  let activeTime = 0n;
  let lastActivityChange = 0n;
  const accrueActivity = (delta: number) => {
    if (running > 0) activeTime += now - lastActivityChange;
    lastActivityChange = now;
    running += delta;
  };
  const push = (time: Fs, kind: QueuedKind, taskId: string) => {
    if (time < now) throw new SimulationError(`causality violation: event at ${time} < now ${now}`);
    q.push({ time, prio: tasks.get(taskId)!.priority, order: order.get(taskId)!, kind, taskId });
  };
  for (const t of s.tasks) {
    if (t.dependencies.length === 0) push(earliest.get(t.id)!, 'ready', t.id);
    if (t.cancelAtSeconds !== undefined) push(secondsToFs(t.cancelAtSeconds), 'cancel', t.id);
  }
  const accrue = (r: { inUse: number; busy: bigint; lastChange: bigint }) => {
    r.busy += BigInt(r.inUse) * (now - r.lastChange);
    r.lastChange = now;
  };
  const tryStart = (rid: string) => {
    const r = res.get(rid)!;
    r.waiting.sort((a, b) => {
      const ra = out.get(a)!.ready!, rb = out.get(b)!.ready!;
      if (ra !== rb) return ra < rb ? -1 : 1;
      const pa = tasks.get(a)!.priority, pb = tasks.get(b)!.priority;
      return pa !== pb ? pa - pb : order.get(a)! - order.get(b)!;
    });
    while (r.inUse < r.capacity && r.waiting.length) {
      const id = r.waiting.shift()!;
      accrue(r);
      r.inUse++;
      r.maxConcurrent = Math.max(r.maxConcurrent, r.inUse);
      startTask(id, out.get(id)!.ready! < now ? r.lastFreedBy : null);
    }
  };
  const startTask = (id: string, waitedFor: string | null) => {
    const o = out.get(id)!;
    o.start = now;
    accrueActivity(+1);
    startCause.set(id, waitedFor);
    events.push({ seq: events.length, time: now, kind: 'start', taskId: id, resourceId: tasks.get(id)!.resourceId });
    push(now + duration.get(id)!, 'end', id);
    for (const s2 of successors.get(id) ?? []) if (s2.dep.relation === 'start-to-start') satisfy(s2.id, now + secondsToFs(s2.dep.lagSeconds), id, s2.dep);
  };
  // Binding cause: the latest constraint; on a tie, the first dependency to
  // arrive, and a dependency tying with the release date wins over the release.
  const satisfy = (id: string, at: Fs, by: string, dep: Dependency) => {
    if (at > earliest.get(id)!) { earliest.set(id, at); readyCause.set(id, { by, dep }); }
    else if (readyCause.get(id) === null && at === earliest.get(id)) readyCause.set(id, { by, dep });
    const n = pendingDeps.get(id)! - 1;
    pendingDeps.set(id, n);
    if (n === 0 && out.get(id)!.status === 'open') push(earliest.get(id)!, 'ready', id);
  };
  /**
   * Iterative cascade (no recursion: long chains must not overflow the stack).
   * Frees units but does NOT reallocate them: the caller does it once every
   * cancellation of the instant has been applied (atomic phase, ADR-0010 §2).
   */
  const cancelCascade = (rootId: string, freed: Set<string>) => {
    const stack = [rootId];
    while (stack.length) {
      const id = stack.pop()!;
      const o = out.get(id)!;
      if (o.status !== 'open') continue;
      o.status = 'cancelled';
      events.push({ seq: events.length, time: now, kind: 'cancel', taskId: id, resourceId: tasks.get(id)!.resourceId });
      const rid = tasks.get(id)!.resourceId;
      if (rid) {
        const r = res.get(rid)!;
        const wi = r.waiting.indexOf(id);
        if (wi >= 0) r.waiting.splice(wi, 1);
        else if (o.start !== null) { accrue(r); r.inUse--; r.lastFreedBy = id; o.end = now; accrueActivity(-1); freed.add(rid); }
      } else if (o.start !== null) { o.end = now; accrueActivity(-1); }
      for (const s2 of successors.get(id) ?? []) stack.push(s2.id);
    }
  };

  let processed = 0;
  let discarded = 0;
  const popCounted = () => {
    if (++processed > maxEvents) throw new SimulationError(`event limit ${maxEvents} exceeded`);
    return q.pop()!;
  };
  while (q.size) {
    const e = popCounted();
    const o = out.get(e.taskId)!;
    const t = tasks.get(e.taskId)!;
    // Every queued event targets an open task; otherwise it is stale (end or
    // ready of a cancelled task, cancel of a finished one) and is discarded
    // without advancing the clock.
    if (o.status !== 'open') { discarded++; continue; }
    now = e.time;
    if (e.kind === 'cancel') {
      // Atomic phase: apply every cancellation of this instant (they sort
      // first at a given time), then reallocate the freed units.
      const freed = new Set<string>();
      cancelCascade(e.taskId, freed);
      for (let n = q.peek(); n && n.time === now && n.kind === 'cancel'; n = q.peek()) {
        const c = popCounted();
        if (out.get(c.taskId)!.status === 'open') cancelCascade(c.taskId, freed); else discarded++;
      }
      for (const r of s.resources) if (freed.has(r.id)) tryStart(r.id);
      continue;
    }
    if (e.kind === 'ready') {
      o.ready = now;
      events.push({ seq: events.length, time: now, kind: 'ready', taskId: t.id, resourceId: t.resourceId });
      if (t.resourceId === null) startTask(t.id, null);
      else { res.get(t.resourceId)!.waiting.push(t.id); tryStart(t.resourceId); }
    } else if (e.kind === 'end') {
      o.end = now;
      o.status = 'done';
      accrueActivity(-1);
      events.push({ seq: events.length, time: now, kind: 'end', taskId: t.id, resourceId: t.resourceId });
      if (t.resourceId) { const r = res.get(t.resourceId)!; accrue(r); r.inUse--; r.lastFreedBy = t.id; tryStart(t.resourceId); }
      for (const s2 of successors.get(t.id) ?? []) if (s2.dep.relation === 'finish-to-start') satisfy(s2.id, now + secondsToFs(s2.dep.lagSeconds), t.id, s2.dep);
    }
  }
  const stuck = [...out.entries()].filter(([, o]) => o.status === 'open').map(([id]) => id);
  if (stuck.length) throw new SimulationError(`deadlock or impossible cause: tasks never completed: ${stuck.join(', ')}`);
  for (const r of res.values()) accrue(r);
  accrueActivity(0);

  const results = new Map<string, TaskResult>();
  let completedEnd: Fs | null = null;
  let sum = 0n;
  let last: string | null = null;
  for (const t of s.tasks) {
    const o = out.get(t.id)!;
    const d = o.start !== null && o.end !== null ? o.end - o.start : 0n;
    results.set(t.id, {
      id: t.id, ready: o.ready, start: o.start, end: o.end, duration: d,
      wait: o.ready !== null && o.start !== null ? o.start - o.ready : 0n,
      status: o.status === 'cancelled' ? 'cancelled' : 'done',
    });
    sum += d;
    if (o.status === 'done' && (completedEnd === null || o.end! >= completedEnd)) { completedEnd = o.end!; last = t.id; }
  }
  // Effective end = last recorded event (the log is time-ordered). Every
  // non-stale queued event logs an event at its own time and starts happen at
  // such times, so the queue horizon `now` coincides with it.
  const makespan = events.length ? events[events.length - 1]!.time : 0n;
  if (makespan !== now) throw new SimulationError(`internal: horizon ${now} differs from effective end ${makespan}`);
  // Critical path: walk back from the last-finishing completed task through
  // whichever cause (resource wait, then dependency, else release/origin) fixed each start.
  const links: CriticalLink[] = [];
  const seen = new Set<string>();
  let cur = last;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const waited = startCause.get(cur) ?? null;
    const rc = readyCause.get(cur) ?? null;
    const release = earliestRelease.get(cur)!;
    const link: CriticalLink = waited !== null ? { taskId: cur, via: 'resource', from: waited, lag: 0n }
      : rc !== null ? { taskId: cur, via: rc.dep.relation, from: rc.by, lag: secondsToFs(rc.dep.lagSeconds) }
      : { taskId: cur, via: release > 0n ? 'release' : 'origin', from: null, lag: 0n };
    links.unshift(link);
    cur = link.from;
  }
  return {
    scenarioId: s.id, modelVersion: SIMULATOR_MODEL_VERSION, seed: s.seed,
    makespan, completedEnd, horizon: now, discardedEvents: discarded, events, tasks: results,
    resources: [...res.values()].map((r) => ({ id: r.id, busy: r.busy, maxConcurrent: r.maxConcurrent, capacity: r.capacity })),
    criticalPath: links.map((l) => l.taskId), criticalLinks: links,
    sumOfDurations: sum, activeTime, idleTime: makespan - activeTime,
  };
}

/** JSON-safe serialisation (BigInt → decimal string of femtoseconds). */
export function serializeResult(r: SimulationResult): string {
  return JSON.stringify({ ...r, tasks: Object.fromEntries(r.tasks) }, (_k, v) => (typeof v === 'bigint' ? v.toString() : v));
}

/** Curated scenario definition, structurally (the ontology's ScenarioDef satisfies it). */
export interface ScenarioDefinition {
  readonly id: string;
  readonly resources: readonly { readonly id: string; readonly kind: Resource['kind']; readonly capacity: number }[];
  readonly tasks: readonly { readonly id: string; readonly measurementId: string; readonly resourceId: string | null; readonly dependsOn: readonly string[] }[];
}

/**
 * The single mapping from a curated definition to a simulator scenario (review 2026-12-01: the build
 * check and the app each had a copy). Fixed durations from the corpus, priority = order of the
 * tasks, finish-to-start dependencies without lag. `durationOf` returns the SI duration of a
 * qualified measurement, or throws.
 */
export function scenarioFromDefinition(
  def: ScenarioDefinition,
  durationOf: (measurementId: string) => number,
  opts: { readonly seed: number; readonly capacities?: Readonly<Record<string, number>> },
): Scenario {
  return {
    id: def.id,
    modelVersion: SIMULATOR_MODEL_VERSION,
    seed: opts.seed,
    resources: def.resources.map((r) => ({ id: r.id, kind: r.kind, capacity: opts.capacities?.[r.id] ?? r.capacity })),
    tasks: def.tasks.map((t, i) => ({
      id: t.id,
      label: t.id,
      actor: def.id,
      resourceId: t.resourceId,
      duration: { kind: 'fixed' as const, seconds: durationOf(t.measurementId), measurementId: t.measurementId },
      priority: i,
      dependencies: t.dependsOn.map((p) => ({ predecessor: p, relation: 'finish-to-start' as const, lagSeconds: 0 })),
    })),
  };
}
