import { existsSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { applicationVisuals, productPlates, solutionStills, storyVisuals } from "../content/home-visuals";
import { products } from "../content/products";

const designOf = (page: Page) => page.evaluate(() => document.documentElement.dataset.design);

test.beforeEach(async ({ page }) => {
  await page.goto("/tr");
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

for (const design of ["architecture", "obsidian"])
  for (const width of [390, 1024, 1440])
    test(`${design} at ${width}px: accessible, no sideways scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate((d) => localStorage.setItem("mk-design", d), design);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload();
      await page.waitForTimeout(800);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });

test("both designs show the same sections, products and stories in the same order", async ({ page }) => {
  const read = () =>
    page.evaluate(() => Array.from(document.querySelectorAll("main h2, main h3")).map((heading) => heading.textContent));
  const architecture = await read();
  await expect(page.locator(".hp-item")).toHaveCount(products.length);
  await page.getByRole("button", { name: "Obsidian", exact: true }).click();
  expect(await read()).toEqual(architecture);
  // Only the pictures of the active design are shown.
  await expect(page.locator(".hs-still").first()).toBeVisible();
  await expect(page.locator(".hs-plates").first()).toBeHidden();
});

test("every home picture exists", () => {
  const files = [
    ...Object.values(storyVisuals).flatMap(({ plates, still }) => [...plates, still]),
    ...Object.values(productPlates),
    ...Object.values(applicationVisuals).flatMap(({ plate, still }) => [plate, still]),
    ...Object.values(solutionStills).map((src) => ({ src })),
  ];
  for (const { src } of files) expect(existsSync(join("public", src)), src).toBe(true);
});

const subpages = [
  "/tr/cozumler", "/tr/cozumler/web-tasarim", "/tr/calismalar", "/tr/calismalar/saha-santiye", "/tr/mk-ops", "/tr/mk-pati",
  "/tr/mk-ops/proje-yonetim-yazilimi", "/tr/iletisim", "/tr/ucretsiz-kaynaklar", "/tr/ucretsiz-kaynaklar/ucretsiz-puantaj-programi",
  "/tr/demolar", "/tr/demolar/musty-music", "/tr/hizmet-bolgeleri", "/tr/bolu-web-tasarim", "/tr/yasal/gizlilik", "/en/solutions", "/en/contact",
];
for (const design of ["architecture", "obsidian"])
  for (const part of [0, 1])
    test(`${design}: subpages ${part + 1}/2 are accessible and fit every width`, async ({ page }) => {
      test.setTimeout(120000);
      await page.evaluate((d) => localStorage.setItem("mk-design", d), design);
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const path of subpages.filter((_, i) => i % 2 === part)) {
        await page.goto(path);
        for (const width of [360, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} at ${width}`).toBeLessThanOrEqual(0);
        }
        await expect(page.locator("h1"), path).toHaveCount(1);
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target).join(", ")}`), path).toEqual([]);
      }
    });
