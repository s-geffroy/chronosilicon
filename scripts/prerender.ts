/**
 * prerender — static, indexable pages next to the interactive atlas (review 2026-12-01, SEO D;
 * ADR-0014). The app routes by hash (#/timeline…), so search engines and link previews only ever
 * saw one empty page. After `vite build`, this writes into apps/web/dist:
 *   - <lang>/<space>/index.html for the 9 spaces in French and English: title, description,
 *     canonical, hreflang alternates, Open Graph, the space's own text, and for the chronology
 *     the full list of published values with their source (real content, no JavaScript needed);
 *   - sitemap.xml listing every page.
 * Each page links to the interactive view (../../#/<space>?lang=…). Nothing is invented: every
 * line comes from the i18n messages or from data/validated/corpus.json.
 * Usage: npm run prerender  (run by npm run build)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/corpus';
import { translate, type Lang, type MessageKey } from '../apps/web/src/lib/i18n';
import { corpus, phenomenonOf, sourceById } from '../apps/web/src/lib/corpus';
import { formatPhysicalDuration, formatValue, digitsFor } from '../apps/web/src/lib/format';
import { ROUTES, type Route } from '../apps/web/src/lib/url-state';
import { universesOfPhenomenon } from '../apps/web/src/lib/filter';

/** Public address of the site (GitHub Pages project site). */
export const SITE = 'https://s-geffroy.github.io/chronosilicon/';
const DIST = join(ROOT, 'apps/web/dist');
const LANGS: readonly Lang[] = ['fr', 'en'];

const HEADING: Record<Route, MessageKey> = {
  timeline: 'timeline.heading', converter: 'converter.heading', architecture: 'arch.heading', observers: 'obs.heading',
  simulation: 'sim.heading', immersion: 'imm.heading', comparison: 'cmp.heading', laboratory: 'lab.heading', about: 'about.heading',
};
const INTRO: Partial<Record<Route, MessageKey>> = {
  timeline: 'timeline.intro', converter: 'converter.intro', architecture: 'arch.intro', observers: 'obs.intro',
  simulation: 'sim.intro', comparison: 'cmp.intro', laboratory: 'lab.intro', about: 'about.body',
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (lang: Lang, key: MessageKey, params: Record<string, string | number> = {}) => translate(lang, key, params);
const pageUrl = (lang: Lang, r: Route) => `${SITE}${lang}/${r}/`;
/** Plain-text description: the space's introduction, cut on a word under 160 characters. */
function description(lang: Lang, r: Route): string {
  const key = INTRO[r];
  const text = key ? t(lang, key, { f: '4 GHz', app: '', corpus: '', n: corpus.measurements.length }) : t(lang, 'app.tagline');
  if (text.length <= 160) return text;
  return text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
}

function valuesList(lang: Lang): string {
  const rows = corpus.measurements
    .filter((m) => m.quantityKind === 'duration' && m.valueSI > 0)
    .sort((a, b) => a.valueSI - b.valueSI)
    .map((m) => {
      const p = phenomenonOf(m);
      const src = m.sourceIds.map((id) => sourceById.get(id)).filter((s) => s !== undefined)
        .map((s) => `<a href="${esc(s.url)}" rel="noopener" lang="${s.language ?? 'en'}">${esc(s.title)}</a>`).join(' ; ');
      const unis = universesOfPhenomenon(p).map((u) => t(lang, `universe.${u}` as MessageKey)).join(', ');
      return `<li><strong>${esc(p.label[lang])}</strong> : ${esc(formatPhysicalDuration(m.valueSI, lang))} `
        + `<span class="m">(${esc(formatValue(m.value, m.unit, lang, digitsFor(m)))} · ${esc(unis)} · ${esc(t(lang, `prov.${m.provenanceType}` as MessageKey))})</span>`
        + (p.description ? `<br><span class="d">${esc(p.description[lang])}</span>` : '')
        + `<br><span class="s">${t(lang, 'sheet.source')} : ${src}</span></li>`;
    });
  return `<h2>${esc(t(lang, 'timeline.explore'))}</h2><ol class="values">${rows.join('\n')}</ol>`;
}

function page(lang: Lang, r: Route): string {
  const other: Lang = lang === 'fr' ? 'en' : 'fr';
  const title = `${t(lang, HEADING[r])} — CHRONOSILICON`;
  const desc = description(lang, r);
  const nav = ROUTES.map((x) => `<li><a href="../${x}/"${x === r ? ' aria-current="page"' : ''}>${esc(t(lang, `nav.${x}` as MessageKey))}</a></li>`).join('');
  const intro = INTRO[r] ? `<p>${esc(t(lang, INTRO[r]!, { f: '4 GHz', app: '', corpus: '', n: corpus.measurements.length }))}</p>` : '';
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${pageUrl(lang, r)}">
<link rel="alternate" hreflang="${lang}" href="${pageUrl(lang, r)}">
<link rel="alternate" hreflang="${other}" href="${pageUrl(other, r)}">
<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CHRONOSILICON">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${pageUrl(lang, r)}">
<meta property="og:image" content="${SITE}og-image.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<style>
body{margin:0;font:1rem/1.55 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1b1d22;background:#fbfaf7}
main,header,footer{max-width:60rem;margin:0 auto;padding:0 1rem}
header{padding-top:1rem}nav ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:.25rem 1rem}
a{color:#1f4fb8}.cta{display:inline-block;margin:.5rem 0 1rem;padding:.5rem 1rem;background:#1f4fb8;color:#fff;border-radius:.3rem;text-decoration:none}
.values{padding-left:1.5rem}.values li{margin:.35rem 0}.m,.s{color:#555b66;font-size:.9rem}footer{color:#555b66;font-size:.85rem;padding-block:2rem}
</style>
</head>
<body>
<header>
<p><a href="../../">CHRONOSILICON</a> — ${esc(t(lang, 'app.tagline'))} · <a href="../../${other}/${r}/" lang="${other}" hreflang="${other}">${esc(t(lang, 'lang.switch'))}</a></p>
<nav aria-label="${esc(t(lang, 'nav.label'))}"><ul>${nav}</ul></nav>
</header>
<main>
<h1>${esc(t(lang, HEADING[r]))}</h1>
${intro}
<p><a class="cta" href="../../#/${r}?lang=${lang}">${esc(t(lang, 'prerender.open'))}</a></p>
${r === 'timeline' ? valuesList(lang) : ''}
</main>
<footer><p>${esc(t(lang, 'app.status'))} ${esc(t(lang, 'prerender.data'))} <a href="../../data/corpus.json">JSON</a> · <a href="../../data/corpus.csv">CSV</a> · <a href="https://github.com/s-geffroy/chronosilicon">GitHub</a></p></footer>
</body>
</html>
`;
}

const urls: string[] = [SITE];
for (const lang of LANGS) {
  for (const r of ROUTES) {
    const dir = join(DIST, lang, r);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), page(lang, r));
    urls.push(pageUrl(lang, r));
  }
}
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`prerender OK ${urls.length - 1} pages + sitemap.xml`);
