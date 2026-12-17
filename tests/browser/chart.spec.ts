import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('sample chart supports keyboard selection and keeps its table aligned', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/work/data-visualization/');
  const demo = page.locator('[data-chart-demo]');
  await expect(demo).toContainText('Original demonstration with sample data.');
  // The plotted line, legend, selected values and table key must identify the same series.
  for (const [id, color] of [['A', 'rgb(8, 18, 51)'], ['B', 'rgb(53, 127, 230)'], ['C', 'rgb(111, 59, 191)']]) {
    await expect(demo.locator(`svg [data-series="${id}"] polyline`)).toHaveCSS('stroke', color);
    const keys = demo.locator(`[data-series="${id}"] > span[aria-hidden="true"], tr[data-series="${id}"] th span`);
    await expect(keys).toHaveCount(3);
    for (const key of await keys.all()) await expect(key).toHaveCSS('background-color', color);
  }
  const initial = demo.getByRole('button', { name: /^Period 1\./ });
  await initial.focus();
  await initial.press('End');
  const last = demo.getByRole('button', { name: /^Period 8\./ });
  await expect(last).toBeFocused();
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  await expect(demo.locator('thead [data-selected="true"]')).toHaveText('Period 8');
  const chart = demo.locator('[data-chart-scroll]');
  const table = demo.locator('[data-table-scroll]');
  await expect.poll(() => chart.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  expect(Math.abs(await chart.evaluate((element) => element.scrollLeft) - await table.evaluate((element) => element.scrollLeft))).toBeLessThan(1);
  const pointBounds = await demo.locator('svg [data-series="A"] [data-selected="true"]').boundingBox();
  const headingBounds = await demo.locator('thead [data-selected="true"]').boundingBox();
  expect(pointBounds).not.toBeNull();
  expect(headingBounds).not.toBeNull();
  expect(Math.abs((pointBounds!.x + pointBounds!.width / 2) - (headingBounds!.x + headingBounds!.width / 2))).toBeLessThan(1);
  await table.evaluate((element) => { element.scrollLeft = 100; });
  await expect.poll(() => chart.evaluate((element) => element.scrollLeft)).toBe(100);
  await last.press('Home');
  await expect(demo.getByRole('button', { name: /^Period 1\./ })).toBeFocused();
  await expect(demo.getByRole('table')).toBeVisible();
  expect((await new AxeBuilder({ page }).include('[data-chart-demo]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
});

test.describe('touch input', () => {
  test.use({ hasTouch: true });
  test('sample chart supports pointer and touch selection with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/work/data-visualization/');
  const demo = page.locator('[data-chart-demo]');
  const period = demo.getByRole('button', { name: /^Period 2\./ });
  await period.hover();
  await expect(period).toHaveAttribute('aria-pressed', 'true');
  await expect(demo.locator('thead [data-selected="true"]')).toHaveText('Period 2');
  const nextPeriod = demo.getByRole('button', { name: /^Period 3\./ });
  await nextPeriod.tap();
  await expect(nextPeriod).toHaveAttribute('aria-pressed', 'true');
  const size = await period.boundingBox();
  expect(size?.width).toBeGreaterThanOrEqual(44);
  expect(size?.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});
