import { expect, test, type Page } from '@playwright/test';

async function control(page: Page, kind: 'tarantula' | 'moth', playing: boolean, progress = 1) {
  await page.evaluate((state) => window.postMessage(state, window.location.origin), {
    type: 'portfolio-creature:state', kind, playing, progress,
  });
  await expect(page.locator('html')).toHaveAttribute('data-creature-motion', playing ? 'playing' : 'paused');
}

async function pose(page: Page) {
  return page.locator('.x-body, .x-leg-parts').evaluateAll((parts) => parts.map((part) => getComputedStyle(part).transform).join('|'));
}

test('creature documents show the original artwork without archive navigation', async ({ page }) => {
  for (const kind of ['tarantula', 'moth']) {
    await page.goto(`/2019/?specimen=${kind}`);
    await expect(page.locator(`.specimen-canvas--${kind}`)).toBeVisible();
    await expect(page.locator('header, nav, .App')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('data-creature-motion', 'paused');
    const canvas = await page.locator(`.${kind}`).boundingBox();
    expect(canvas?.width).toBeGreaterThan(10);
    expect(canvas?.height).toBeGreaterThan(10);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
  }
});

test('tarantula playback pauses its original leg choreography', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/2019/?specimen=tarantula');
  await expect(page.locator('html')).toHaveAttribute('data-creature-motion', 'paused');
  const initial = await pose(page);
  await control(page, 'tarantula', true);
  await expect.poll(() => pose(page)).not.toBe(initial);
  // Resuming must not replay the original long offscreen entrance.
  expect(await page.locator('.tarantula').evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return bounds.right > 0 && bounds.left < window.innerWidth;
  })).toBe(true);
  await control(page, 'tarantula', false);
  const paused = await pose(page);
  await page.waitForTimeout(250);
  expect(await pose(page)).toBe(paused);
});

test('moth uses the original wing poses and freezes when paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/2019/?specimen=moth');
  await expect(page.locator('.moth')).toBeVisible();
  const wing = page.locator('.m-fore-wing-1');
  const original = await wing.evaluate((element) => getComputedStyle(element).transform);
  await control(page, 'moth', true, 0.2);
  await expect.poll(() => wing.evaluate((element) => getComputedStyle(element).transform)).not.toBe(original);
  const pausedPose = await wing.evaluate((element) => getComputedStyle(element).transform);
  await control(page, 'moth', false, 0.9);
  expect(await wing.evaluate((element) => getComputedStyle(element).transform)).toBe(pausedPose);
});

test('reduced motion keeps both studies visible and still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const kind of ['tarantula', 'moth']) {
    await page.goto(`/2019/?specimen=${kind}`);
    await expect(page.locator(`.${kind}`)).toBeVisible();
    await page.evaluate((creature) => window.postMessage({ type: 'portfolio-creature:state', kind: creature, playing: true, progress: 0.2 }, window.location.origin), kind);
    await expect(page.locator('html')).toHaveAttribute('data-creature-motion', 'paused');
    if (kind === 'tarantula') {
      const initial = await pose(page);
      await page.waitForTimeout(250);
      expect(await pose(page)).toBe(initial);
    } else {
      await expect(page.locator('.m-fore-wing-1')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
    }
  }
});

test('home specimen controls pause and resume the embedded original artwork', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const specimen = page.locator('[data-creature="tarantula"]');
  await specimen.scrollIntoViewIfNeeded();
  const frame = specimen.frameLocator('iframe');
  await expect(frame.locator('.specimen-canvas')).toBeVisible();
  await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'playing');
  await specimen.getByRole('button', { name: 'Pause tarantula animation' }).click();
  await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'paused');
  await specimen.getByRole('button', { name: 'Play tarantula animation' }).click();
  await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'playing');
  expect(await frame.locator('.tarantula').evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return bounds.right > 0 && bounds.left < window.innerWidth;
  })).toBe(true);
});
