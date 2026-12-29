import { expect, test, type Locator } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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
    await demo.scrollIntoViewIfNeeded();
    await expect(demo.locator('table, [role=table], .charts-table')).toHaveCount(0);
    await expect(demo).not.toContainText(/table|tabela/i);
    const totals = {
      2024: [41500,47200,48000,49000,51200,53000,57400,52100,55000,62800,65500,68000],
      2025: [44100,50400,54900,47000,49400,59200,63400,58000,53600,65200,73000,79800],
      2026: [48200,56900,56100,44400,51800,66900,72600,60300,51400,70400,76800,88900],
    };
    const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 });
    const percent = new Intl.NumberFormat(locale, { style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 1 });
    for (const year of [2026, 2025] as const) {
      const button = demo.getByRole('button', { name: String(year) });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      const monthly = totals[year];
      const prior = totals[year === 2026 ? 2025 : 2024];
      await expect(demo.locator('[data-label=total]')).toHaveText(monthly.map(money.format));
      await expect(demo.locator('header strong')).toHaveText(money.format(monthly.reduce((a, b) => a + b)));
      const plot = demo.locator('.charts-plot');
      const tip = page.getByRole('tooltip');
      await plot.scrollIntoViewIfNeeded();
      for (const [i, total] of monthly.entries()) {
        await plot.press(i === 0 ? 'Home' : 'ArrowRight');
        await expect(tip.locator('[data-axis=right] dd')).toHaveText(percent.format(total / prior[i] - 1));
        const values = await tip.locator('[data-axis=left] dd').allTextContents();
        expect(values).toHaveLength(3);
        expect(values.reduce((sum, text) => sum + Number(text.replace(/\D/g, '')), 0)).toBe(total);
      }
      await plot.press('Escape');
      await expect(demo.locator('[data-mark=bar]')).toHaveCount(36);
      await expect(demo.locator('[data-mark=point]')).toHaveCount(12);
      await expect(demo.locator('svg [data-mark=line]').first()).toBeVisible();
      await expect(demo.locator('.charts-plot')).toHaveAccessibleName(locale === 'en' ? /Left and Right/ : /setas laterais/);
      await expect(demo.locator('.charts-y--left')).toContainText('$');
      await expect(demo.locator('.charts-y--right')).toContainText('%');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).include('[data-chart-demo]').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
  });
}

test('shared tooltip tracks the scrolled plot and keyboard @revenue', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/work/data-visualization/');
  await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const demo = page.locator('[data-chart-demo]');
  const chart = demo.locator('.charts-scroll');
  const plot = demo.locator('.charts-plot');
  const tip = page.getByRole('tooltip');
  const selected = tip.locator('strong');
  const left = demo.locator('.charts-y--left');
  const right = demo.locator('.charts-y--right');
  const proof = async (name: string) => {
    if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') {
      await info.attach(name, { body: await demo.screenshot({ animations: 'disabled' }), contentType: 'image/png' });
    }
  };
  await demo.scrollIntoViewIfNeeded();
  await expect(chart).toBeVisible();
  const rails = [left, right];
  const start = await Promise.all(rails.map(center));
  await proof('Annual revenue and monthly figures');
  for (const [id, color] of [['Online', 'rgb(118, 82, 204)'], ['Retail', 'rgb(115, 109, 234)'], ['Partners', 'rgb(113, 158, 255)']]) {
    await expect(plot.locator(`[data-mark=bar][data-key=Jan][data-series="${id}"]`)).toHaveCSS('fill', color);
    await expect(demo.locator('li').filter({ hasText: id }).locator('i')).toHaveCSS('background-color', color);
  }
  const jan = plot.locator('[data-mark=point][data-key=Jan]');
  if (info.project.name === 'mobile') await jan.tap();
  else await jan.hover();
  await expect(tip.locator('[data-axis=right][data-selected=true]')).toContainText('+9.3%');
  await expect(selected).toHaveText('Jan');
  await demo.getByRole('button', { name: 'Next month' }).click();
  await expect.poll(() => chart.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  const bar = plot.locator('[data-mark=bar][data-key=Feb][data-series=Retail]');
  await bar.hover();
  await expect(tip.locator('[data-selected=true]')).toContainText('Retail');
  const feb = plot.locator('[data-mark=point][data-key=Feb]');
  await feb.hover();
  await expect(tip.locator('strong')).toHaveText('Feb');
  await expect(tip.locator('[data-axis=right]')).toContainText('+12.9%');
  await proof('February growth stays attached after scrolling');
  const scroll = (el: Locator) => el.evaluate(node => node.scrollLeft);
  const end = await Promise.all(rails.map(center));
  for (const [i, x] of end.entries()) expect(Math.abs(x - start[i])).toBeLessThan(1);
  await plot.focus();
  await plot.press('End');
  await expect(selected).toHaveText('Dec');
  await expect(tip).toContainText('Dec');
  await expect(plot.locator('[data-mark=point][data-key=Dec]')).toBeInViewport();
  await plot.press('ArrowLeft');
  await expect(selected).toHaveText('Nov');
  await plot.press('ArrowDown');
  await expect(tip.locator('[data-selected=true]')).toHaveCount(1);
  await plot.press('Home');
  await expect(selected).toHaveText('Jan');
  await expect.poll(() => scroll(chart)).toBe(0);
  await plot.press('Escape');
  await expect(tip).toHaveCount(0);
  await expect(selected).toHaveCount(0);
});

for (const locale of ['en', 'pt-BR']) {
  test(`full-page revenue chart measures again after resize and reopen in ${locale} @revenue`, async ({ page }, info) => {
    await page.goto(locale === 'en' ? '/' : '/pt-BR/');
    const card = page.locator('[data-tile="data"] .tile-link');
    const sample = page.locator('[data-chart-demo]');
    const plot = sample.locator('.charts-scroll');
    const widths = info.project.name === 'mobile' ? [390, 320] : [1440, 1024, 768];
    await card.click();
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await plot.scrollIntoViewIfNeeded();
      await expect(sample.locator('svg [data-mark=bar]')).toHaveCount(36);
      await expect.poll(() => plot.evaluate(el => el.clientWidth > 0 && el.scrollWidth > el.clientWidth)).toBe(true);
      await expect(sample.locator('[data-mark=line]').first()).toBeVisible();
      await expect(sample.locator('[data-mark=bar]').first()).toBeVisible();
      expect(await sample.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await sample.getByRole('button', { name: '2025' }).click();
    await page.goBack();
    await expect(sample).toBeHidden();
    await card.click();
    await expect(sample.locator('svg [data-mark=bar]').first()).toBeVisible();
    const reopenedPlot = sample.locator('.charts-plot');
    await reopenedPlot.scrollIntoViewIfNeeded();
    await expect(reopenedPlot).toBeInViewport();
    await reopenedPlot.focus();
    await reopenedPlot.press('End');
    await expect(page.getByRole('tooltip').locator('strong')).toHaveText(locale === 'en' ? 'Dec' : /dez/i);
  });
}

for (const locale of ['en','pt-BR']) {
  test(`weekly and monthly tooltip rows fit at 320px in ${locale}`, async ({page}) => {
    await page.setViewportSize({width:320,height:780});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(`/${locale}/work/data-visualization/`);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    for (const root of ['#weekly','[data-chart-demo]']) {
      const plot=page.locator(root+' .charts-plot');
      // Let the page finish scrolling before Home scrolls the plot. The
      // library intentionally dismisses tooltips on ancestor scroll events.
      await plot.evaluate(async (el) => {
        el.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'});
        (el as HTMLElement).focus({preventScroll:true});
        await new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
      });
      await plot.press('Home');
      const tip=page.getByRole('tooltip');
      await expect(tip.locator('dt')).toHaveCount(4);
      expect(await tip.evaluate(el=>{
        const box=el.getBoundingClientRect();
        return box.left>=0 && box.right<=innerWidth && Array.from(el.querySelectorAll('dt,dd')).every(cell=>{
          const rect=cell.getBoundingClientRect();
          return rect.height<=parseFloat(getComputedStyle(cell).lineHeight)+1 &&
            cell.scrollWidth<=cell.clientWidth+1 && rect.left>=box.left && rect.right<=box.right;
        });
      })).toBe(true);
      await plot.press('Escape');
    }
  });
}

test('expanding the card reproduces drift until the table shares the plot width',async({page})=>{
  await page.goto('/en/work/data-visualization/');
  const lab=page.locator('#drift');
  const difference=async()=>Math.abs(await center(lab.locator('[data-mark=bar]').first())-await center(lab.locator('td').first()));
  await expect.poll(difference).toBeLessThan(1);
  await lab.getByRole('button', {name:'Expand'}).click();
  await expect.poll(difference).toBeGreaterThan(2);
  await lab.getByLabel('Shared layout').check();
  await expect.poll(difference).toBeLessThan(1);
});

test('weekly composition, sizing, missing data and scroll synchronization', async ({page})=>{
  await page.goto('/en/work/data-visualization/');
  const hero=page.locator('#weekly');
  await expect(hero.locator('[data-mark=bar]')).toHaveCount(39);
  const chart=page.locator('#mix');
  const brazil=chart.locator('[data-mark=bar][data-series=Brazil]').first();
  const fill=await brazil.evaluate(el=>getComputedStyle(el).fill);
  await chart.getByLabel('Japan').uncheck();
  await chart.getByRole('combobox').selectOption('grouped-bar-chart');
  await expect(chart.locator('[data-mark=bar]')).toHaveCount(26);
  await expect(brazil).toHaveCSS('fill',fill);
  await expect(chart.locator('[data-layer=bars]')).toContainText('GroupedBarChart');
  await expect(chart.locator('tbody td').nth(6)).toContainText('$4.1M');
  await chart.getByRole('button',{name:/Growth line/}).click();
  await expect(chart.locator('[data-mark=line]')).toHaveCount(0);
  await expect(page.locator('#sparse [data-mark=point]')).toHaveCount(12);
  await page.locator('#sparse select').selectOption('zero');
  await expect(page.locator('#sparse [data-mark=point]')).toHaveCount(13);
  const strips=page.locator('.chart-strip');
  await strips.first().evaluate(el=>el.scrollLeft=120);
  await expect.poll(()=>strips.last().evaluate(el=>el.scrollLeft)).toBe(120);
  await strips.last().evaluate(el=>el.scrollLeft=28);
  await expect.poll(()=>strips.first().evaluate(el=>el.scrollLeft)).toBe(28);
});

test('width and week count are independent comparisons', async ({ page }) => {
  await page.goto('/en/work/data-visualization/');
  const sizing = page.getByRole('group', { name: 'How wide should two bars get?' });
  const density = page.getByRole('group', { name: 'When should the chart scroll?' });
  const width = sizing.getByRole('slider', { name: 'Card width' });
  const weeks = density.getByRole('slider', { name: 'Weeks displayed' });
  await width.press('Home');
  await expect(width).toHaveValue('220');
  await width.press('ArrowRight');
  await expect(width).toHaveValue('221');
  await expect(density.locator('[data-mark=bar]')).toHaveCount(13);
  await expect(density.locator('.slot-formula').last()).toContainText('56 px per week');
  await weeks.press('Home');
  await expect(density.locator('[data-mark=bar]')).toHaveCount(2);
  await expect(width).toHaveValue('221');
  await sizing.getByRole('button', { name: 'Expand' }).click();
  await expect(weeks).toHaveValue('2');
  await density.getByRole('button', { name: 'Reset' }).click();
  await expect(weeks).toHaveValue('13');
  await expect(sizing.locator('.expand-card')).toHaveAttribute('aria-expanded', 'true');
});

test('JSX layers follow the plot and grouped scale tracks the visible markets', async ({
  page,
}) => {
  await page.goto('/en/work/data-visualization/');
  await expect(page.locator('.case-intro')).toContainText('Senior UI Engineer');
  await expect(page.locator('.case-metrics dt')).toHaveCount(4);
  const mix = page.locator('#mix');
  const left = mix.locator('.charts-y--left text').last();
  const right = mix.locator('.charts-y--right text').last();
  await expect(mix.locator('.jsx-code .jsx-layer')).toHaveCount(9);
  await expect(mix.locator('.jsx-code')).not.toContainText('Charts.');
  await expect(left).toHaveText('$12M');
  await mix.getByRole('combobox').selectOption('grouped-bar-chart');
  await expect(left).toHaveText('$8M');
  await mix.getByLabel('Include Japan').uncheck();
  await expect(left).toHaveText('$4M');
  await expect(right).toHaveText('20%');
  await mix.getByRole('combobox').selectOption('bar-chart');
  await expect(mix.locator('[data-mark=bar]')).toHaveCount(13);
  await expect(left).toHaveText('$12M');
  for (const [layer, selector] of [
    ['left', '.charts-y--left'],
    ['x', '.charts-x'],
    ['right', '.charts-y--right'],
    ['bars', '[data-mark=bar]'],
    ['horizontal', '.charts-grid line[y1]'],
  ]) {
    const toggle = mix.locator('[data-layer=' + layer + ']');
    await toggle.press('Space');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(mix.locator(selector)).toHaveCount(0);
    await toggle.press('Enter');
    await expect(mix.locator(selector).first()).toBeAttached();
  }
  await mix.locator('[data-layer=vertical]').click();
  await expect(mix.locator('.charts-grid line[x1]')).toHaveCount(13);
  await mix.locator('[data-layer=tooltip]').click();
  // On mobile, focusing the plot from the controls can scroll the page.
  // Page scrolling dismisses the highlight, so bring the chart into view first.
  const stage = mix.locator('.chart-stage');
  await stage.scrollIntoViewIfNeeded();
  await mix.locator('.charts-plot').press('Home');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await expect(mix.locator('.charts-highlight')).toBeVisible();
  await mix.locator('[data-layer=highlight]').click();
  await stage.scrollIntoViewIfNeeded();
  await mix.locator('.charts-plot').press('End');
  await expect(mix.locator('.charts-highlight')).toHaveCount(0);
});

test('axis strokes and horizontal grid lines stay aligned', async ({ page }) => {
  await page.goto('/en/work/data-visualization/');
  const frames = page.locator('.charts-frame');
  await expect(frames).toHaveCount(8);
  for (const frame of await frames.all()) {
    await expect(frame.locator('.charts-x > line')).toHaveCount(1);
    const axes = frame.locator('.charts-y');
    for (const axis of await axes.all()) await expect(axis.locator('g > line')).toHaveCount(1);
    expect(
      await frame.evaluate((node) => {
        const grid = Array.from(
          node.querySelectorAll('.charts-grid line[y1]'),
          (line) => line.getBoundingClientRect().top,
        );
        return (
          grid.length >= 5 &&
          Array.from(node.querySelectorAll('.charts-y')).every((axis) => {
            const ticks = Array.from(axis.querySelectorAll<SVGGElement>('g > g'));
            return (
              ticks.length === grid.length &&
              ticks.every((tick, i) => Math.abs(tick.getScreenCTM()!.f - grid[i]) < 0.5)
            );
          })
        );
      }),
    ).toBe(true);
  }
});
