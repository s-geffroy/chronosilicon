<script lang="ts">
  import { UNIVERSE_OF } from '@chronosilicon/ontology';
  import { app } from '../lib/app.svelte';
  import { measurementById, phenomenonOf, sourceById } from '../lib/corpus';
  import { clockedObserver, toSubjective } from '@chronosilicon/observers';
  import { BASE_UNIT } from '@chronosilicon/metrology';
  import { termsIn } from '../lib/glossary';
  import { digitsFor, formatDate, formatCalendar, formatFrequency, formatLevel, formatNumber, formatPhysicalDuration, formatSI, formatValue } from '../lib/format';

  const t = app.t;
  let dialog: HTMLDialogElement | undefined = $state();
  const m = $derived(app.s.selected ? measurementById.get(app.s.selected) ?? null : null);
  const lang = $derived(app.s.lang);
  const level = $derived(app.s.level);
  /** "Label : value" with French spacing (non-breaking space before the colon). */
  const colon = $derived(lang === 'fr' ? '\u00a0: ' : ': ');
  const dig = $derived(m ? digitsFor(m) : undefined);
  /** Language of the cited source text (title, quote): English unless the source says otherwise. */
  const srcLang = (id: string) => sourceById.get(id)?.language ?? 'en';
  const sub = $derived(m && m.quantityKind === 'duration' ? toSubjective(m.valueSI, clockedObserver(app.s.frequencyHz)) : null);

  $effect(() => {
    if (!dialog) return;
    if (m && !dialog.open) dialog.showModal();
    if (!m && dialog.open) dialog.close();
  });
  const close = () => app.closeSheet();
  let copied = $state('');
  async function copyLink() {
    try { await navigator.clipboard.writeText(location.href); copied = t('export.copied'); } catch { copied = t('export.copyFailed'); }
  }
</script>

<dialog bind:this={dialog} onclose={() => { if (app.s.selected) close(); }} aria-labelledby="sheet-h" data-testid="sheet">
  {#if m}
    {@const p = phenomenonOf(m)}
    <header>
      <p class="kicker">{t('sheet.heading')} · {(p.universes ?? [UNIVERSE_OF[p.domain]]).map((u) => t(`universe.${u}`)).join(' · ')}</p>
      <h2 id="sheet-h">{p.label[lang]}</h2>
      <button type="button" class="close" onclick={close} aria-label={t('sheet.close')}>×</button>
      <p class="sheet-share"><button type="button" class="link" onclick={copyLink} data-testid="sheet-copy">{t('sheet.copyLink')}</button> <span role="status">{copied}</span></p>
    </header>
    {#if p.description}<p class="sheet-description" data-testid="sheet-description">{p.description[lang]}</p>{/if}
    {@const terms = termsIn(`${p.label.fr} ${p.label.en}`)}
    {#if terms.length}
      <details class="terms" data-testid="sheet-terms"><summary>{t('sheet.terms')}</summary>
        <dl>{#each terms as g (g.term)}<dt>{g.term}</dt><dd>{g.def[lang]}</dd>{/each}</dl>
      </details>
    {/if}
    <dl>
      <dt>{t('sheet.value')}</dt>
      <dd data-testid="sheet-value">{formatValue(m.value, m.unit, lang, dig)}</dd>
      {#if m.low !== null || m.high !== null}
        <dt>{m.rangeKind ? t(`range.${m.rangeKind}`) : t('sheet.interval')}</dt>
        <dd data-testid="sheet-interval">{#if m.low !== null && m.high !== null}{formatValue(m.low, m.unit, lang, dig)} – {formatValue(m.high, m.unit, lang, dig)}{:else if m.low !== null}≥ {formatValue(m.low, m.unit, lang, dig)}{:else if m.high !== null}≤ {formatValue(m.high, m.unit, lang, dig)}{/if}</dd>
        {#if m.centralKind}<dd class="help" data-testid="sheet-central">{t('central.label')}{colon}{t(`central.${m.centralKind}`)}</dd>{/if}
      {/if}
      {#if sub}
        <dt>{t('sheet.subjective', { f: formatFrequency(app.s.frequencyHz, lang) })}</dt>
        <dd>
          <strong>{formatCalendar(sub.subjectiveSeconds, lang)}</strong>
          <span class="help">{t('sheet.cycles', { n: formatNumber(sub.referenceUnits, lang, 3) })}</span>
        </dd>
        {#if level === 'explore'}
          <dd class="analogy" data-testid="sheet-analogy">{t('sheet.analogy', { t: formatCalendar(sub.subjectiveSeconds, lang) })}</dd>
        {/if}
      {/if}
      <dt>{t('sheet.conditions')}</dt><dd>{m.conditions[lang]}</dd>
      {#if m.configuration}<dt>{t('sheet.configuration')}</dt><dd lang="en">{m.configuration}</dd>{/if}
      <dt>{t('sheet.provenance')}</dt><dd>{t(`prov.${m.provenanceType}`)} · {t('sheet.verification')}{colon}{t(`ver.${m.verificationStatus}`)}</dd>
      {#if m.provenanceType === 'conventional' || m.provenanceType === 'illustrative'}
        <dd class="flag" data-testid="sheet-flag">{t(m.provenanceType === 'conventional' ? 'sheet.conventionalNote' : 'sheet.illustrativeNote')}</dd>
      {/if}
      {#if m.era !== null}<dt>{t('sheet.era')}</dt><dd>{m.era}</dd>{/if}
      {#if level !== 'explore'}
        <dt>{t('sheet.si')}</dt>
        <dd class="mono" data-testid="sheet-si">{m.quantityKind === 'duration' ? formatPhysicalDuration(m.valueSI, lang) + ' · ' : ''}{formatSI(m.valueSI, m.value, BASE_UNIT[m.quantityKind], lang, dig)}</dd>
        {#if m.calculation}<dt>{t('sheet.calculation')}</dt><dd class="mono">{m.calculation.formula}</dd>{/if}
      {/if}
      {#if level === 'scientific'}
        <dt>{t('sheet.protocol')}</dt><dd data-testid="sheet-protocol">{#if m.protocol}{#if lang === 'fr'}<span class="help">{t('sheet.notesLang')}</span> {/if}<span lang="en">{m.protocol}</span>{:else}{t('sheet.protocolNone')}{/if}</dd>
        <dt>{t('sheet.uncertainty')}</dt>
        <dd data-testid="sheet-uncertainty">
          {#if m.uncertainty}
            {@const u = m.uncertainty}
            {#if u.type === 'confidence-interval'}{formatValue(u.low!, m.unit, lang)} – {formatValue(u.high!, m.unit, lang)} ({t('unc.confidence-interval', { level: formatLevel(u.level!, lang) })}){:else}± {formatValue(u.value!, m.unit, lang)} ({t(`unc.${u.type}`)}){/if}{#if u.sampleCount !== null}<span class="unc">· {t('unc.n', { n: u.sampleCount })}</span>{/if}
            <span class="help block">{#if u.statement !== null}{t('unc.statement')}{#if lang === 'fr'} {t('sheet.sourceLang')}{/if} <span lang="en">{u.statement}</span>{:else}{t('sheet.excerptWithheldShort')}{/if} — <span lang="en">{u.locator}</span></span>
          {:else if m.provenanceType === 'calculated'}{t('unc.notPropagated')}{:else}{t('sheet.uncertaintyUnknown')}{/if}
        </dd>
        {#if m.statistics}
          <dt>{t('stats.label')}</dt>
          <dd data-testid="sheet-statistics">
            {m.statistics.quantiles.map((q) => `P${formatLevel(q.p, lang)} ${formatValue(q.value, m.unit, lang)}`).join(' · ')}
            · {m.statistics.sampleCount !== null ? t('unc.n', { n: m.statistics.sampleCount }) : t('stats.nUnknown')}
            <span class="help block">{t('stats.method')}{colon.trimEnd()}{#if lang === 'fr'} {t('sheet.notesLang')}{/if} <span lang="en">{m.statistics.method}</span>{#if m.statistics.sampleCountNote} — <span lang="en">{m.statistics.sampleCountNote}</span>{/if}</span>
          </dd>
        {/if}
        {#if m.quote}<dt>{t('sheet.quote')}</dt><dd><blockquote lang={srcLang(m.sourceIds[0] ?? '')}>{m.quote}</blockquote></dd>
        {:else if m.excerpt?.status === 'withheld'}<dt>{t('sheet.quote')}</dt><dd data-testid="sheet-excerpt-withheld">{t('sheet.excerptWithheld')}</dd>{/if}
        <dt>{t('sheet.raw')}</dt><dd class="mono">{m.rawRef}</dd>
        {#if m.notes}<dt>{t('sheet.notes')}</dt><dd>{#if lang === 'fr'}<span class="help">{t('sheet.notesLang')}</span> {/if}<span lang="en">{m.notes}</span></dd>{/if}
      {/if}
    </dl>
    <h3>{t('sheet.source')}</h3>
    {#each m.sourceIds as sid (sid)}
      {@const s = sourceById.get(sid)}
      {#if s}
        <div class="source" data-testid="sheet-source">
          <p><cite lang={s.language ?? 'en'}>{s.title}</cite>{s.author ? ` — ${s.author}` : ''} · <span lang={s.language ?? 'en'}>{s.publisher}</span>{s.publishedDate ? ` · ${s.publishedDate}` : ''}{s.version ? ` · ${s.version}` : ''}</p>
          <p>{t('sheet.locator')}{colon}<span lang="en">{m.locator}</span></p>
          <p>{t('sheet.accessed')} <time datetime={s.accessedAt}>{formatDate(s.accessedAt, lang)}</time> · {t('sheet.license')}{colon}<span lang="en">{s.license}</span></p>
          <p><a href={s.url} rel="noopener noreferrer" target="_blank">{t('sheet.link')}</a>{s.doi ? ` · DOI ${s.doi}` : ''}</p>
        </div>
      {/if}
    {/each}
  {/if}
</dialog>
