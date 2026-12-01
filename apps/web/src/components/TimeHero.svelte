<script lang="ts">
  /**
   * The memorable element of each style (design identity), always built from corpus values:
   *  - signal : a 4 GHz clock trace above a phenomena trace on the universal log axis;
   *  - ribbon : the 36 decades as a spectrum, with a cursor reading physical and subjective time;
   *  - strata : the thirteen time bands stacked like geological layers.
   * Every click leads to a sheet or zooms the chronology below.
   */
  import { UNIVERSE_OF, type NormalizedMeasurement } from '@chronosilicon/ontology';
  import { clockedObserver, toSubjective } from '@chronosilicon/observers';
  import { app } from '../lib/app.svelte';
  import { corpus, phenomenonOf } from '../lib/corpus';
  import { BANDS, WINDOW, bandOf, bandWindow, type BandId } from '../lib/timescale';
  import type { MessageKey } from '../lib/i18n';
  import { formatCalendar, formatDecade, formatFrequency, formatPhysicalDuration, pow10 } from '../lib/format';

  const t = app.t;
  const lang = $derived(app.s.lang);
  const f = $derived(app.s.frequencyHz);
  const subj = (s: number) => formatCalendar(toSubjective(s, clockedObserver(f)).subjectiveSeconds, lang);
  const label = (m: NormalizedMeasurement) => phenomenonOf(m).label[lang];
  const open = (m: NormalizedMeasurement) => app.openSheet(m.id);
  const zoomTo = (z: [number, number]) => app.zoomChronology(z);

  const durations = corpus.measurements.filter((m) => m.quantityKind === 'duration' && m.valueSI > 0);
  const byId = new Map(durations.map((m) => [m.id, m]));
  /** Landmarks shared by the signal style: one per universe of experience, from attoseconds to deep time. */
  const LANDMARKS = [
    'phys-shortest-attosecond-pulse-2017-m1', 'intel-xeon5500-local-dram-latency-m1', 'human-simple-visual-reaction-time-m1',
    'physio-heartbeat-interval-m1', 'trans-flight-paris-new-york-m1', 'physio-life-expectancy-us-2024-m1',
    'geo-age-great-pyramid-m1', 'astro-age-of-earth-m1',
  ];
  const landmarks = LANDMARKS.map((id) => byId.get(id)).filter((m): m is NormalizedMeasurement => !!m);

  // ---------- signal ----------
  const W = 1000;
  const x = (s: number) => ((Math.log10(s) - WINDOW[0]) / (WINDOW[1] - WINDOW[0])) * W;
  const clockPath = (() => {
    let d = 'M 0 48';
    for (let i = 0; i < 40; i++) { const a = i * 25; d += ` L ${a} 48 L ${a} 18 L ${a + 12.5} 18 L ${a + 12.5} 48`; }
    return d + ` L ${W} 48`;
  })();
  const tracePath = $derived.by(() => {
    let d = 'M 0 132';
    for (const m of [...landmarks].sort((a, b) => a.valueSI - b.valueSI)) {
      const px = x(m.valueSI);
      d += ` L ${px - 6} 132 L ${px} 92 L ${px + 6} 132`;
    }
    return d + ` L ${W} 132`;
  });

  // ---------- ribbon ----------
  let cursor = $state(Math.log10(0.75)); // a heartbeat: a familiar first reading
  const cursorS = $derived(10 ** cursor);
  const nearest = $derived.by(() => {
    let best: NormalizedMeasurement | null = null;
    let dist = Infinity;
    for (const m of durations) {
      const d = Math.abs(Math.log10(m.valueSI) - cursor);
      if (d < dist && UNIVERSE_OF[phenomenonOf(m).domain] !== 'computing') { dist = d; best = m; }
    }
    return dist <= 1 ? best : null;
  });
  const pct = (e: number) => ((e - WINDOW[0]) / (WINDOW[1] - WINDOW[0])) * 100;

  // ---------- strata ----------
  /** Thirteen layer tones, pale and fine at the top, dark and deep at the bottom. */
  // Light layers carry dark ink, dark layers light ink; each pair clears WCAG AA (≥ 4.5:1).
  const LAYERS = ['#f3efe2', '#ece3c8', '#e5d6ad', '#dcc58f', '#d4b57a', '#cca86a', '#c49a5b', '#7a5230', '#6b462d', '#5a3c29', '#4a3325', '#3b2b21', '#2b231d'];
  const strata = BANDS.map((b, i) => {
    const inBand = durations.filter((m) => bandOf(m.valueSI) === b.id);
    const center = b.hi === Infinity ? Math.log10(b.lo) + 2 : (Math.log10(b.lo) + Math.log10(b.hi)) / 2;
    const pool = inBand.filter((m) => UNIVERSE_OF[phenomenonOf(m).domain] !== 'computing');
    const ex = (pool.length ? pool : inBand).slice().sort((a, b2) => Math.abs(Math.log10(a.valueSI) - center) - Math.abs(Math.log10(b2.valueSI) - center))[0] ?? null;
    return { band: b, n: inBand.length, ex, bg: LAYERS[i]!, fg: i < 7 ? '#26302b' : '#f3efe2' };
  });
  const win: [number, number] = [WINDOW[0], WINDOW[1]];
</script>

<section class="hero hero-{app.s.style}" aria-labelledby="hero-h" data-testid="hero">
  {#if app.s.style === 'signal'}
    <h2 id="hero-h" class="hero-title">{t('hero.signal.title', { f: formatFrequency(f, lang) })}</h2>
    <p class="hero-lede">{t('hero.signal.lede', { f: formatFrequency(f, lang), c: formatPhysicalDuration(1 / f, lang) })}</p>
    <div class="scope">
      <svg viewBox="0 0 {W} 274" role="group" aria-labelledby="scope-desc" data-testid="scope">
        <desc id="scope-desc">{t('hero.signal.desc')}</desc>
        <g class="graticule">
          {#each Array.from({ length: 19 }, (_, i) => i * 2) as d (d)}<line x1={(d / 36) * W} y1="0" x2={(d / 36) * W} y2="274" />{/each}
          {#each [33, 112, 254] as y (y)}<line x1="0" y1={y} x2={W} y2={y} />{/each}
        </g>
        <text class="readout" x="6" y="14"><tspan class="ch1">CH1</tspan> {formatFrequency(f, lang)} · {formatPhysicalDuration(1 / f, lang)}</text>
        <path class="clock" d={clockPath} />
        <path class="trace" d={tracePath} />
        {#each landmarks as m, i (m.id)}
          {@const px = x(m.valueSI)}
          {@const row = [150, 189, 228][i % 3]!}
          {@const short = t(`hero.mark.${m.id}` as MessageKey)}
          <a href={app.href({ selected: m.id })} onclick={(e) => { e.preventDefault(); open(m); }} aria-label={`${short} ${formatPhysicalDuration(m.valueSI, lang)}`}>
            <text class="mark-label" x={px} y={row} text-anchor={px < 80 ? 'start' : px > 920 ? 'end' : 'middle'}>{short}</text>
            <text class="mark-val" x={px} y={row + 16} text-anchor={px < 80 ? 'start' : px > 920 ? 'end' : 'middle'}>{` ${formatPhysicalDuration(m.valueSI, lang)}`}</text>
          </a>
        {/each}
        {#each [-18, -12, -6, 0, 6, 12, 18] as e (e)}
          <text class="axis-label" x={((e - WINDOW[0]) / 36) * W} y="268" text-anchor={e === -18 ? 'start' : e === 18 ? 'end' : 'middle'}>{pow10(e)} s</text>
        {/each}
      </svg>
      <ul class="scope-list" data-testid="scope-list">
        {#each landmarks as m (m.id)}
          <li><button type="button" class="link" onclick={() => open(m)}>{t(`hero.mark.${m.id}` as MessageKey)}</button> <span class="mark-val-html">{formatPhysicalDuration(m.valueSI, lang)}</span></li>
        {/each}
      </ul>
    </div>
  {:else if app.s.style === 'ribbon'}
    <h2 id="hero-h" class="hero-title">{t('hero.ribbon.title')}</h2>
    <p class="hero-lede">{t('hero.ribbon.lede')}</p>
    <div class="ribbon-wrap">
      <div class="ribbon" aria-hidden="true"></div>
      <span class="ribbon-cursor" style:left="{pct(cursor)}%" aria-hidden="true"></span>
      <div class="ribbon-ticks" aria-hidden="true">
        {#each [-18, -12, -6, 0, 6, 12, 18] as e (e)}<span style:left="{pct(e)}%">{formatDecade(e, lang)}</span>{/each}
      </div>
      <label class="ribbon-label" for="ribbon-range">{t('hero.ribbon.range')}</label>
      <input id="ribbon-range" class="ribbon-range" type="range" min={WINDOW[0]} max={WINDOW[1]} step="0.05" bind:value={cursor}
        aria-valuetext={`${formatPhysicalDuration(cursorS, lang)} ; ${subj(cursorS)}`} data-testid="ribbon-range" />
    </div>
    <!-- Not a live region: the slider's aria-valuetext already speaks each position (review 2026-12-01). -->
    <div class="ribbon-readout" data-testid="ribbon-readout">
      <span class="big">{formatPhysicalDuration(cursorS, lang)}</span>
      <span>{t('hero.ribbon.subjective', { f: formatFrequency(f, lang), s: subj(cursorS) })}</span>
      {#if nearest}<span class="near">{t('hero.ribbon.near')} <button type="button" class="link" onclick={() => open(nearest!)}>{label(nearest)}</button> ({formatPhysicalDuration(nearest.valueSI, lang)})</span>{/if}
      <button type="button" class="link" onclick={() => zoomTo([Math.floor(cursor) - 1, Math.floor(cursor) + 2])}>{t('hero.ribbon.zoom')}</button>
    </div>
  {:else}
    <h2 id="hero-h" class="hero-title">{t('hero.strata.title')}</h2>
    <p class="hero-lede">{t('hero.strata.lede')}</p>
    <ol class="strata" data-testid="strata">
      {#each strata as s (s.band.id)}
        <li>
          <button type="button" class="stratum" style:--s-bg={s.bg} style:--s-fg={s.fg} onclick={() => zoomTo(bandWindow(s.band, win))} data-testid={`stratum-${s.band.id}`}>
            <span class="s-name">{t(`band.${s.band.id as BandId}`)}</span>
            <span class="s-ex">{s.ex ? `${label(s.ex)} (${formatPhysicalDuration(s.ex.valueSI, lang)})` : t('hero.strata.empty')}</span>
            <span class="s-n">{t('hero.strata.n', { n: s.n })}</span>
          </button>
        </li>
      {/each}
    </ol>
  {/if}
</section>
