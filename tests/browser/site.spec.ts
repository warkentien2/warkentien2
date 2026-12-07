import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const locale of ['en', 'pt-BR']) {
  for (const section of ['', 'about/', 'work/', 'journal/']) {
    test(`${locale}/${section} loads directly, fits the viewport, and passes axe`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      const response = await page.goto(`/${locale}/${section}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}
test('keyboard skip link moves focus to content and locale navigation works', { tag: '@journey' }, async ({ page }) => {
  await page.goto('/en/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await page.getByRole('link', { name: 'Português', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
test('legacy React page renders its lazy creature and assets', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/2019/');
  await expect(page.locator('.archive-banner')).toContainText('2019 portfolio');
  await expect(page.locator('h1')).toContainText('Philip');
  await expect(page.locator('.tarantula').first()).toBeAttached();
  expect(await page.locator('img').first().evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  expect(errors).toEqual([]);
});
test('original projects path loads styles and all 27 banners remain available', async ({ page, request }) => {
  await page.goto('/projects/');
  await expect(page.locator('h1')).toContainText('Philip');
  for (let index = 1; index <= 27; index++) {
    expect((await request.get(`/projects/banners/300x250_v${index}/`)).status()).toBe(200);
  }
  expect((await request.get('/projects/styles.css')).status()).toBe(200);
});
test('missing URLs return 404', async ({ page }) => {
  for (const url of ['/missing-page/', '/2026/missing-page/', '/unknown-locale/']) {
    expect((await page.goto(url))?.status()).toBe(404);
  }
});

test('English homepage and detail navigation work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Choose your language', { exact: true })).toHaveCount(0);
    await page.getByRole('navigation', { name: 'Home', exact: true }).getByRole('link', { name: 'Career overview', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/about\//);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('About');
  } finally { await context.close(); }
});

test('root homepage passes axe', async ({ page }) => {
  await page.goto('/');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

test('modern deep links refresh and the archive remains separate', { tag: '@journey' }, async ({ page, baseURL }) => {
  const badResponses: string[] = [];
  page.on('response', response => {
    if (response.url().startsWith(`${baseURL}/`) && response.status() >= 400) badResponses.push(response.url());
  });
  await page.goto('/en/work/');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work');
  await page.getByRole('link', { name: 'Português', exact: true }).click();
  await expect(page).toHaveURL(/\/pt-BR\//);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('a[href="/projects/"], a[href="https://warkentien2.com/projects/"]')).toHaveCount(0);
  await page.goto('/2019/');
  await expect(page.locator('.archive-banner')).toContainText('2019 portfolio');
  await expect(page.locator('.tarantula').first()).toBeAttached();
  await expect(page.locator('footer')).toContainText('© Copyright 2019');
  await page.locator('.archive-banner a').click();
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(badResponses).toEqual([]);
});
