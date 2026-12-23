import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Needs a build with NEXT_PUBLIC_DESIGN_PREVIEW=1; skipped for the normal site. */
const designOf = (page: Page) => page.evaluate(() => document.documentElement.dataset.design);

test.beforeEach(async ({ page }) => {
  await page.goto("/tr");
  test.skip(!(await designOf(page)), "design preview is off");
});

test("Architecture is the default; switching keeps the URL and copy, and is remembered", async ({ page }) => {
  expect(await designOf(page)).toBe("architecture");
  const heading = await page.locator("h1").innerText();
  await page.getByRole("button", { name: "Obsidian", exact: true }).click();
  await expect(page.locator(".os canvas")).toBeVisible({ timeout: 15000 });
  expect(new URL(page.url()).pathname).toBe("/tr");
  expect(await page.locator("h1").innerText()).toBe(heading);
  await expect(page.locator("h1")).toHaveCount(1);
  await page.reload();
  expect(await designOf(page)).toBe("obsidian");
  await expect(page.locator(".os canvas")).toBeVisible({ timeout: 15000 });
});

test("Architecture never downloads the 3D studio", async ({ page }) => {
  await page.waitForTimeout(1000);
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("a plate opens flat and Escape returns it", async ({ page }) => {
  const plate = page.locator(".as-layer").first();
  await plate.focus();
  await page.keyboard.press("Enter");
  await expect(plate).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(plate).toHaveAttribute("aria-pressed", "false");
});

test("Obsidian menu holds every navigation link and closes when the design changes", async ({ page }) => {
  const links = await page.locator(".desktop-nav a").evaluateAll((all) => all.map((a) => a.getAttribute("href")));
  await page.getByRole("button", { name: "Obsidian", exact: true }).click();
  await page.locator(".menu-toggle").click();
  expect(await page.locator("#mobile-menu nav a").evaluateAll((all) => all.map((a) => a.getAttribute("href")))).toEqual(links);
  await page.getByRole("button", { name: "Architecture", exact: true }).click();
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
});

for (const design of ["architecture", "architecture-b", "obsidian"])
  for (const width of [390, 1440])
    test(`${design} at ${width}px: accessible, no sideways scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate((d) => {
        localStorage.setItem("mk-design", d.split("-")[0]);
        localStorage.setItem("mk-palette", d.endsWith("-b") ? "b" : "a");
      }, design);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload();
      await page.waitForTimeout(800);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).include(".dh").include(".site-header").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });
