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

test('homepage uses the original decorative tarantula without controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const specimen = page.locator('[data-creature="tarantula"]');
  const frame = specimen.frameLocator('iframe');
  await expect(frame.locator('.tarantula')).toBeVisible();
  await expect(frame.locator('.tarantula__info')).toContainText('created with HTML5,');
  await expect(frame.locator('.tarantula__info')).toContainText('CSS and GSAP');
  await expect(frame.locator('.tarantula__info__arrow')).toBeAttached();
  await expect(frame.locator('.tarantula__wait')).toContainText('loading...');
  await expect(specimen.getByRole('button')).toHaveCount(0);
  await expect(specimen.locator('figcaption')).toHaveCount(0);
  await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'paused');
});

test('hero tarantula uses the archive viewport and original dimensions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const frame = page.locator('[data-creature="tarantula"]').frameLocator('iframe');
  await expect(frame.locator('.tarantula-wrapper')).toBeAttached();
  const readDimensions = (element: Element) => {
    const style = getComputedStyle(element);
    return { width: style.width, height: style.height, fontSize: style.fontSize, left: style.left };
  };
  const embedded = await frame.locator('.tarantula-wrapper').evaluate(readDimensions);
  const embeddedViewport = await frame.locator('html').evaluate(() => [innerWidth, innerHeight]);
  const heroClip = await page.locator('.hero--portfolio').evaluate(element => getComputedStyle(element).overflow);
  expect(heroClip).toBe('hidden');
  const viewport = await page.evaluate(() => [innerWidth, innerHeight]);
  expect(embeddedViewport).toEqual(viewport);
  await page.goto('/2019/');
  const original = page.locator('.tarantula-wrapper').first();
  await expect(original).toBeAttached();
  expect(await original.evaluate(readDimensions)).toEqual(embedded);
});

test('homepage tarantula visibly crawls before standing', { tag: '@spider-motion' }, async ({ page }, testInfo) => {
  // Start still so navigation and iframe loading cannot consume the entrance.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const specimen = page.locator('[data-creature="tarantula"]');
  await specimen.scrollIntoViewIfNeeded();
  const frame = specimen.frameLocator('iframe');
  const body = frame.locator('.x-body');
  const angle = () => body.evaluate(element => {
    const matrix = new DOMMatrix(getComputedStyle(element).transform);
    return Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
  });
  const legs = () => frame.locator('.x-leg-parts').evaluateAll(parts => parts.map(part => getComputedStyle(part).transform).join('|'));

  await test.step('show a moving low crawl before the standing transition', async () => {
    await expect(body).toBeVisible();
    // Observe inside the iframe before enabling motion. Measuring between
    // separate automation commands would count their variable transport delays.
    const observation = frame.locator('html').evaluate(html => new Promise<{
      crawlMilliseconds: number;
      initialTravel: number;
      initialLegs: string;
      crawl: { angle: number; travel: number; legs: string; visible: boolean };
    }>((resolve, reject) => {
      let start: number | undefined;
      let transition: number | undefined;
      let initialTravel = 0;
      let initialLegs = '';
      let crawl: { angle: number; travel: number; legs: string; visible: boolean } | undefined;
      const deadline = performance.now() + 15000;
      const legPose = () => Array.from(document.querySelectorAll('.x-leg-parts')).map(part => getComputedStyle(part).transform).join('|');
      const travel = () => new DOMMatrix(getComputedStyle(document.querySelector('.tarantula')!).transform).m41;
      const sample = () => {
        const now = performance.now();
        const element = document.querySelector('.x-body');
        const matrix = element ? new DOMMatrix(getComputedStyle(element).transform) : null;
        const angle = matrix ? Math.atan2(matrix.b, matrix.a) * 180 / Math.PI : -60;
        if (start === undefined && html.getAttribute('data-creature-motion') === 'playing' && Math.abs(angle) < 0.05) {
          start = now;
          initialTravel = travel();
          initialLegs = legPose();
        }
        if (start !== undefined) {
          if (transition === undefined && angle < -1) transition = now - start;
          if (!crawl && now - start >= 5000) {
            const bounds = element!.getBoundingClientRect();
            crawl = { angle, travel: travel(), legs: legPose(), visible: bounds.right > 0 && bounds.left < innerWidth && bounds.bottom > 0 && bounds.top < innerHeight };
          }
          if (crawl && transition !== undefined && angle < -50) {
            resolve({ crawlMilliseconds: transition, initialTravel, initialLegs, crawl });
            return;
          }
        }
        if (now > deadline) { reject(new Error('The crawl did not progress into its standing pose')); return; }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    }));
    // Attach the rejection handler immediately while browser motion runs.
    const observed = observation.then(result => ({ result }), error => ({ error }));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'playing');
    await expect.poll(angle).toBeCloseTo(0, 1);
    if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') {
      await page.waitForTimeout(2000);
      await testInfo.attach('Visible crawl before standing', { body: await page.screenshot(), contentType: 'image/png' });
    }
    const result = await observed;
    if ('error' in result) throw result.error;
    expect(result.result.crawlMilliseconds).toBeGreaterThanOrEqual(5000);
    expect(result.result.crawl.angle).toBeCloseTo(0, 1);
    expect(result.result.crawl.travel).toBeGreaterThan(result.result.initialTravel);
    expect(result.result.crawl.legs).not.toBe(result.result.initialLegs);
    // The original entrance may begin outside the viewport and is intentionally cropped.
  });

  await test.step('continue into the original standing pose and pause it', async () => {
    await expect.poll(angle, { timeout: 6000 }).toBeLessThan(-50);
    await specimen.locator('iframe').evaluate((element: HTMLIFrameElement) => element.contentWindow!.postMessage({ type: 'portfolio-creature:state', kind: 'tarantula', playing: false }, location.origin));
    await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'paused');
    const paused = await legs();
    await page.waitForTimeout(250);
    expect(await legs()).toBe(paused);
    if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') await testInfo.attach('Standing pose with animation paused', { body: await page.screenshot(), contentType: 'image/png' });
  });
});

const safariDesktop = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';
const safariPhone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const chromePhone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/137.0.0.0 Mobile/15E148 Safari/604.1';

test('production shows the original tarantula in Safari and other browsers', async ({ browser, baseURL }) => {
  for (const userAgent of [safariDesktop, safariPhone, chromePhone]) {
    const context = await browser.newContext({ baseURL, userAgent, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/');
    const specimen = page.locator('.hero-specimen [data-creature="tarantula"]');
    await expect(specimen).toBeVisible();
    const frame = specimen.frameLocator('iframe');
    await expect(frame.locator('.tarantula')).toBeVisible();
    await expect(frame.locator('html')).toHaveCSS('background-color', 'rgb(21, 21, 29)');
    await page.goto('/2019/');
    await expect(page.locator('.tarantula-wrapper').first()).not.toHaveCSS('display', 'none');
    await context.close();
  }
});
