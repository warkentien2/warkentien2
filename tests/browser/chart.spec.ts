import { existsSync } from 'node:fs';
import { expect, test, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const live = process.env.PORTFOLIO_REQUIRE_CHART === '1' || ['apps/web', '.'].some(root =>
  existsSync(`${root}/node_modules/@warkentien2/scroll-chart/index.js`));

async function center(element: Locator) {
  return element.evaluate(el => {
    const { x, width } = el.getBoundingClientRect();
    return x + width / 2;
  });
}

for (const locale of ['en', 'pt-BR']) {
  test(`revenue sample switches years and reconciles every amount in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/work/data-visualization/`);
    const demo = page.locator('[data-chart-demo]');
    await expect(demo).toHaveAttribute('data-live', String(live));
    await demo.scrollIntoViewIfNeeded();
    const table = demo.getByRole('table');
    await expect(table.locator('thead th')).toHaveCount(14); // Two pinned cells and 12 months.
    for (const year of ['2026', '2025']) {
      const button = demo.getByRole('button', { name: year });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      const values = await table.locator('tbody tr').evaluateAll(rows =>
        rows.map(row => [...row.querySelectorAll('td')].map(cell => cell.textContent!.trim())));
      const amount = (text: string) => Number(text.replace(/\D/g, ''));
      const [rates, online, retail, partners, total] = values;
      expect(amount(total[0])).toBe(year === '2026' ? 48200 : 44100);
      expect(rates[0]).toBe(year === '2026' ? (locale === 'en' ? '+9.3%' : '+9,3%') : (locale === 'en' ? '+6.3%' : '+6,3%'));
      expect(rates[3]).toMatch(/^-/);
      for (let i = 0; i <= 12; i++) {
        expect(amount(total[i])).toBe(amount(online[i]) + amount(retail[i]) + amount(partners[i]));
      }
      expect(amount(total[12])).toBe(total.slice(0, 12).reduce((sum, value) => sum + amount(value), 0));
      await expect(demo.locator('header strong')).toHaveText(total[12]);
      if (live) {
        await expect(demo.locator('[data-label=total]')).toHaveText(total.slice(0, 12));
        await expect(demo.locator('[data-mark=bar]')).toHaveCount(36);
        await expect(demo.locator('[data-mark=point]')).toHaveCount(12);
        await expect(demo.locator('.charts-plot')).toHaveAccessibleName(locale === 'en' ? /Left and Right/ : /setas laterais/);
        await expect(demo.locator('.charts-y--left')).toContainText('$');
        await expect(demo.locator('.charts-y--right')).toContainText('%');
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).include('[data-chart-demo]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  });
}

test('shared tooltip tracks the scrolled plot, table and keyboard @revenue', async ({ page }, info) => {
  test.skip(!live, 'The public checkout has no private chart package.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/work/data-visualization/');
  await page.evaluate(() => document.fonts.ready);
  const demo = page.locator('[data-chart-demo]');
  const chart = demo.locator('.charts-scroll');
  const table = demo.locator('.charts-table');
  const plot = demo.locator('.charts-plot');
  const tip = page.getByRole('tooltip');
  const selected = table.locator('thead [data-active=true]');
  const left = demo.locator('.charts-y--left');
  const right = demo.locator('.charts-y--right');
  const proof = async (name: string) => {
    if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') {
      await info.attach(name, { body: await demo.screenshot({ animations: 'disabled' }), contentType: 'image/png' });
    }
  };
  await demo.scrollIntoViewIfNeeded();
  await expect(chart).toBeVisible();
  const rails = [left, right, table.locator('thead .rail-start'), table.locator('thead .rail-end')];
  const start = await Promise.all(rails.map(center));
  await proof('Annual revenue and monthly figures');
  for (const [id, color] of [['Online', 'rgb(8, 18, 51)'], ['Retail', 'rgb(53, 127, 230)'], ['Partners', 'rgb(111, 59, 191)']]) {
    await expect(plot.locator(`[data-mark=bar][data-key=Jan][data-series="${id}"]`)).toHaveCSS('fill', color);
    await expect(demo.locator('li').filter({ hasText: id }).locator('i')).toHaveCSS('background-color', color);
  }
  const jan = plot.locator('[data-mark=point][data-key=Jan]');
  if (info.project.name === 'mobile') await jan.tap();
  else await jan.hover();
  await expect(tip.locator('[data-axis=right][data-selected=true]')).toContainText('+9.3%');
  await expect(selected).toHaveText('Jan');
  await demo.getByRole('button', { name: 'Next month' }).click();
  await expect.poll(() => table.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  const feb = plot.locator('[data-mark=point][data-key=Feb]');
  await feb.hover();
  await expect(tip.locator('strong')).toHaveText('Feb');
  await expect(tip.locator('[data-axis=right]')).toContainText('+12.9%');
  await proof('February growth stays attached after scrolling');
  const scroll = (el: Locator) => el.evaluate(node => node.scrollLeft);
  await table.evaluate(node => { node.scrollLeft = node.scrollWidth; });
  await expect.poll(() => scroll(chart)).toBe(await scroll(table));
  // Scroll offsets round to device pixels, while table columns use fractional CSS pixels.
  const end = await Promise.all(rails.map(center));
  for (const [i, x] of end.entries()) expect(Math.abs(x - start[i])).toBeLessThan(1);
  await plot.focus();
  await plot.press('End');
  await expect(selected).toHaveText('Dec');
  await expect(tip).toContainText('Dec');
  expect(Math.abs(await center(plot.locator('[data-mark=point][data-key=Dec]')) - await center(selected))).toBeLessThan(1);
  await plot.press('ArrowLeft');
  await expect(selected).toHaveText('Nov');
  await plot.press('ArrowDown');
  await expect(tip.locator('[data-selected=true]')).toHaveCount(1);
  await plot.press('Home');
  await expect(selected).toHaveText('Jan');
  await expect.poll(() => scroll(table)).toBe(0);
  await plot.press('Escape');
  await expect(tip).toHaveCount(0);
  await expect(selected).toHaveCount(0);
});
