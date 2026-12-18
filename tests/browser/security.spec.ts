import { test, expect, type Page } from "@playwright/test";

declare global {
  interface Window {
    __portfolioPolicyViolations: { directive: string; blockedURI: string }[];
    __untrustedInlineExecuted?: boolean;
  }
}

async function observePolicy(page: Page) {
  await page.addInitScript(() => {
    window.__portfolioPolicyViolations = [];
    window.addEventListener("securitypolicyviolation", (event) => {
      window.__portfolioPolicyViolations.push({
        directive: event.effectiveDirective,
        blockedURI: event.blockedURI,
      });
    });
  });
}

test("modern CSP blocks injected scripts before any external request", { tag: "@security" }, async ({ page }) => {
  await observePolicy(page);
  const external = "https://blocked.example.invalid/untrusted.js";
  const externalRequests: string[] = [];
  await page.route(external, async (route) => {
    externalRequests.push(route.request().url());
    await route.abort();
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("html")).not.toHaveClass(/appearance-loading/);
  expect(await page.evaluate(() => window.__portfolioPolicyViolations)).toEqual([]);

  const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
  for (const directive of ["object-src 'none'", "base-uri 'none'", "form-action 'none'"]) {
    expect(policy).toContain(directive);
  }
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute("content", "no-referrer");

  await page.evaluate((url) => {
    const inline = document.createElement("script");
    inline.textContent = "window.__untrustedInlineExecuted = true;";
    document.head.append(inline);
    const remote = document.createElement("script");
    remote.src = url;
    document.head.append(remote);
  }, external);
  await expect.poll(() => page.evaluate(() => window.__portfolioPolicyViolations)).toEqual(
    expect.arrayContaining([
      { directive: "script-src-elem", blockedURI: "inline" },
      { directive: "script-src-elem", blockedURI: expect.stringMatching(/^https:\/\/blocked\.example\.invalid(?:\/untrusted\.js)?\/?$/) },
    ]),
  );
  expect(await page.evaluate(() => window.__untrustedInlineExecuted)).toBeUndefined();
  expect(externalRequests).toEqual([]);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("static CSP preserves hydration, palette choices, cards and Next links", { tag: "@security" }, async ({ page }) => {
  await observePolicy(page);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("html")).not.toHaveClass(/appearance-loading/);

  await page.getByLabel("Color palette").first().selectOption("paper");
  await expect(page.locator(".portfolio-app")).toHaveAttribute("data-palette", "paper");
  const card = page.getByRole("link", { name: "A new system. A running product.", exact: true });
  await card.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "A new system. A running product.", exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.__portfolioPolicyViolations)).toEqual([]);

  await dialog.getByRole("link", { name: "Read full case study", exact: false }).click();
  await expect(page).toHaveURL(/\/en\/work\/design-systems\//);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A new system. A running product.");
  await expect(page.locator(".portfolio-app")).toHaveAttribute("data-palette", "paper");
  expect(await page.evaluate(() => window.__portfolioPolicyViolations)).toEqual([]);

  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A new system. A running product.");
  await expect(page.locator(".portfolio-app")).toHaveAttribute("data-palette", "paper");
  expect(await page.evaluate(() => window.__portfolioPolicyViolations)).toEqual([]);
  expect(errors).toEqual([]);
});
