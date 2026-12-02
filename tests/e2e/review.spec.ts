/**
 * Regression tests for the 2026-12-01 review (docs/revue-2026-12-01.md): smoke per space,
 * reading levels and flags, filtered export, universes, navigation and history behaviour.
 */
import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

interface M { id: string; quantityKind: string; valueSI: number; provenanceType: string; phenomenonId: string }
const corpus = JSON.parse(readFileSync('data/validated/corpus.json', 'utf8')) as {
  measurements: M[];
  phenomena: Array<{ id: string; label: { fr: string; en: string }; universes?: string[] }>;
};
const durationOf = (p: string) => corpus.measurements.find((m) => m.provenanceType === p && m.quantityKind === 'duration' && m.valueSI > 0);

const ROUTES = ['timeline', 'converter', 'architecture', 'observers', 'simulation', 'immersion', 'comparison', 'laboratory', 'about'] as const;

for (const lang of ['fr', 'en'] as const) {
  test(`every space renders without console error (${lang})`, async ({ page }) => {
    for (const r of ROUTES) {
      await page.goto(`./#/${r}?lang=${lang}`);
      await expect(page.locator('main h1'), r).toBeVisible();
    }
  });
}

test('the chronology shows the twelve universes (All + 12 buttons)', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  await expect(page.getByTestId('universes').getByRole('button')).toHaveCount(13);
});

test('reading levels: explore shows the analogy, technical the SI value, scientific the protocol', async ({ page }) => {
  const ill = durationOf('illustrative')!;
  expect(ill).toBeDefined();
  await page.goto(`./#/timeline?lang=en&sel=${ill.id}`);
  await expect(page.getByTestId('sheet-flag')).toBeVisible();
  await expect(page.getByTestId('sheet-analogy')).toBeVisible();
  await expect(page.getByTestId('sheet-si')).toHaveCount(0);
  await page.goto(`./#/timeline?lang=en&level=technical&sel=${ill.id}`);
  await expect(page.getByTestId('sheet-si')).toContainText('×');
  await expect(page.getByTestId('sheet-protocol')).toHaveCount(0);
  await page.goto(`./#/timeline?lang=en&level=scientific&sel=${ill.id}`);
  await expect(page.getByTestId('sheet-protocol')).toBeVisible();
  await expect(page.getByTestId('sheet-uncertainty')).toBeVisible();
  const conv = durationOf('conventional')!;
  expect(conv).toBeDefined();
  await page.goto(`./#/timeline?lang=fr&sel=${conv.id}`);
  await expect(page.getByTestId('sheet-flag')).toContainText('conventionnelle');
});

test('a filtered export contains exactly the values shown', async ({ page }) => {
  await page.goto('./#/timeline?lang=en&u=biology&q=e');
  const count = await page.getByTestId('count').textContent();
  const shown = Number(count!.match(/\d+/)![0]);
  expect(shown).toBeGreaterThan(0);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-json').click()]);
  const json = JSON.parse(readFileSync((await dl.path())!, 'utf8')) as { measurements: unknown[] };
  expect(json.measurements).toHaveLength(shown);
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-csv').click()]);
  const csv = readFileSync((await dl2.path())!, 'utf8');
  expect(csv.trim().split('\r\n')).toHaveLength(shown + 1);
});

test('closing a sheet does not leave it in the history (Back and Forward do not reopen it)', async ({ page }) => {
  await page.goto('./#/converter?lang=en');
  await page.getByRole('navigation').getByRole('link', { name: 'Timeline' }).click();
  await page.getByTestId('chart-rows').getByRole('button').first().click();
  await expect(page.getByTestId('sheet')).toBeVisible();
  await page.getByTestId('sheet').locator('button.close').click();
  await expect(page.getByTestId('sheet')).toBeHidden();
  await expect(page).not.toHaveURL(/sel=/);
  await page.goBack();
  await expect(page.getByTestId('converter')).toBeVisible();
  await page.goForward();
  await expect(page.getByTestId('timeline')).toBeVisible();
  await expect(page.getByTestId('sheet')).toBeHidden();
});

test('a shared zoom outside the window still shows a non-empty chronology', async ({ page }) => {
  await page.goto('./#/timeline?lang=en&z=50_60');
  await expect(page.getByTestId('zoom-status')).toContainText('Window from');
  await expect(page.getByTestId('chart-rows').locator('li').first()).toBeVisible();
});

test('the empty state offers to clear the search and filters', async ({ page }) => {
  await page.goto('./#/timeline?lang=en&q=zzzzzzzz');
  await expect(page.getByTestId('empty')).toBeVisible();
  await page.getByTestId('empty').getByTestId('clear-filters').click();
  await expect(page.getByTestId('count')).toContainText(String(corpus.measurements.length));
});

test('changing space moves focus to the new heading', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  await expect(page.locator('main h1')).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Converter' }).click();
  await expect(page.locator('main h1')).toBeFocused();
});

test('a zoom from the strata hero brings the chronology into view', async ({ page }) => {
  await page.goto('./#/timeline?lang=en&st=strata');
  await page.getByTestId('stratum-nanosecond').click();
  await expect(page.getByTestId('zoom-status')).toBeFocused();
  await expect(page.getByTestId('zoom-status')).toBeInViewport();
});

test('the list of rows can be skipped from the keyboard', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  await page.getByTestId('skip-list').focus();
  await expect(page.getByTestId('skip-list')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#after-list')).toBeFocused();
});

test.describe('unknown addresses', () => {
  test('the 404 page (served by GitHub Pages for unknown paths) links back; an unknown hash route shows the chronology', async ({ page }) => {
    await page.goto('./404.html');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Page not found');
    await page.getByRole('link', { name: 'CHRONOSILICON' }).click();
    await expect(page.getByTestId('timeline')).toBeVisible();
    await page.goto('./#/bogus?lang=en');
    await expect(page.getByTestId('timeline')).toBeVisible();
  });
});

test('open data files are served next to the site', async ({ request }) => {
  const json = await request.get('./data/corpus.json');
  expect(json.status()).toBe(200);
  expect(((await json.json()) as { measurements: unknown[] }).measurements).toHaveLength(corpus.measurements.length);
  const csv = await request.get('./data/corpus.csv');
  expect(csv.status()).toBe(200);
  const og = await request.get('./og-image.png');
  expect(og.status()).toBe(200);
});

test('static pages: one per space and language, indexable, with the values and a link to the atlas', async ({ page, request }) => {
  await page.goto('./fr/timeline/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chronologie logarithmique des durées');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/fr\/timeline\/$/);
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', /\/en\/timeline\/$/);
  const n = corpus.measurements.filter((m) => m.quantityKind === 'duration' && m.valueSI > 0).length;
  await expect(page.locator('ol.values > li')).toHaveCount(n);
  const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(res.violations.map((v) => `${v.id} (${v.nodes.length})`)).toEqual([]);
  await page.getByRole('link', { name: 'Ouvrir la vue interactive' }).click();
  await expect(page.getByTestId('timeline')).toBeVisible();
  await page.goto('./en/simulation/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Discrete-event');
  const sitemap = await (await request.get('./sitemap.xml')).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(19);
});

test('a sheet shows the phenomenon description in the page language (editorial descriptions, 2026-12-02)', async ({ page }) => {
  const d = (JSON.parse(readFileSync('data/editorial/descriptions.json', 'utf8')) as { descriptions: Record<string, { fr: string; en: string }> })
    .descriptions['physio-heartbeat-interval']!;
  await page.goto('./#/timeline?lang=fr&sel=physio-heartbeat-interval-m1');
  await expect(page.getByTestId('sheet-description')).toHaveText(d.fr);
  await page.goto('./#/timeline?lang=en&sel=physio-heartbeat-interval-m1');
  await expect(page.getByTestId('sheet-description')).toHaveText(d.en);
  await page.goto('./en/timeline/');
  await expect(page.locator('ol.values')).toContainText(d.en);
});
