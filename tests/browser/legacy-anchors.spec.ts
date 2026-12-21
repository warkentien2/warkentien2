import { test, expect, type Page } from '@playwright/test';

const legacyLandmarks = [
  { hash: 'home', section: '.hero--portfolio' },
  { hash: 'about-me', section: '.story-section' },
  { hash: 'mentoring', section: '#teaching' },
  { hash: 'contact', section: '.contact-section' },
] as const;

const currentAnchors = [
  'main', 'home-heading', 'selected-work-heading', 'selected-work',
  'story-heading', 'philosophy-heading', 'teaching', 'teaching-heading',
  'feedback-heading', 'feedback-track', 'career-heading', 'contact', 'contact-heading',
];

async function expectLanding(page: Page, hash: string, section: string) {
  // Reload restores a pixel offset. Check and save the landing only after the
  // page and its web fonts have finished laying out the preceding sections.
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const target = page.locator(`#${hash}`);
  await expect(target).toHaveCount(1);
  await expect(page.locator(section)).toBeInViewport();
  // Native fragments align the target with the viewport, except near the page end.
  // Check the intended section's position as well, so an alias in the wrong place fails.
  await expect.poll(() => page.locator(section).evaluate(element => {
    const sectionTop = element.getBoundingClientRect().top + window.scrollY;
    const lastScrollPosition = document.documentElement.scrollHeight - window.innerHeight;
    return Math.abs(window.scrollY - Math.min(sectionTop, lastScrollPosition));
  })).toBeLessThanOrEqual(4);
}

test.use({ reducedMotion: 'reduce' });

for (const javaScriptEnabled of [true, false]) {
  test.describe(`legacy fragments with JavaScript ${javaScriptEnabled ? 'enabled' : 'disabled'}`, () => {
    test.use({ javaScriptEnabled });

    for (const path of ['/', '/en/', '/pt-BR/']) {
      test(`${path} reaches each original section directly and after reload`, async ({ page, baseURL }) => {
        for (const { hash, section } of legacyLandmarks) {
          // A fresh document exercises an incoming résumé/bookmark URL, not only a same-page jump.
          await page.goto('about:blank');
          await page.goto(`${path}#${hash}`, { waitUntil: 'domcontentloaded' });
          await expect(page).toHaveURL(`${baseURL}${path}#${hash}`);
          await expectLanding(page, hash, section);
          await page.reload({ waitUntil: 'domcontentloaded' });
          await expectLanding(page, hash, section);
        }

        for (const id of currentAnchors) await expect(page.locator(`#${id}`)).toHaveCount(1);
        for (const hash of ['main', 'selected-work', 'teaching']) {
          await page.goto(`${path}#${hash}`);
          await expectLanding(page, hash, `#${hash}`);
        }
      });
    }
  });
}

test('old résumé mentoring links land on the current teaching section', { tag: ['@legacy-anchors', '@journey'] }, async ({ page, baseURL }, testInfo) => {
  for (const path of ['/', '/me/', '/2026/en/']) {
    await test.step(`${path} retains the résumé query and mentoring fragment`, async () => {
      await page.goto('about:blank');
      await page.goto(`${path}?source=resume#mentoring`, { waitUntil: 'domcontentloaded' });
      await expect(page).toHaveURL(`${baseURL}/?source=resume#mentoring`);
      await expectLanding(page, 'mentoring', '#teaching');
      await expect(page.locator('#teaching-heading')).toBeInViewport();
      if (process.env.PORTFOLIO_EVIDENCE_MODE === 'ux') {
        await testInfo.attach(`${path} arrives at the teaching section`, {
          body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png',
        });
      }
    });
  }
});

test.describe('native bookmarks with cold fonts', () => {
  test.use({ javaScriptEnabled: false });
  test('the about bookmark stays aligned when fonts arrive separately on reload', async ({ page }) => {
    let reloading = false;
    await page.route('**/fonts/*.woff2', async route => {
      if (reloading) {
        const filename = new URL(route.request().url()).pathname.split('/').pop();
        const delay = filename === 'hanken-grotesk.woff2' ? 130 : filename === 'syne.woff2' ? 40 : 80;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      await route.continue();
    });
    await page.goto('/#about-me');
    await expectLanding(page, 'about-me', '.story-section');
    reloading = true;
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expectLanding(page, 'about-me', '.story-section');
  });
});
