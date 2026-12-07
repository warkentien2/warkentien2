import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const linkedIn = "https://www.linkedin.com/in/warkentien2/";
const email = "mailto:philip@warkentien2.com?subject=R%C3%A9sum%C3%A9%20request";

test("résumé contact choices work from header and hero with keyboard dismissal", { tag: "@resume-contact" }, async ({ page }, testInfo) => {
  await page.goto("/");
  const headerTrigger = page.locator(".header-tools").getByRole("button", { name: "Request résumé" });
  await headerTrigger.focus();
  await page.keyboard.press("Enter");
  const choices = page.getByRole("dialog", { name: "Request my résumé" });
  await expect(choices).toBeVisible();
  await expect(choices.getByRole("link", { name: "Email me" })).toHaveAttribute("href", email);
  await expect(choices.getByRole("link", { name: "Email me" })).toBeFocused();
  const message = choices.getByRole("link", { name: /DM me on LinkedIn/ });
  await expect(message).toHaveAttribute("href", linkedIn);
  await expect(message).toHaveAttribute("target", "_blank");
  await page.keyboard.press("Tab");
  await expect(message).toBeFocused();
  const accessibility = await new AxeBuilder({ page }).include('[popover]:popover-open').withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(accessibility.violations).toEqual([]);
  if (process.env.PORTFOLIO_EVIDENCE_MODE === "ux") await testInfo.attach("Résumé request offers email and LinkedIn", { body: await page.screenshot({ animations: "disabled" }), contentType: "image/png" });
  await page.keyboard.press("Escape");
  await expect(choices).not.toBeVisible();
  await expect(headerTrigger).toBeFocused();

  const heroTrigger = page.locator(".hero-actions").getByRole("button", { name: "Request résumé" });
  await heroTrigger.click();
  await expect(choices).toBeVisible();
  await expect(choices.getByRole("link", { name: /DM me on LinkedIn/ })).toHaveAttribute("href", linkedIn);
  await choices.getByRole("button", { name: "Close", exact: true }).click();
  await expect(choices).not.toBeVisible();
  await expect(heroTrigger).toBeFocused();
});

test("résumé choices remain localized, usable without JavaScript and within a narrow viewport", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/pt-BR/`);
    const trigger = page.locator(".header-tools").getByRole("button", { name: "Solicitar currículo" });
    await trigger.click();
    const choices = page.getByRole("dialog", { name: "Solicitar meu currículo" });
    await expect(choices).toBeVisible();
    await expect(choices.getByRole("link", { name: "Enviar e-mail" })).toHaveAttribute("href", email);
    await expect(choices.getByRole("link", { name: /Me chame no LinkedIn/ })).toHaveAttribute("href", linkedIn);
    expect(await choices.evaluate(element => {
      const bounds = element.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= window.innerWidth && element.scrollWidth <= element.clientWidth;
    })).toBe(true);
    await choices.getByRole("button", { name: "Fechar", exact: true }).click();
    await expect(choices).not.toBeVisible();
    await expect(trigger).toBeFocused();
  } finally { await context.close(); }
});
