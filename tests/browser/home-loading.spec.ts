import { expect, test } from '@playwright/test';

test('saved palette paints before hydration and content waits for fonts', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('portfolio-palette', 'night');
    (window as any).layoutShifts = [];
    new PerformanceObserver(list => {
      for (const entry of list.getEntries() as any[]) {
        if (!entry.hadRecentInput) (window as any).layoutShifts.push(entry.value);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  let releaseFonts!: () => void;
  const fontsReleased = new Promise<void>(resolve => { releaseFonts = resolve; });
  await page.route('**/fonts/*.woff2', async route => { await fontsReleased; await route.continue(); });
  try {
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'night');
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(21, 21, 29)');
    await expect(page.locator('.portfolio-app')).toHaveCSS('visibility', 'hidden');
    releaseFonts();
    await expect(page.locator('.portfolio-app')).toHaveCSS('visibility', 'visible');
    await expect(page.locator('.portfolio-app')).toHaveAttribute('data-palette', 'night');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const creature = page.locator('[data-creature="tarantula"] iframe');
    await expect(creature).toHaveCSS('visibility', 'visible');
    await expect.poll(() => creature.contentFrame().locator('html').evaluate(element => getComputedStyle(element).getPropertyValue('--specimen-body').trim())).toBe('#f7f3eb');
    await page.waitForTimeout(1000);
    expect(await page.evaluate(() => (window as any).layoutShifts.reduce((sum: number, value: number) => sum + value, 0))).toBeLessThan(0.001);
  } finally {
    releaseFonts();
  }
});

test('failed hydration eventually reveals usable static content', async ({ page }) => {
  await page.route('**/_next/static/**/*.js', route => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.portfolio-app')).toHaveCSS('visibility', 'hidden');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole('link', { name: /Explore the work/i })).toHaveAttribute('href', '#selected-work');
});


test('skip link remains usable before fonts and hydration finish', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('portfolio-palette', 'night'));
  await page.route('**/_next/static/**/*.js', route => route.abort());
  let releaseFonts!: () => void;
  const fontsReleased = new Promise<void>(resolve => { releaseFonts = resolve; });
  await page.route('**/fonts/*.woff2', async route => { await fontsReleased; await route.continue(); });
  try {
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.locator('.portfolio-app')).toHaveCSS('visibility', 'hidden');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await expect(page.locator('.portfolio-app')).toHaveCSS('visibility', 'visible');
    await expect(page.locator('.portfolio-app')).toHaveCSS('background-color', 'rgb(21, 21, 29)');
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  } finally {
    releaseFonts();
  }
});
