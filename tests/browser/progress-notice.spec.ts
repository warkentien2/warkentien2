import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('notice dismisses for this tab and remains hidden before hydration', { tag: '@progress-note' }, async ({ page, browser, baseURL }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    (window as any).noticeLayoutShifts = [];
    new PerformanceObserver(list => {
      for (const entry of list.getEntries() as any[]) if (!entry.hadRecentInput) (window as any).noticeLayoutShifts.push(entry.value);
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/');
  const notice = page.getByRole('complementary', { name: 'Still putting the pieces together.' });
  await expect(notice).toBeVisible();
  await expect(notice.getByText("My original portfolio focused on creative engineering through 2019.", { exact: false })).toBeVisible();
  await expect(notice.getByRole('link', { name: 'Explore the original 2019 portfolio' })).toHaveAttribute('href', '/2019/');
  expect(await notice.evaluate(element => element.previousElementSibling?.classList.contains('hero--portfolio'))).toBe(true);
  expect(await notice.evaluate(element => element.nextElementSibling?.classList.contains('work-heading'))).toBe(true);
  const close = notice.getByRole('button', { name: 'Dismiss portfolio update' });
  await close.focus();
  await expect(close).toBeFocused();
  if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') await testInfo.attach('Notice before dismissal', { body: await notice.screenshot(), contentType: 'image/png' });
  await page.keyboard.press('Enter');
  await expect(notice).toBeHidden();
  await expect(page.locator('#selected-work-heading')).toBeFocused();
  expect(await page.evaluate(() => sessionStorage.getItem('portfolio-progress-note'))).toBe('dismissed');
  if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') await testInfo.attach('Work heading after dismissal', { body: await page.locator('.work-heading').screenshot(), contentType: 'image/png' });

  let releaseScripts!: () => void;
  const scriptsReleased = new Promise<void>(resolve => { releaseScripts = resolve; });
  await page.route('**/_next/static/**/*.js', async route => { await scriptsReleased; await route.continue(); });
  try {
    await page.reload({ waitUntil: 'commit' });
    await expect(page.locator('html')).toHaveAttribute('data-progress-note-dismissed', 'true');
    await expect(notice).toBeHidden();
    await expect(page.locator('.portfolio-app')).toHaveCSS('visibility', 'hidden');
    releaseScripts();
    await expect(page.locator('.portfolio-app')).toHaveCSS('visibility', 'visible');
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => (window as any).noticeLayoutShifts.reduce((sum: number, value: number) => sum + value, 0))).toBeLessThan(0.001);
    await expect(notice).toBeHidden();
  } finally { releaseScripts(); }

  const fresh = await browser.newContext({ baseURL });
  try {
    const next = await fresh.newPage();
    await next.goto('/');
    await expect(next.getByRole('complementary', { name: 'Still putting the pieces together.' })).toBeVisible();
    await next.getByRole('link', { name: 'Explore the original 2019 portfolio' }).click();
    await expect(next).toHaveURL(/\/2019\/$/);
    await expect(next.locator('.archive-banner')).toBeVisible();
  } finally { await fresh.close(); }
});

test('notice remains readable in every palette, at narrow widths and in Portuguese', { tag: '@notice-themes' }, async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const notice = page.getByRole('complementary', { name: 'Still putting the pieces together.' });
  for (const palette of ['swiss', 'paper', 'cobalt', 'night']) {
    await page.getByLabel('Color palette').first().selectOption(palette);
    await expect(notice).toBeVisible();
    expect((await new AxeBuilder({ page }).include('aside').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    expect(await notice.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') await testInfo.attach(`${palette} notice`, { body: await notice.screenshot(), contentType: 'image/png' });
  }
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto('/pt-BR/');
  const translated = page.getByRole('complementary', { name: 'Ainda estou juntando as peças.' });
  await expect(translated).toBeVisible();
  await expect(translated.getByRole('button', { name: 'Dispensar atualização do portfólio' })).toBeVisible();
  await expect(translated.getByRole('link')).toHaveAttribute('href', '/2019/');
});

test('without JavaScript the note and archive link remain available', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('/');
    const notice = page.getByRole('complementary', { name: 'Still putting the pieces together.' });
    await expect(notice).toBeVisible();
    await expect(notice.getByRole('link')).toHaveAttribute('href', '/2019/');
    await expect(notice.getByRole('button')).toHaveCount(0);
  } finally { await context.close(); }
});
