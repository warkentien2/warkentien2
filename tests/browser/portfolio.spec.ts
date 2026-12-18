import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const slugs = ["design-systems", "frontend-performance", "data-visualization", "creative-engineering"];
for (const locale of ["en", "pt-BR"]) {
  for (const path of [...slugs.map(slug => `work/${slug}/`), "workbench/"]) {
    test(`${locale}/${path} exports, refreshes, and passes axe`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      expect((await page.goto(`/${locale}/${path}`))?.status()).toBe(200);
      expect((await page.reload())?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}


const chartEvidence = {
  en: {
    heroCaption: "Independent demonstration · Sample data",
    scope: "They are not captures of Apple software.",
  },
  "pt-BR": {
    heroCaption: "Demonstração independente · Dados de exemplo",
    scope: "Não são imagens de um produto da Apple.",
  },
};
for (const [locale, copy] of Object.entries(chartEvidence)) {
  test(`${locale} chart case shows real reconstruction screenshots and keeps the live example`, async ({ page }) => {
    await page.goto(`/${locale}/work/data-visualization/`);
    const hero = page.locator('article > [data-artwork="demo"]');
    await expect(hero.locator("figcaption")).toHaveText(copy.heroCaption);
    await expect(hero.locator("img")).toHaveAttribute("src", "/images/chart-dual-axis-1280.webp");
    await expect(page.getByText(copy.scope, { exact: false })).toBeVisible();

    const examples = page.locator(".chart-screenshots img");
    await expect(examples).toHaveCount(2);
    await expect(examples.nth(0)).toHaveAttribute("src", "/images/chart-synchronized-960.webp");
    await expect(examples.nth(1)).toHaveAttribute("src", "/images/chart-mobile-480.webp");
    for (const img of [hero.locator("img"), ...await examples.all()]) {
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute("alt", /\S/);
      await expect.poll(() => img.evaluate((el: HTMLImageElement) =>
        el.complete && el.naturalWidth > 0 && Math.abs(el.naturalWidth / el.naturalHeight - Number(el.getAttribute("width")) / Number(el.getAttribute("height"))) < 0.01
      )).toBe(true);
    }
    await expect(page.locator("[data-chart-demo]")).toBeVisible();
  });
}

test("six selected work cards show actual projects, filter, and expand by keyboard", { tag: "@journey" }, async ({ page }, testInfo) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("[data-tile]")).toHaveCount(6);
  expect(await page.locator("[data-tile]").evaluateAll(cards => cards.filter(card => card.scrollHeight > card.clientHeight + 2).map(card => card.getAttribute("data-tile")))).toEqual([]);
  await expect(page.locator(".tile img")).toHaveCount(6);
  for (const img of await page.locator(".tile img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
    expect(await img.getAttribute("src")).toMatch(/^\/images\//);
  }
  await expect(page.locator('[data-tile="impossible"]')).toContainText("Original work");
  await expect(page.locator('[data-tile="systems"]')).toContainText("Concept illustration");
  await expect(page.locator('[data-tile="data"]')).toContainText("Demo screenshot");
  await expect(page.getByRole("link", { name: "Play Desert Racer", exact: false })).toHaveAttribute("href", /^https:\/\/000699350\.deployed\.codepen\.website\//);
  await expect(page.getByRole("link", { name: "Play Curious Geckos", exact: false })).toHaveAttribute("href", "https://codepen.io/warkentien2/full/jOJJwEp");
  await page.getByRole("button", { name: "Case studies (3)", exact: true }).click();
  await expect(page.locator("[data-tile]")).toHaveCount(3);
  for (const title of ["A new system. A running product.", "The right image for the screen."]) {
    await test.step(`Inspect ${title} and return to its card`, async () => {
      const trigger = page.getByRole("link", { name: title, exact: true });
      await trigger.focus(); await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("heading", { name: title, exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Close expanded card", exact: true })).toBeFocused();
      expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
      if (process.env.PORTFOLIO_EVIDENCE_MODE === "ux") await testInfo.attach(title, { body: await page.screenshot({ animations: "disabled" }), contentType: "image/png" });
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible(); await expect(trigger).toBeFocused();
    });
  }
  await page.getByRole("button", { name: "All work (6)", exact: true }).click();
  await page.getByRole("link", { name: "Desert Racer", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "Desert Racer", exact: true })).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("link", { name: "Read the breakdown", exact: false })).toHaveAttribute("href", /desert-racer/);
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Help the next engineer.", exact: true }).click();
  const workbench = page.locator("#expanded-workbench");
  await workbench.getByRole("radio", { name: "Spacious", exact: true }).check();
  await expect(workbench.locator("pre")).toContainText("--demo-space: 2rem");
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Keep charts and numbers together.", exact: true }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Read full case study", exact: false }).click();
  await expect(page).toHaveURL(/\/en\/work\/data-visualization\//); await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Keep charts and numbers together.");
});

test("workbench starts in Kinetic Swiss and keeps a chosen palette", async ({ page, browser, baseURL }) => {
  // With JavaScript disabled this verifies the actual initial exported HTML and CSS,
  // before hydration or the effect that restores a saved preference.
  const initial = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const unhydrated = await initial.newPage();
  await unhydrated.goto("/");
  await expect(unhydrated.locator(".portfolio-app")).toHaveAttribute("data-palette", "swiss");
  await expect(unhydrated.getByLabel("Color palette").first()).toHaveValue("swiss");
  await unhydrated.goto("/en/workbench/");
  await expect(unhydrated.locator(".portfolio-app")).toHaveAttribute("data-palette", "swiss");
  const initialWorkbench = unhydrated.locator("#workbench");
  await expect(initialWorkbench.getByLabel("Color palette")).toHaveValue("swiss");
  await expect(initialWorkbench.locator("pre")).toContainText('[data-palette="swiss"]');
  await expect(initialWorkbench.locator(".workbench-grid")).toHaveCSS("background-color", "rgb(255, 254, 249)");
  await initial.close();

  await page.goto("/");
  await page.getByRole("link", { name: "Help the next engineer.", exact: true }).click();
  const workbench = page.locator("#expanded-workbench");
  await expect(workbench.getByLabel("Color palette")).toHaveValue("swiss");
  await expect(workbench.locator("pre")).toContainText('[data-palette="swiss"]');
  await workbench.getByLabel("Color palette").selectOption("paper");
  await expect(page.locator(".portfolio-app")).toHaveAttribute("data-palette", "paper");
  await expect(workbench.locator("pre")).toContainText('[data-palette="paper"]');
  await page.reload();
  await expect(page.locator(".portfolio-app")).toHaveAttribute("data-palette", "paper");
  await page.getByRole("link", { name: "Help the next engineer.", exact: true }).click();
  await expect(page.locator("#expanded-workbench").getByLabel("Color palette")).toHaveValue("paper");
});

test("palettes preserve card layouts and workbench controls update real components", { tag: "@journey" }, async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const first = page.locator('[data-tile="systems"]');
  const geometry = () => page.locator("[data-tile]").evaluateAll(elements => elements.map(element => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + scrollX, y: y + scrollY, width, height };
  }));
  const baseline = await geometry();
  const gap = await page.locator(".tile-grid").evaluate(element => getComputedStyle(element).gap);
  const backgrounds: string[] = [];
  for (const palette of ["swiss", "paper", "cobalt", "night"]) {
    await page.getByLabel("Color palette").first().selectOption(palette);
    await expect(page.locator(".portfolio-app")).toHaveAttribute("data-palette", palette);
    expect(await geometry()).toEqual(baseline); await expect(page.locator(".tile-grid")).toHaveCSS("gap", gap);
    backgrounds.push(await first.evaluate(element => getComputedStyle(element).backgroundColor));
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
    if (process.env.PORTFOLIO_EVIDENCE_MODE === "ux") { await first.scrollIntoViewIfNeeded(); await testInfo.attach(`${palette} palette`, { body: await page.screenshot({ animations: "disabled" }), contentType: "image/png" }); }
  }
  expect(new Set(backgrounds).size).toBe(4);
  await page.reload(); await expect(page.locator(".portfolio-app")).toHaveAttribute("data-palette", "night");
  await page.getByRole("link", { name: "Try the workbench", exact: false }).click();
  await expect(page).toHaveURL(/\/en\/workbench\//);
  const workbench = page.locator("#workbench");
  await workbench.getByRole("radio", { name: "Spacious", exact: true }).check();
  await expect(workbench.locator("pre")).toContainText("--demo-space: 2rem");
  await workbench.getByRole("radio", { name: "Outline", exact: true }).check();
  await workbench.getByRole("checkbox", { name: "Show focus guide" }).check();
  const action = workbench.getByRole("button", { name: "Try this interaction" }); await action.click();
  await expect(action).toHaveAttribute("aria-pressed", "true"); await expect(workbench.getByRole("status")).toHaveText("Interaction active");
  if (process.env.PORTFOLIO_EVIDENCE_MODE === "ux") await testInfo.attach("Night palette and spacious workbench", { body: await page.screenshot({ animations: "disabled" }), contentType: "image/png" });
});

test("narrow layouts and reduced motion remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 }); await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/pt-BR/"); await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("[data-tile]")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(await page.locator('.hero-title-line').evaluateAll(lines => lines.every(line => {
    const range = document.createRange(); range.selectNodeContents(line);
    return range.getBoundingClientRect().right <= line.getBoundingClientRect().right + 1;
  }))).toBe(true);
  await expect(page.locator('[data-creature="tarantula"]')).toHaveAttribute("data-playing", "false");
  await page.getByRole("link", { name: "Desert Racer", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await page.getByRole("dialog").evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  await page.keyboard.press("Escape");
});

test("homepage presents identity and teaching while résumé remains a private request", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero")).toContainText("Staff UI Engineer");
  await expect(page.locator(".hero")).toContainText("Bridging Design and Engineering.");
  for (const text of ["250+", "5,000+", "mathematics, statistics and English"]) await expect(page.locator("#teaching")).toContainText(text);
  await expect(page.locator(".philosophy-section")).toContainText("design’s intended value");
  await expect(page.locator("header").getByRole("button", { name: "Request résumé" })).toBeVisible();
  await expect(page.locator('[popover] a[href="mailto:philip@warkentien2.com?subject=R%C3%A9sum%C3%A9%20request"]')).toHaveCount(2);
  await expect(page.locator('a[href$=".pdf"], a[href="/projects/"], a[download]')).toHaveCount(0);
  await expect(page.locator(".story-experience")).toContainText("12+");
});

for (const [path, next] of [["/", "Next student feedback"], ["/pt-BR/", "Próximos depoimentos"]]) {
  test(`student feedback at ${path} supports paging and keyboard navigation`, { tag: "@journey" }, async ({ page, isMobile }, testInfo) => {
    await page.goto(`${path}#teaching`);
    const feedback = page.locator(".student-feedback");
    const track = feedback.locator("#feedback-track");
    const quotes = track.locator('blockquote[lang="en"]');
    const pages = isMobile ? 9 : 3;
    const status = feedback.getByRole("status");
    await expect(quotes).toHaveCount(9);
    await expect(status).toHaveText(`1 / ${pages}`);
    await feedback.scrollIntoViewIfNeeded();
    await expect(quotes.first()).toBeInViewport();
    await expect(quotes.nth(isMobile ? 1 : 3)).not.toBeInViewport();
    await expect(feedback.getByRole("link")).toHaveAttribute("href", "/2019/#mentoring");
    await feedback.getByRole("button", { name: next }).click();
    await expect(status).toHaveText(`2 / ${pages}`);
    await expect(quotes.nth(isMobile ? 1 : 3)).toBeInViewport({ ratio: 0.99 });
    await track.press("ArrowLeft");
    await expect(status).toHaveText(`1 / ${pages}`);
    await feedback.getByRole("button", { name: path === "/" ? "Previous student feedback" : "Depoimentos anteriores" }).click();
    await expect(status).toHaveText(`${pages} / ${pages}`);
    await expect(quotes.last()).toBeInViewport({ ratio: 0.99 });
    await track.press("ArrowRight");
    await expect(status).toHaveText(`1 / ${pages}`);
    await expect(quotes.first()).toBeInViewport();
    if (process.env.PORTFOLIO_EVIDENCE_MODE === "ux") {
      await testInfo.attach("Student feedback", { body: await feedback.screenshot(), contentType: "image/png" });
    }
    expect((await new AxeBuilder({ page }).include("#teaching").analyze()).violations).toEqual([]);
  });
}

test("student feedback respects reduced motion, explicit play and pause", async ({ page, isMobile }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#teaching");
  const feedback = page.locator(".student-feedback");
  await feedback.scrollIntoViewIfNeeded();
  const status = feedback.getByRole("status");
  const play = feedback.getByRole("button", { name: "Play slideshow" });
  const pause = feedback.getByRole("button", { name: "Pause slideshow" });
  await expect(play).toBeVisible();
  await page.clock.fastForward(20000);
  await expect(status).toHaveText(/^1 \//);
  await play.click();
  await expect(pause).toBeVisible();
  await page.clock.fastForward(20000);
  await expect(status).toHaveText(/^2 \//);
  await pause.click();
  await page.clock.fastForward(20000);
  await expect(status).toHaveText(/^2 \//);
  await expect(feedback.locator("figure").nth(isMobile ? 1 : 5)).toBeInViewport({ ratio: 0.99 });
});

test("student feedback rotates automatically and stops on keyboard focus", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#teaching");
  const feedback = page.locator(".student-feedback");
  await feedback.scrollIntoViewIfNeeded();
  const status = feedback.getByRole("status");
  await expect(status).toHaveAttribute("aria-live", "off");
  await page.clock.fastForward(20000);
  await expect(status).toHaveText(/^2 \//);
  await feedback.locator("#feedback-track").focus();
  await expect(feedback.getByRole("button", { name: "Play slideshow" })).toBeVisible();
  await page.clock.fastForward(20000);
  await expect(status).toHaveText(/^2 \//);
});
