import { test, expect, type Page } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const corpus = JSON.parse(readFileSync('data/validated/corpus.json', 'utf8')) as {
  measurements: Array<{ id: string; quantityKind: string; valueSI: number; sourceIds: string[] }>;
  withheld: unknown[];
};
const firstDuration = corpus.measurements.find((m) => m.quantityKind === 'duration');
const corpusVersion = (JSON.parse(readFileSync('data/validated/corpus.json', 'utf8')) as { corpusVersion: string }).corpusVersion;

async function noConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

test('loads under the Pages base path with all assets, no server dependency', async ({ page }) => {
  const failed: string[] = [];
  const foreign: string[] = [];
  const origin = new URL(test.info().project.use.baseURL!).origin;
  page.on('request', (r) => { if (!r.url().startsWith('data:') && new URL(r.url()).origin !== origin) foreign.push(r.url()); });
  page.on('requestfailed', (r) => failed.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  const errors = await noConsoleErrors(page);
  await page.goto('./');
  await expect(page.getByTestId('timeline')).toBeVisible();
  expect(failed).toEqual([]);
  expect(foreign).toEqual([]); // no third-party or server dependency at runtime
  expect(errors).toEqual([]);
  const v = await page.request.get('version.json');
  expect(v.ok()).toBe(true);
  expect(await v.json()).toHaveProperty('commit');
});

test('direct access to a deep link and reload keep the state', async ({ page }) => {
  await page.goto('./#/converter?lang=en&f=2000000000');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Physical ↔ subjective time converter');
  await expect(page.getByTestId('frequency')).toHaveValue('2');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Physical ↔ subjective time converter');
  await expect(page.getByTestId('frequency')).toHaveValue('2');
});

test('converter: 1 km of light in vacuum ≈ 3 h 42 min at 4 GHz (CS-03 oracle through the UI)', async ({ page }) => {
  await page.goto('./#/converter?lang=en');
  await page.getByTestId('conv-unit').selectOption('µs');
  await page.getByTestId('conv-value').fill('3.33564095');
  await expect(page.getByTestId('conv-subjective')).toHaveText('3 hours 42 minutes');
  await page.getByTestId('conv-unit').selectOption('s');
  await page.getByTestId('conv-value').fill('1');
  await expect(page.getByTestId('conv-subjective')).toHaveText('126 years 275 days');
  await page.getByTestId('conv-value').fill('-1');
  await expect(page.getByText('Enter a positive, finite duration.')).toBeVisible();
});

test('converter reverse direction and frequency change', async ({ page }) => {
  await page.goto('./#/converter?lang=en');
  await page.getByTestId('dir-physical').check();
  await page.getByTestId('conv-unit').selectOption('s');
  await page.getByTestId('conv-value').fill('4');
  await expect(page.getByTestId('conv-result')).toContainText('1 ns');
  await page.getByTestId('frequency').fill('1');
  await expect(page.getByTestId('conv-result')).toContainText('4 ns');
  await page.getByTestId('frequency').fill('-3');
  await expect(page.getByRole('alert')).toBeVisible();
});

test('frequency field keeps what the user types (no silent overwrite)', async ({ page }) => {
  await page.goto('./#/converter?lang=en');
  const f = page.getByTestId('frequency');
  await f.fill('');
  await f.pressSequentially('0.5');
  await expect(f).toHaveValue('0.5');
  await expect(page).toHaveURL(/f=500000000/);
  await f.fill('0');
  await expect(f).toHaveValue('0');
  await expect(page.getByRole('alert')).toBeVisible();
});

test('FR/EN switch changes texts, not values', async ({ page }) => {
  await page.goto('./#/timeline?lang=fr');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chronologie logarithmique des durées');
  const countFr = await page.getByTestId('count').textContent();
  await page.getByTestId('lang-switch').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Logarithmic timeline of durations');
  const countEn = await page.getByTestId('count').textContent();
  expect(countFr?.match(/\d+/g)).toEqual(countEn?.match(/\d+/g));
});

test('every navigation space is built (no placeholder left)', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  await expect(page.locator('nav .badge')).toHaveCount(0);
  for (const r of ['architecture', 'observers', 'simulation', 'immersion', 'comparison', 'laboratory']) {
    await page.goto(`./#/${r}?lang=en`);
    await expect(page.getByTestId('unavailable')).toHaveCount(0);
    await expect(page.getByTestId(r)).toBeVisible();
  }
});

test('timeline: sheet with source opens, keyboard operable, closes with Escape', async ({ page }) => {
  test.skip(!firstDuration, 'corpus has no duration');
  await page.goto('./#/timeline?lang=en&level=scientific');
  const row = page.locator(`button[data-id="${firstDuration!.id}"]`);
  await row.focus();
  await page.keyboard.press('Enter');
  const sheet = page.getByTestId('sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet.getByTestId('sheet-source').first()).toContainText('Accessed on');
  await expect(sheet.getByRole('link', { name: 'Open source' }).first()).toHaveAttribute('href', /^https?:\/\//);
  await expect(page).toHaveURL(new RegExp(`sel=${firstDuration!.id}`));
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(page).not.toHaveURL(/sel=/);
});

test('domain filter and table alternative', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  const total = corpus.measurements.length;
  await expect(page.getByTestId('count')).toContainText(`${total} values shown out of ${total}`);
  await page.locator('details.filters > summary').click();
  // exact names: R1 v2.1 added buttons whose labels contain "all"/"none" (e.g. "football").
  await page.getByRole('button', { name: 'None', exact: true }).click();
  await expect(page.getByTestId('count')).toContainText(`0 values shown out of ${total}`);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await page.getByTestId('view-table').check();
  await expect(page.getByTestId('duration-table')).toBeVisible();
});

test('exports JSON and CSV with versions, units and sources', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-json').click()]);
  const json = JSON.parse(readFileSync((await dl.path())!, 'utf8'));
  expect(json.corpusVersion).toBeTruthy();
  expect(json.appVersion).toBeTruthy();
  expect(json.units.duration).toBe('s');
  expect(json.measurements.length).toBe(corpus.measurements.length);
  if (json.measurements.length) expect(json.sources.length).toBeGreaterThan(0);
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-csv').click()]);
  const csv = readFileSync((await dl2.path())!, 'utf8');
  expect(csv.charCodeAt(0)).toBe(0xfeff); // BOM for spreadsheets (review 2026-12-01)
  expect(csv.split('\r\n')[0]).toContain('valueSI,siUnit');
  expect(csv.split('\r\n')[0]).toContain('uncertaintyType,uncertaintyValue');
  expect(csv.split('\r\n')[0]).toContain('uncertaintyStatement,quantiles,quantilesSI,statisticsN,statisticsNNote,statisticsMethod');
  // one encoding for an unknown n: an empty cell, explained by statisticsNNote (final review, 9)
  expect(csv).not.toMatch(/,unknown,/);
  expect(csv.split('\r\n')[0]).toMatch(/,corpusVersion,appVersion,schemaVersion,commit,excerptStatus$/); // AUD-016, AUD-017
  expect(csv.trim().split('\r\n').length).toBe(corpus.measurements.length + 1);
});

test('share link reproduces the state', async ({ page, context }) => {
  await page.goto('./#/timeline?lang=en&f=3000000000&axis=physical');
  const url = await page.getByTestId('share-url').inputValue();
  expect(url).toContain('f=3000000000');
  const p2 = await context.newPage();
  await p2.goto(url);
  await expect(p2.getByTestId('frequency')).toHaveValue('3');
});

// One test per view, each in a fresh page (review 2026-12-01): long same-page sequences of axe scans
// timed out under load and crashed Firefox in the container (seen on the original build too).
const A11Y_VIEWS = ['timeline', 'converter', 'about', 'simulation', 'architecture', 'comparison', 'observers', 'immersion', 'laboratory'] as const;
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
async function ready(page: Page) {
  await expect(page.locator('main h1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}
for (const r of A11Y_VIEWS) {
  test(`accessibility: no axe violations (WCAG 2.1 AA) on ${r}`, async ({ page }) => {
    await page.goto(`./#/${r}?lang=fr`);
    await ready(page);
    const res = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(res.violations.map((v) => `${r}: ${v.id} (${v.nodes.length})`)).toEqual([]);
  });
}
test('accessibility: no axe violations (WCAG 2.1 AA) on an open sheet', async ({ page }) => {
  expect(firstDuration).toBeDefined();
  await page.goto(`./#/timeline?lang=en&level=scientific&sel=${firstDuration!.id}`);
  await expect(page.getByTestId('sheet')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const res = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(res.violations.map((v) => `sheet: ${v.id} (${v.nodes.length})`)).toEqual([]);
});

test('internal navigation links all resolve', async ({ page }) => {
  await page.goto('./#/timeline?lang=fr');
  const hrefs = await page.locator('nav a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute('href')));
  expect(hrefs.length).toBe(9);
  for (const h of hrefs) {
    await page.goto(`./${h}`);
    await expect(page.locator('main h1')).toBeVisible();
  }
});

test('V2 architecture: cycle latencies read in the core own frame (no frequency assumed)', async ({ page }) => {
  await page.goto('./#/architecture?lang=en');
  const zen4 = page.getByTestId('hier-hier-zen4');
  await expect(zen4).toContainText('50 cycles');
  await expect(zen4).toContainText('50 seconds');
  await expect(zen4).toContainText('three different statistics');
});

test('V2 comparison: ordered by year, comparability and frequency warning shown', async ({ page }) => {
  await page.goto('./#/comparison?lang=en&g=cmp-cpu-clock');
  await expect(page.getByTestId('cmp-note')).toContainText('A frequency is not a performance');
  await expect(page.getByTestId('cmp-note')).toContainText('different definitions or protocols');
  const years = await page.getByTestId('cmp-table').locator('tbody tr td:first-child').allTextContents();
  expect(years).toEqual([...years].sort());
  expect(years[0]).toBe('1974');
  await page.getByTestId('cmp-select').selectOption('cmp-azure-rtt');
  await expect(page).toHaveURL(/g=cmp-azure-rtt/);
  // AUD-010 (REMEDIATION-01): the group was reclassified 'same-source' — the page gives no single probe protocol.
  // The former expectation ('same source and same method') asserted the unfounded claim.
  await expect(page.getByTestId('cmp-note')).toContainText('same source document');
  await expect(page.getByTestId('cmp-note')).toContainText('not \'same protocol\'');
});

test('V2 observers: same physical duration, several frames (CS-07)', async ({ page }) => {
  await page.goto('./#/observers?lang=en&m=earth-moon-light-time-one-way-m1');
  await expect(page.getByTestId('obs-obs-pedagogical-4ghz')).toHaveText('162 years 192 days');
  // 1.28222 s / 0.213 s = 6.02 reaction times
  await expect(page.getByTestId('obs-obs-human-reaction')).toHaveText('≈ 6 subjective seconds');
  await page.getByTestId('obs-select').selectOption('tcp-min-rto-m1');
  await expect(page).toHaveURL(/m=tcp-min-rto-m1/);
  await expect(page.getByTestId('obs-obs-pedagogical-4ghz')).toHaveText('126 years 275 days');
  // A frequency id in the URL must never be observed as a duration (review M7).
  await page.goto('./#/observers?lang=en&m=intel-8086-initial-clock-m1');
  await expect(page.getByTestId('obs-select')).toHaveValue('earth-moon-light-time-one-way-m1');
});

test('V2 comparison: cycle groups are not converted; common observer is named for durations', async ({ page }) => {
  await page.goto('./#/comparison?lang=en&g=cmp-l1d-cycles');
  await expect(page.getByTestId('cmp-table')).not.toContainText('Subjective time');
  await page.getByTestId('cmp-select').selectOption('cmp-dram-latency');
  await expect(page.getByTestId('cmp-table')).toContainText('Subjective time, common observer at 4 GHz');
  await expect(page.getByTestId('cmp-note')).toContainText('These values are not a series');
});

test('V3 simulation: dependent vs independent reads, capacity, critical path, export', async ({ page }) => {
  await page.goto('./#/simulation?lang=en&sc=sc-dram-dependent-reads');
  await expect(page.getByTestId('sim-excluded')).toContainText('Not modelled');
  await expect(page.getByTestId('sim-makespan')).toHaveText('640 ns');
  await expect(page.getByTestId('sim-critical')).toHaveText('1 → 2 → 3 → 4 → 5 → 6 → 7 → 8');
  await page.getByTestId('sim-select').selectOption('sc-dram-independent-reads');
  await expect(page.getByTestId('sim-makespan')).toHaveText('160 ns');
  await page.getByTestId('sim-capacity').fill('100');
  await page.getByTestId('sim-capacity').press('Enter');
  await expect(page.getByTestId('sim-capacity')).toHaveValue('4'); // rejected value is not displayed
  await page.getByTestId('sim-capacity').fill('1');
  await page.getByTestId('sim-capacity').press('Enter');
  await expect(page.getByTestId('sim-makespan')).toHaveText('640 ns');
  await expect(page).toHaveURL(/cap=1/);
  await expect(page.getByTestId('sim-overlap')).toHaveText('0%');
  await page.reload();
  await expect(page.getByTestId('sim-makespan')).toHaveText('640 ns');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('sim-export').click()]);
  const json = JSON.parse(readFileSync((await dl.path())!, 'utf8'));
  expect(json.result.scenarioId).toBe('sc-dram-independent-reads');
  expect(json.result.makespan).toBe('640000000'); // femtoseconds, decimal string
  expect(json.corpusVersion).toBe(corpusVersion);
  expect(json.capacity).toBe(1);
});

test('V4 immersion: journal derived from the simulated events, labelled as a metaphor', async ({ page }) => {
  await page.goto('./#/immersion?lang=en&sc=sc-mars-command');
  await expect(page.getByTestId('immersion')).toContainText('Metaphor');
  const items = page.getByTestId('journal').locator('li');
  await expect(items).toHaveCount(8); // 6 events + 2 elapsed-time lines
  await expect(items.nth(2)).toContainText('The model does not say what I do meanwhile');
  await page.getByTestId('imm-select').selectOption('sc-tcp-first-response');
  await expect(page).toHaveURL(/sc=sc-tcp-first-response/);
  await expect(items.first()).toContainText('step 1 (');
});

test('V5 laboratory: browser measurement labelled as such, raw samples exported; withheld data listed', async ({ page }) => {
  await page.goto('./#/laboratory?lang=en');
  await expect(page.getByTestId('laboratory')).toContainText('not native processor latency');
  await expect(page.getByTestId('lab-withheld').locator('tbody tr')).toHaveCount(corpus.withheld.length);
  await page.getByTestId('lab-run-timer').click();
  await expect(page.getByTestId('lab-n')).toHaveText(/^\d+$/);
  await expect(page.getByTestId('lab-result')).toContainText('Hyndman-Fan type 7');
  await expect(page.getByTestId('lab-result')).toContainText('of clock steps');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('lab-export').click()]);
  const json = JSON.parse(readFileSync((await dl.path())!, 'utf8'));
  expect(json.samples.length).toBe(json.summary.n);
  expect(json.samples.every((x: number) => Number.isFinite(x) && x > 0)).toBe(true);
  expect(json.summary.quantiles[0].value).toBeLessThanOrEqual(json.summary.quantiles[2].value);
  // call cost: only a median with its resolution, or "not resolved" — never quantiles of batch means
  await page.getByTestId('lab-run-now').click();
  await expect(page.getByTestId('lab-percall')).toHaveText(/±|Not resolved/, { timeout: 20_000 });
  await expect(page.getByTestId('lab-result')).not.toContainText('P99');
});

test('no horizontal page overflow on any view (responsive)', async ({ page }) => {
  for (const r of ['timeline', 'converter', 'architecture', 'observers', 'simulation', 'immersion', 'comparison', 'laboratory', 'about']) {
    await page.goto(`./#/${r}?lang=fr`);
    await expect(page.locator('main h1')).toBeVisible();
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(sw, r).toBeLessThanOrEqual(cw);
  }
});

test('sheet shows one-sided bounds as ≥ / ≤ (review lot 2, m1)', async ({ page }) => {
  await page.goto('./#/timeline?lang=en&level=scientific&sel=hbm3e-micron-stack-bandwidth-m1');
  await expect(page.getByTestId('sheet-interval')).toHaveText(/^≥ 1\.2\sTB\/s$/);
  await page.goto('./#/timeline?lang=en&level=scientific&sel=android-pro-audio-rtl-max-analog-m1');
  await expect(page.getByTestId('sheet-interval')).toHaveText(/^≤ 20\sms$/);
});

test('sheet shows structured uncertainty with its type and the source wording (ADR-0009)', async ({ page }) => {
  await page.goto('./#/timeline?lang=en&level=scientific&sel=human-voluntary-blink-closing-phase-m1');
  await expect(page.getByTestId('sheet-uncertainty')).toContainText(/± 2\sms \(standard error\)\s*· n = 25/);
  await expect(page.getByTestId('sheet-uncertainty')).toContainText('mean ± s.e.');
  await expect(page.getByTestId('sheet-uncertainty')).not.toContainText('source excerpt');
  await expect(page.getByTestId('sheet-protocol')).not.toContainText('curation text');
  await expect(page.getByTestId('sheet-protocol').locator('[lang="en"]')).toContainText('Kwon et al. 2013');
  await page.goto('./#/timeline?lang=fr&level=scientific&sel=willow-realtime-decoder-latency-d5-m1');
  await expect(page.getByTestId('sheet-uncertainty')).toContainText('non précisée par la source');
  // FR interface: English source excerpt and curation text are announced, never silently mixed (final review, 1 and 3)
  await expect(page.getByTestId('sheet-uncertainty')).toContainText('(extrait de la source, en anglais)');
  await expect(page.getByTestId('sheet-protocol')).toContainText('(notes de curation, en anglais pour l’essentiel)');
  await expect(page.getByTestId('sheet-statistics')).toHaveCount(0);
  await page.goto('./#/timeline?lang=en&level=scientific&sel=tcp-min-rto-m1');
  await expect(page.getByTestId('sheet-uncertainty')).toHaveText('Unknown (not published by the source).');
  await page.goto('./#/timeline?lang=en&level=scientific&sel=gps-zenith-one-way-light-time-m1');
  await expect(page.getByTestId('sheet-uncertainty')).toContainText('Not propagated');
  await page.goto('./#/timeline?lang=en&level=scientific&sel=cuda-null-kernel-launch-h100-m1');
  await expect(page.getByTestId('sheet-statistics')).toContainText(/P5 4\.26\sµs · P50 4\.578\sµs · P95 5\.396\sµs\s*· n = 150/);
  await page.goto('./#/timeline?lang=en&level=scientific&sel=mlperf-v50-h200x8-llama2-70b-server-ttft-mean-m1');
  await expect(page.getByTestId('sheet-statistics')).toContainText('n not published');
});

test('excerpts are withheld when redistribution is not established (AUD-012/017)', async ({ page }) => {
  await page.goto('./#/timeline?lang=en&level=scientific&sel=nr-urllc-user-plane-latency-target-m1');
  await expect(page.getByTestId('sheet-excerpt-withheld')).toContainText('Excerpt not reproduced');
  await expect(page.getByTestId('sheet')).not.toContainText('the target for user plane latency should be');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('sheet')).not.toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export-json').click()]);
  const json = JSON.parse(readFileSync((await dl.path())!, 'utf8'));
  const m = json.measurements.find((x: { id: string }) => x.id === 'nr-urllc-user-plane-latency-target-m1');
  expect(m.quote).toBeNull();
  expect(m.excerpt.status).toBe('withheld');
});

test('table view shows every dispersion with its type (review of uncertainty, M1)', async ({ page }) => {
  await page.goto('./#/timeline?lang=en&view=table');
  const cells = page.getByTestId('table-uncertainty');
  // Derived from the corpus (review 2026-12-01: a hard-coded count broke when a dispersion was added).
  const expected = corpus.measurements.filter((m) => m.quantityKind === 'duration' && (m as { uncertainty?: unknown }).uncertainty
    && m.valueSI >= 1e-18 && m.valueSI <= 1e18).length;
  await expect(cells).toHaveCount(expected);
  await expect(page.getByTestId('duration-table')).toContainText('± 2 ms (standard error)');
  await expect(page.getByTestId('duration-table')).toContainText('± 25 ms (unspecified ±)');
});

// PUBLICATION-01 (D18): the site states its experimental-prototype status on every view, FR and EN.
test('experimental prototype status is visible on every view, in French and English', async ({ page }) => {
  await page.goto('./#/timeline?lang=fr');
  const banner = page.getByTestId('status-banner');
  await expect(banner).toContainText('Prototype pédagogique');
  await expect(banner).toContainText('aucune n’est certifiée');
  await page.goto('./#/simulation?lang=en');
  await expect(banner).toContainText('Teaching prototype');
  await banner.getByRole('link').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About');
  await expect(page.getByTestId('prototype-status')).toContainText('without external human validation or certification');
  await expect(page.getByText('This precautionary rule is not legal advice.')).toBeVisible();
});

// R1 v2.1: universal chronology, twelve universes, cross-universe comparisons.
test('universal chronology: bands zoom, search and universes are shareable', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  const total = corpus.measurements.length;
  await expect(page.getByTestId('bands').getByRole('button')).toHaveCount(13);
  await page.getByTestId('band-nanosecond').click();
  await expect(page).toHaveURL(/z=-9_-6/);
  await expect(page.getByTestId('outside')).toBeVisible();
  for (const b of await page.locator('[data-testid="chart-rows"] button[data-band]').all()) {
    expect(['nanosecond', 'microsecond']).toContain(await b.getAttribute('data-band'));
  }
  await page.getByTestId('zoom-reset').click();
  await expect(page).not.toHaveURL(/z=/);
  await page.getByTestId('search').fill('heart');
  await expect(page.getByTestId('count')).not.toContainText(`${total} values shown`);
  await expect(page.locator('[data-testid="chart-rows"] button').first()).toContainText(/heart/i);
  await page.getByTestId('search').fill('');
  await page.getByTestId('universe-biology').click();
  await expect(page).toHaveURL(/[?&]u=biology(&|$)/);
  const shown = Number((await page.getByTestId('count').textContent())!.match(/\d+/)![0]);
  expect(shown).toBeGreaterThan(0);
  expect(shown).toBeLessThan(total);
});

test('cross-universe comparisons are computed from the corpus and open sheets', async ({ page }) => {
  await page.goto('./#/timeline?lang=fr');
  await expect(page.getByTestId('cross-cycle-heartbeat')).toContainText('≈ 3 milliards ×');
  await expect(page.getByTestId('cross-sleep-earth')).toHaveCount(0);
  await page.getByTestId('cross-more').click();
  await expect(page.getByTestId('cross-sleep-earth')).toBeVisible();
  await page.getByTestId('cross-ram-reflex').getByRole('button').first().click();
  await expect(page.getByTestId('sheet')).toBeVisible();
});

test('new subtitle and signature, FR and EN', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  await expect(page.locator('.tagline')).toHaveText('An Open Atlas of Time');
  await expect(page.locator('.signature')).toHaveText('Experience time through the eyes of a processor.');
  await page.goto('./#/timeline?lang=fr');
  await expect(page.locator('.tagline')).toHaveText('Un atlas ouvert des échelles du temps');
});

test('guided entry explains the 4 GHz convention with corpus examples, and follows the frequency', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  const intro = page.getByTestId('guided-intro');
  await expect(intro).toContainText('What if each cycle of a 4 GHz processor lasted one second?');
  await expect(intro).toContainText('250 ps');
  await expect(intro).toContainText('126 years');
  await page.goto('./#/timeline?lang=en&f=2000000000');
  await expect(intro).toContainText('500 ps');
});

// Design identity: three selectable styles, each with its hero built from corpus values.
test('style selector: signal (default), ribbon and strata, shareable and accessible', async ({ page }) => {
  await page.goto('./#/timeline?lang=en');
  await expect(page.locator('html')).toHaveAttribute('data-style', 'signal');
  await expect(page.getByTestId('scope')).toBeVisible();
  await page.getByTestId('style').selectOption('ribbon');
  await expect(page).toHaveURL(/st=ribbon/);
  await expect(page.locator('html')).toHaveAttribute('data-style', 'ribbon');
  await page.getByTestId('ribbon-range').fill('-9');
  await expect(page.getByTestId('ribbon-readout')).toContainText('1 ns');
  await page.getByTestId('style').selectOption('strata');
  await expect(page.getByTestId('strata').getByRole('button')).toHaveCount(13);
  await page.getByTestId('stratum-nanosecond').click();
  await expect(page).toHaveURL(/z=-9_-6/);
});

for (const st of ['signal', 'ribbon', 'strata'] as const) {
  test(`style ${st}: the chronology keeps WCAG 2.1 AA`, async ({ page }) => {
    await page.goto(`./#/timeline?lang=en&st=${st}`);
    await expect(page.getByTestId('hero')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const r = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(r.violations.map((v) => `${st}: ${v.id} ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
  });
}

for (const st of ['signal', 'ribbon', 'strata'] as const) {
  for (const r of ['converter', 'simulation', 'immersion', 'comparison'] as const) {
    test(`style ${st}: ${r} keeps WCAG 2.1 AA`, async ({ page }) => {
      // Styles change colours and fonts only; mobile layout is covered by the responsive and a11y tests.
      test.skip(test.info().project.name.startsWith('mobile'), 'desktop projects only');
      await page.goto(`./#/${r}?lang=fr&st=${st}`);
      await expect(page.getByTestId(r)).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-style', st);
      await page.evaluate(() => document.fonts.ready);
      const res = await new AxeBuilder({ page }).withTags(WCAG).analyze();
      expect(res.violations.map((v) => `${st}/${r}: ${v.id} ${v.nodes.map((n) => n.target.join(' ')).slice(0, 2).join(' | ')}`)).toEqual([]);
    });
  }
}
