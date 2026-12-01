<script lang="ts">
  /**
   * Guided entry (directive v2.0 §6.1): the 4 GHz convention with three conversions computed
   * from the corpus at the current frequency. Convention, not a perception of the processor.
   */
  import { app } from '../lib/app.svelte';
  import { corpus, phenomenonOf } from '../lib/corpus';
  import { formatCalendar, formatFrequency, formatPhysicalDuration } from '../lib/format';
  import { clockedObserver, toSubjective } from '@chronosilicon/observers';

  const t = app.t;
  const lang = $derived(app.s.lang);
  const EXAMPLES = ['intel-xeon5500-local-dram-latency-m1', 'human-voluntary-blink-duration-m1', 'physio-heartbeat-interval-m1'];
  const examples = EXAMPLES.map((id) => corpus.measurements.find((m) => m.id === id)).filter((m) => m !== undefined);
  const subj = (s: number) => formatCalendar(toSubjective(s, clockedObserver(app.s.frequencyHz)).subjectiveSeconds, lang);
  let open = $state(typeof window === 'undefined' || window.matchMedia('(min-width: 40rem)').matches);
  const cycle = $derived(formatPhysicalDuration(1 / app.s.frequencyHz, lang));
</script>

<!-- Open on wide screens, folded on phones so the chronology comes sooner (review 2026-12-01). -->
<details class="intro-card" bind:open data-testid="guided-intro">
  <summary><h2 id="intro-h">{t('intro.heading', { f: formatFrequency(app.s.frequencyHz, lang) })}</h2></summary>
  <p>{t('intro.cycle', { f: formatFrequency(app.s.frequencyHz, lang), c: cycle })}</p>
  <ul>
    <li>{t('intro.second', { s: subj(1) })}</li>
    {#each examples as m (m.id)}
      <li><button type="button" class="link" onclick={() => app.openSheet(m.id)}>{phenomenonOf(m).label[lang]}</button> ({formatPhysicalDuration(m.valueSI, lang)}) → <strong>{subj(m.valueSI)}</strong></li>
    {/each}
  </ul>
  <p class="help">{t('intro.note')}</p>
</details>
