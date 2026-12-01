/**
 * Shared e2e fixtures (review 2026-12-01). `consoleGuard` runs for every test: any console error or
 * uncaught page error in the main page fails the test, on every space and in every browser.
 * A test that expects a given error lists it with test.use({ allowedConsole: [/…/] }).
 */
import { test as base, expect, type Page } from '@playwright/test';

export const test = base.extend<{ allowedConsole: RegExp[]; consoleGuard: undefined }>({
  allowedConsole: [[], { option: true }],
  consoleGuard: [async ({ page, allowedConsole }, use) => {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await use(undefined);
    expect(errors.filter((e) => !allowedConsole.some((re) => re.test(e))), 'console or page errors').toEqual([]);
  }, { auto: true }],
});
export { expect, type Page };
