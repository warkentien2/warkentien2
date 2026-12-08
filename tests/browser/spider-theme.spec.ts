import { expect, test, type Locator } from '@playwright/test';

// Canvas normalizes rgb(), hex and color-mix() output to the same sRGB bytes.
// A one-byte tolerance allows for alpha premultiplication during readback.
async function paint(locator: Locator, pseudo: string | null = null) {
  return locator.evaluate((element, pseudoElement) => {
    const style = getComputedStyle(element, pseudoElement);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    const rgba = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data);
    };
    return {
      background: rgba(style.backgroundColor),
      border: rgba(style.borderTopColor),
      ink: rgba(style.getPropertyValue('--ink').trim() || 'transparent'),
      highlight: rgba(style.getPropertyValue('--creature-highlight').trim() || 'transparent'),
      opacity: Number(style.opacity),
      colorScheme: style.colorScheme,
    };
  }, pseudo);
}

function matches(actual: number[], expected: number[]) {
  return actual.every((channel, index) => Math.abs(channel - expected[index]) <= 1);
}

test('tarantula follows all four palettes without a backdrop or a pose reset', { tag: '@spider-palette' }, async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const specimen = page.locator('[data-creature="tarantula"]');
  const iframe = specimen.locator('iframe');
  const frame = specimen.frameLocator('iframe');
  const abdomen = frame.locator('.x-abdomen');
  const body = frame.locator('.x-body');
  await specimen.scrollIntoViewIfNeeded();
  await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'playing');
  const geometry = () => frame.locator('.tarantula-wrapper, .tarantula, .x-body, .x-abdomen, .x-leg-parts').evaluateAll(parts => parts.map(part => {
    const style = getComputedStyle(part);
    return { transform: style.transform, origin: style.transformOrigin, width: style.width, height: style.height };
  }));
  const entrance = await geometry();
  await expect.poll(geometry).not.toEqual(entrance);
  await specimen.getByRole('button', { name: 'Pause tarantula animation' }).click();
  await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'paused');
  const pausedGeometry = await geometry();

  for (const palette of ['swiss', 'paper', 'cobalt', 'night']) {
    await test.step(`${palette}: transparent canvas, body, highlight and preserved geometry`, async () => {
      await page.getByLabel('Color palette').first().selectOption(palette);
      await expect(page.locator('.portfolio-app')).toHaveAttribute('data-palette', palette);
      const host = await paint(specimen);
      const translucentInk = [...host.ink.slice(0, 3), Math.round(host.ink[3] * 0.5)];
      await expect.poll(async () => {
        const actual = await paint(abdomen);
        return matches(actual.background, translucentInk) && matches(actual.border, host.ink);
      }, { message: `${palette} anatomy uses 50% ink fill and fully opaque ink borders` }).toBe(true);
      await expect.poll(async () => (await paint(frame.locator('html'))).colorScheme).toBe(host.colorScheme);
      expect((await paint(iframe)).colorScheme).toBe(host.colorScheme);
      expect((await paint(iframe)).background[3]).toBe(0);
      expect(host.background[3]).toBe(0);
      for (const selector of ['html', 'body', '#root', '.specimen-canvas']) {
        expect((await paint(frame.locator(selector))).background[3], `${palette}: ${selector} stays transparent`).toBe(0);
      }
      expect((await paint(abdomen, '::after')).opacity).toBe(0.5);
      expect((await paint(frame.locator('.x-cephalothorax'), '::after')).opacity).toBe(1);
      expect((await paint(frame.locator('.x-leg--background .x-femur').first(), '::after')).opacity).toBe(0.25);
      expect(await geometry()).toEqual(pausedGeometry);

      // A paused leg can cross the abdomen's center. Find an exposed point on
      // the rendered anatomy, then move the real pointer there without forcing.
      await specimen.scrollIntoViewIfNeeded();
      const exposedPoint = await abdomen.evaluate(element => {
        const bounds = element.getBoundingClientRect();
        const insets = [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9, 0.05, 0.95];
        for (const vertical of insets) {
          for (const horizontal of insets) {
            const x = bounds.left + bounds.width * horizontal;
            const y = bounds.top + bounds.height * vertical;
            if (x < 1 || y < 1 || x >= innerWidth - 1 || y >= innerHeight - 1) continue;
            const hit = document.elementFromPoint(x, y);
            if (hit && element.contains(hit)) return { x, y };
          }
        }
        throw new Error('No exposed abdomen point was found inside the specimen viewport');
      });
      const frameBounds = await iframe.boundingBox();
      if (!frameBounds) throw new Error('The specimen iframe is not visible');
      await page.mouse.move(frameBounds.x + exposedPoint.x, frameBounds.y + exposedPoint.y);
      await expect.poll(() => abdomen.evaluate(element => element.matches(':hover'))).toBe(true);
      await expect.poll(async () => matches((await paint(abdomen, '::before')).background, host.highlight), {
        message: `${palette} hover highlight uses the spider accent`,
      }).toBe(true);
      await page.mouse.move(1, 1);
      await expect.poll(async () => matches((await paint(abdomen, '::before')).background, translucentInk)).toBe(true);

      // Sample the actual CSS pulse at its highlight plateau while the GSAP
      // choreography remains paused. Its timing is exercised in the motion story.
      await body.evaluate(element => element.classList.add('glow'));
      await abdomen.evaluate(element => {
        const animation = element.getAnimations({ subtree: true }).find(candidate => {
          const effect = candidate.effect as KeyframeEffect;
          return candidate instanceof CSSAnimation && candidate.animationName === 'specimen-pulse'
            && effect.target === element && effect.pseudoElement === '::before';
        });
        if (!animation) throw new Error('The abdomen pulse animation is missing');
        const timing = (animation.effect as KeyframeEffect).getTiming();
        animation.pause();
        animation.currentTime = Number(timing.delay) + Number(timing.duration) * 0.35;
      });
      await expect.poll(async () => matches((await paint(abdomen, '::before')).background, host.highlight), {
        message: `${palette} pulse highlight uses the spider accent`,
      }).toBe(true);
      await body.evaluate(element => element.classList.remove('glow'));
      await expect.poll(async () => matches((await paint(abdomen, '::before')).background, translucentInk)).toBe(true);
      await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'paused');
      expect(await geometry()).toEqual(pausedGeometry);
      if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') {
        await testInfo.attach(`${palette} tarantula palette`, {
          body: await page.locator('.hero-specimen').screenshot({ animations: 'disabled' }),
          contentType: 'image/png',
        });
      }
    });
  }

  await test.step('reloading the isolated artwork reapplies the active Night palette', async () => {
    const host = await paint(specimen);
    await Promise.all([
      page.waitForEvent('framenavigated', { predicate: next => next.url().includes('?specimen=tarantula') }),
      iframe.evaluate(element => (element as HTMLIFrameElement).contentWindow!.location.reload()),
    ]);
    await expect(frame.locator('html')).toHaveAttribute('data-creature-motion', 'paused');
    await expect.poll(async () => (await paint(frame.locator('html'))).colorScheme).toBe(host.colorScheme);
    await expect.poll(async () => {
      const actual = await paint(abdomen);
      return matches(actual.background, [...host.ink.slice(0, 3), Math.round(host.ink[3] * 0.5)])
        && matches(actual.border, host.ink);
    }).toBe(true);
  });

  await test.step('the moth retains a transparent iframe over its dark panel in Night', async () => {
    const moth = page.locator('[data-creature="moth"]');
    await moth.scrollIntoViewIfNeeded();
    const mothFrame = moth.frameLocator('iframe');
    await expect(mothFrame.locator('.moth')).toBeVisible();
    expect((await paint(moth.locator('iframe'))).colorScheme).toBe('dark');
    expect((await paint(mothFrame.locator('html'))).colorScheme).toBe('dark');
    expect((await paint(mothFrame.locator('html'))).background[3]).toBe(0);
    expect((await paint(moth)).background).toEqual([25, 26, 30, 255]);
  });
});

test('2019 archive keeps its original white translucent tarantula', async ({ page }) => {
  await page.goto('/2019/');
  await expect(page.getByLabel('Portfolio archive')).toContainText('2019 portfolio');
  const abdomen = page.locator('.x-abdomen');
  await expect(abdomen).toBeAttached();
  const original = await paint(abdomen);
  expect(matches(original.background, [255, 255, 255, Math.round(255 * 0.625)])).toBe(true);
  expect(original.border).toEqual([255, 255, 255, 255]);
  expect((await paint(abdomen, '::after')).opacity).toBe(0.5);
  expect((await paint(page.locator('.x-cephalothorax'), '::after')).opacity).toBe(1);
  expect((await paint(page.locator('.x-leg--background .x-femur').first(), '::after')).opacity).toBe(0.25);
  await expect(page.locator('.specimen-canvas')).toHaveCount(0);
});
