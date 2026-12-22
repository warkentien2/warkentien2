import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { secureModernHtml } from '../../scripts/harden-modern-html.mjs';

const origin = 'https://warkentien2.com';
const endpoint = 'https://portfolio-test.goatcounter.com/count';
const enabled = { endpoint, aggregateOnlyConfirmed: true };
type Count = { url: string; headers: Record<string, string> };

// Exercise the actual compiled application on a mocked production origin. Only
// static configuration and the collector are replaced; no real analytics leave CI.
async function fixture(page: Page, baseURL: string, options: { config?: unknown; blocked?: boolean } = {}) {
  const counts: Count[] = [];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === new URL(endpoint).origin) {
      counts.push({ url: request.url(), headers: await request.allHeaders() });
      if (options.blocked) return route.abort('blockedbyclient');
      return route.fulfill({ status: 200, contentType: 'image/gif', body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64') });
    }
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/analytics.json') return route.fulfill({ json: options.config ?? enabled });
    const response = await page.request.get(`${baseURL}${url.pathname}${url.search}`);
    const type = response.headers()['content-type'] ?? '';
    if (type.includes('text/html')) {
      let body = await response.text();
      if (body.includes('data-portfolio-security="csp"')) body = secureModernHtml(body, { analyticsOrigin: new URL(endpoint).origin });
      return route.fulfill({ response, body });
    }
    return route.fulfill({ response });
  });
  return counts;
}
function labels(counts: Count[]) { return counts.map(count => new URL(count.url).searchParams.get('p')); }
async function openPrivacy(page: Page) {
  const summary = page.locator('.site-footer summary');
  await summary.click();
  return summary.locator('..');
}

test('disabled configuration sends no analytics and the footer explains its status', { tag: '@analytics' }, async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => { if (request.url().includes('goatcounter.com')) requests.push(request.url()); });
  await page.route('**/analytics.json', route => route.fulfill({ json: { endpoint: '', aggregateOnlyConfirmed: false } }));
  await page.goto('/');
  const privacy = await openPrivacy(page);
  await expect(privacy.getByRole('status')).toHaveText('Analytics are currently off on this site.');
  await expect(privacy.getByRole('button')).toHaveCount(0);
  expect(requests).toEqual([]);
  expect((await new AxeBuilder({ page }).include('.site-footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

test('configured analytics counts fixed card/link labels and a scrolled-to footer only once', { tag: '@analytics' }, async ({ page, baseURL }, testInfo) => {
  const counts = await fixture(page, baseURL!);
  await page.goto(`${origin}/?email=private@example.test#private-fragment`);
  await expect.poll(() => labels(counts)).toContain('/');
  expect(labels(counts)).not.toContain('page-bottom');
  const card = page.locator('[data-tile="architecture"] .tile-link');
  await card.click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await page.keyboard.press('Escape');
  await card.click();
  await page.keyboard.press('Escape');
  await expect.poll(() => labels(counts).filter(label => label === 'card-architecture').length).toBe(1);
  await page.locator('[data-analytics-event="resume-options"]').first().click();
  await expect(page.locator('[popover]:popover-open')).toBeVisible();
  await expect.poll(() => labels(counts)).toContain('resume-options');
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => labels(counts)).toContain('page-bottom');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(100);
  expect(labels(counts).filter(label => label === 'page-bottom')).toHaveLength(1);
  for (const count of counts) {
    const url = new URL(count.url);
    expect([...url.searchParams.keys()].every(key => ['p', 'e'].includes(key))).toBe(true);
    expect(count.headers.referer).toBeUndefined();
    expect(count.headers.cookie).toBeUndefined();
    expect(count.url).not.toMatch(/private|email|fragment|screen|session|visitor|uuid/i);
  }
  expect(await page.context().cookies()).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') await testInfo.attach('Aggregate requests, fixed labels only', { body: Buffer.from(JSON.stringify(counts, null, 2)), contentType: 'application/json' });
});

test('internal navigation counts before a synchronous history change and unmarked values are ignored', { tag: '@analytics' }, async ({ page, baseURL }) => {
  const counts = await fixture(page, baseURL!);
  await page.goto(origin);
  await expect.poll(() => labels(counts)).toContain('/');
  await page.evaluate(() => {
    const link = document.querySelector<HTMLAnchorElement>('a[data-analytics-event="link-career"]')!;
    link.addEventListener('click', () => history.pushState({}, '', '/en/about/'), { once: true });
    const unknown = document.createElement('button');
    unknown.dataset.analyticsEvent = 'private@example.test';
    document.body.append(unknown);
    unknown.click();
    unknown.remove();
  });
  await page.locator('a[data-analytics-event="link-career"]').first().click();
  await expect(page).toHaveURL(`${origin}/en/about/`);
  await expect.poll(() => labels(counts)).toContain('link-career');
  expect(labels(counts)).not.toContain('private@example.test');
});

test('blocked analytics does not stop cards, résumé choices or navigation', { tag: ['@analytics', '@privacy-evidence'] }, async ({ page, baseURL }) => {
  const counts = await fixture(page, baseURL!, { blocked: true });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin);
  await page.locator('[data-tile="data"] .tile-link').click();
  await expect(page.locator('article.case-study')).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.locator('[data-analytics-event="resume-options"]').first().click();
  const contact = page.locator('[popover]:popover-open');
  await expect(contact.getByRole('link', { name: /email/i })).toHaveAttribute('href', /^mailto:/);
  await expect(contact.getByRole('link', { name: /LinkedIn/i })).toHaveAttribute('href', 'https://www.linkedin.com/in/warkentien2/');
  await page.keyboard.press('Escape');
  await page.locator('a[data-analytics-event="link-career"]').first().click();
  await expect(page).toHaveURL(`${origin}/en/about/`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect.poll(() => labels(counts)).toContain('/en/about/');
  expect(errors).toEqual([]);
  const length = counts.length;
  await page.waitForTimeout(250);
  expect(counts.length).toBe(length); // no failure retry loop
});

for (const mode of ['dnt', 'gpc', 'stored-opt-out', 'storage-unavailable'] as const) {
  test(`privacy preference ${mode} suppresses every collector request`, { tag: '@analytics' }, async ({ page, baseURL }) => {
    const counts = await fixture(page, baseURL!);
    await page.addInitScript(value => {
      if (value === 'dnt') Object.defineProperty(navigator, 'doNotTrack', { get: () => '1', configurable: true });
      if (value === 'gpc') Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true, configurable: true });
      if (value === 'stored-opt-out') localStorage.setItem('portfolio-analytics-disabled', '1');
      if (value === 'storage-unavailable') Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('Storage unavailable'); }, configurable: true });
    }, mode);
    await page.goto(origin);
    await page.locator('[data-tile="systems"] .tile-link').click();
  await expect(page.locator('article.case-study')).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
    const privacy = await openPrivacy(page);
    await expect(privacy.getByRole('status')).toContainText(/excluded|privacy signal/);
    await page.waitForTimeout(100);
    expect(counts).toEqual([]);
  });
}

test('footer opt-out stops future counts and survives a reload in both languages', { tag: ['@analytics', '@privacy-evidence'] }, async ({ page, baseURL }, testInfo) => {
  const counts = await fixture(page, baseURL!);
  await page.goto(origin);
  await expect.poll(() => labels(counts)).toContain('/');
  const privacy = await openPrivacy(page);
  await privacy.getByRole('button', { name: 'Exclude my visits' }).click();
  await expect(privacy.getByRole('status')).toContainText('Your visits are excluded');
  await page.waitForTimeout(50);
  const before = counts.length;
  await page.locator('[data-tile="systems"] .tile-link').click();
  await expect(page.locator('article.case-study')).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.reload();
  await openPrivacy(page);
  await expect(page.locator('.site-footer [role="status"]')).toContainText('Your visits are excluded');
  await page.goto(`${origin}/pt-BR/`);
  await openPrivacy(page);
  await expect(page.locator('.site-footer [role="status"]')).toContainText('Suas visitas estão excluídas');
  expect(counts.length).toBe(before);
  expect(await page.evaluate(() => localStorage.getItem('portfolio-analytics-disabled'))).toBe('1');
  expect((await new AxeBuilder({ page }).include('.site-footer').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') await testInfo.attach('Portuguese privacy preference', { body: await page.locator('.site-footer').screenshot(), contentType: 'image/png' });
});

test('unconfirmed or malformed configuration and unlisted routes stay untracked', { tag: '@analytics' }, async ({ page, baseURL }) => {
  for (const config of [{ endpoint, aggregateOnlyConfirmed: false }, { endpoint: 'https://example.com/count', aggregateOnlyConfirmed: true }, { endpoint, aggregateOnlyConfirmed: 'true' }]) {
    await page.goto('about:blank');
    await page.unrouteAll({ behavior: 'wait' });
    const counts = await fixture(page, baseURL!, { config });
    await page.goto(origin);
    const privacy = await openPrivacy(page);
    await expect(privacy.getByRole('status')).toHaveText('Analytics are currently off on this site.');
    expect(counts).toEqual([]);
  }
  await page.goto('about:blank');
  await page.unrouteAll({ behavior: 'wait' });
  const counts = await fixture(page, baseURL!);
  for (const route of ['/projects/', '/2019/', '/not-a-public-route/']) {
    await page.goto(`${origin}${route}`);
    await page.waitForTimeout(100);
  }
  expect(counts).toEqual([]);
});

test('even configured localhost previews send no collector requests', { tag: '@analytics' }, async ({ page }) => {
  const counts: string[] = [];
  await page.route('**/analytics.json', route => route.fulfill({ json: enabled }));
  await page.route('https://*.goatcounter.com/**', route => { counts.push(route.request().url()); return route.abort(); });
  await page.goto('/');
  await page.locator('[data-tile="systems"] .tile-link').click();
  await expect(page.locator('article.case-study')).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await openPrivacy(page);
  expect(counts).toEqual([]);
});

test('an unavailable configuration file leaves the portfolio usable and analytics off', { tag: '@analytics' }, async ({ page }) => {
  const requests: string[] = [];
  const errors: string[] = [];
  page.on('request', request => { if (request.url().includes('goatcounter.com')) requests.push(request.url()); });
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/analytics.json', route => route.abort('blockedbyclient'));
  await page.goto('/');
  await page.locator('[data-tile="systems"] .tile-link').click();
  await expect(page.locator('article.case-study')).toBeVisible();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  const privacy = await openPrivacy(page);
  await expect(privacy.getByRole('status')).toHaveText('Analytics are currently off on this site.');
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
});
