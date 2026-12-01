<script lang="ts">
  import { tick, type Component } from 'svelte';
  import { app, APP_VERSION } from './lib/app.svelte';
  import { corpus } from './lib/corpus';
  import { ROUTES, LEVELS, STYLES, type Route } from './lib/url-state';
  import Timeline from './components/Timeline.svelte';
  import Unavailable from './components/Unavailable.svelte';
  import Sheet from './components/Sheet.svelte';
  import type { MessageKey } from './lib/i18n';

  const PLANNED: Partial<Record<Route, string>> = {};
  type Lazy = () => Promise<{ default: Component }>;
  const LAZY: Partial<Record<Route, Lazy>> = {
    converter: () => import('./components/Converter.svelte'),
    architecture: () => import('./components/Architecture.svelte'),
    comparison: () => import('./components/Comparison.svelte'),
    observers: () => import('./components/Observers.svelte'),
    simulation: () => import('./components/Simulation.svelte'),
    immersion: () => import('./components/Immersion.svelte'),
    laboratory: () => import('./components/Laboratory.svelte'),
    about: () => import('./components/About.svelte'),
  };
  const t = app.t;
  let route = $derived(app.s.route);

  /**
   * After a change of space: back to the top, focus on the page heading (announced by screen readers).
   * After a zoom requested from a hero: scroll to the chronology and focus its window status.
   */
  let prevRoute: string | null = null;
  $effect(() => {
    const r = route;
    const req = app.focusRequest;
    const changed = prevRoute !== null && r !== prevRoute;
    prevRoute = r;
    if (!changed && req === null) return;
    void tick().then(() => {
      if (req === 'chart') {
        app.focusRequest = null;
        const target = document.querySelector<HTMLElement>('[data-testid="zoom-status"]');
        if (target) { target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'start' }); return; }
      }
      window.scrollTo(0, 0);
      // Spaces load on demand: wait (a few frames at most) for the heading to exist.
      let frames = 0;
      const focusHeading = () => {
        const h = document.querySelector<HTMLElement>('main h1');
        if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
        else if (frames++ < 120) requestAnimationFrame(focusHeading);
      };
      focusHeading();
    });
  });

  $effect(() => {
    document.documentElement.lang = app.s.lang;
    document.documentElement.dataset.style = app.s.style;
    document.title = `${t(`nav.${route}` as MessageKey)} — ${t('app.title')}`;
  });
</script>

<a class="skip" href="#main" onclick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>{t('app.skip')}</a>

<header class="site-header">
  <div class="brand">
    <p class="name">{t('app.title')}</p>
    <p class="tagline">{t('app.tagline')}</p>
    <p class="signature">{t('app.subtitle')}</p>
  </div>
  <div class="global-controls">
    <label>
      <span>{t('level.label')}</span>
      <select value={app.s.level} onchange={(e) => app.set({ level: e.currentTarget.value as typeof app.s.level })} data-testid="level">
        {#each LEVELS as l (l)}<option value={l}>{t(`level.${l}`)}</option>{/each}
      </select>
    </label>
    <label>
      <span>{t('style.label')}</span>
      <select value={app.s.style} onchange={(e) => app.set({ style: e.currentTarget.value as typeof app.s.style })} data-testid="style">
        {#each STYLES as st (st)}<option value={st}>{t(`style.${st}`)}</option>{/each}
      </select>
    </label>
    <!-- The visible name is in the other language (marked lang); the description stays in the page language. -->
    <button type="button" class="lang" onclick={() => app.set({ lang: app.s.lang === 'fr' ? 'en' : 'fr' })} data-testid="lang-switch" aria-describedby="lang-desc">
      <span lang={app.s.lang === 'fr' ? 'en' : 'fr'}>{t('lang.switch')}</span>
    </button>
    <span id="lang-desc" class="sr-only">{t('lang.describe')}</span>
  </div>
  <nav aria-label={t('nav.label')}>
    <ul>
      {#each ROUTES as r (r)}
        <li>
          <a href={app.href({ route: r, selected: null })} aria-current={route === r ? 'page' : undefined} class:planned={PLANNED[r] !== undefined}>
            {t(`nav.${r}`)}{#if PLANNED[r]}<span class="badge">{PLANNED[r]}</span>{/if}
          </a>
        </li>
      {/each}
    </ul>
  </nav>
</header>

<p class="status-banner" role="note" data-testid="status-banner">
  {t('app.status')} <a href={app.href({ route: 'about', selected: null })}>{t('about.method')}</a>
</p>

<main id="main" tabindex="-1">
  {#if route === 'timeline'}
    <Timeline />
  {:else if LAZY[route]}
    <!-- Other spaces load on demand: the first visit only pays for the chronology (review 2026-12-01). -->
    {#await LAZY[route]!() then mod}
      <mod.default />
    {:catch}
      <p class="error" role="alert">{t('app.loadFailed')}</p>
    {/await}
  {:else}
    <Unavailable version={PLANNED[route] ?? 'V2'} space={route} />
  {/if}
</main>

<Sheet />

<footer class="site-footer">
  <p>{t('footer.version', { app: APP_VERSION, corpus: corpus.corpusVersion })} · <a href={app.href({ route: 'about', selected: null })}>{t('nav.about')}</a> · <a href="https://github.com/s-geffroy/chronosilicon" rel="noopener">GitHub</a> · <a href="data/corpus.json">{t('footer.data')}</a></p>
</footer>
