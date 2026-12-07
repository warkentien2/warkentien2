import { test, expect } from '@playwright/test';

for (const path of ['/me', '/me/']) {
  test(`application link ${path} forwards to the current English portfolio`, async ({ page, baseURL }) => {
    await page.goto(`${path}?source=application#contact`);
    await expect(page).toHaveURL(`${baseURL}/?source=application#contact`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://warkentien2.com/');
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    await expect(page.getByRole('heading', { name: 'Choose your language' })).toHaveCount(0);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
}

test('old modern links preserve their destination and fragment', async ({ page, baseURL }) => {
  for (const [previous, destination] of [
    ['/2026/', '/'],
    ['/2026/en/', '/'],
    ['/2026/pt-BR/', '/pt-BR/'],
    ['/2026/en/work/design-systems/', '/en/work/design-systems/'],
    ['/2026/pt-BR/work/data-visualization/', '/pt-BR/work/data-visualization/'],
  ]) {
    await page.goto(`${previous}?from=bookmark#main`);
    await expect(page).toHaveURL(`${baseURL}${destination}?from=bookmark#main`);
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
  }
});

test('static redirect also works with JavaScript disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/me/`);
    await expect(page).toHaveURL(`${baseURL}/`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goto(`${baseURL}/2026/en/work/`);
    await expect(page).toHaveURL(`${baseURL}/en/work/`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  } finally { await context.close(); }
});

test('application links and the 2019 archive remain reviewable', { tag: '@route-evidence' }, async ({ page, baseURL }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await test.step('Follow an existing application link to the English home', async () => {
    await page.goto('/me?source=application');
    await expect(page).toHaveURL(`${baseURL}/?source=application`);
    await expect(page.locator('.hero')).toContainText('Bridging Design and Engineering.');
    if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') await testInfo.attach('Application link arrived at the English homepage', { body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png' });
  });
  await test.step('Open the unlisted projects archive directly', async () => {
    expect((await page.goto('/projects/'))?.status()).toBe(200);
    await expect(page.locator('body')).toContainText('Studio Squad Lead');
    await expect(page.locator('body')).toContainText('July 2016 – December 2018');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('iframe')).toHaveCount(27);
    if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') await testInfo.attach('Original projects studio attribution and dates', { body: await page.locator('.study-summary').screenshot({ animations: 'disabled' }), contentType: 'image/png' });
  });
  await test.step('Check the 2019 label, original creatures and dated footer', async () => {
    expect((await page.goto('/2019/'))?.status()).toBe(200);
    await expect(page.locator('.archive-banner')).toContainText('2019 portfolio');
    await expect(page.locator('.tarantula').first()).toBeAttached();
    await expect(page.locator('.moth').first()).toBeAttached();
    await expect(page.locator('footer')).toContainText('© Copyright 2019');
    if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') {
      await testInfo.attach('2019 archive banner', { body: await page.locator('.archive-banner').screenshot({ animations: 'disabled' }), contentType: 'image/png' });
      await testInfo.attach('Original footer retains 2019', { body: await page.locator('footer').screenshot({ animations: 'disabled' }), contentType: 'image/png' });
    }
    await page.locator('.archive-banner a').click();
    await expect(page).toHaveURL(`${baseURL}/`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});
