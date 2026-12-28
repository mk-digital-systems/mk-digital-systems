import { existsSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { applicationVisuals, productPlates, solutionStills, storyVisuals } from "../content/home-visuals";

const designOf = (page: Page) => page.evaluate(() => document.documentElement.dataset.design);

test.beforeEach(async ({ page }) => {
  await page.goto("/tr/iletisim");
});

test("Atlas is the default; the viewfinder button keeps the address and copy, and is remembered", async ({ page }) => {
  expect(await designOf(page)).toBe("architecture");
  const heading = await page.locator("h1").innerText();
  await page.getByRole("button", { name: "Kadraj’a geç" }).click();
  expect(await designOf(page)).toBe("obsidian");
  expect(new URL(page.url()).pathname).toBe("/tr/iletisim");
  expect((await page.locator("h1").innerText()).toLocaleLowerCase("tr")).toBe(heading.toLocaleLowerCase("tr"));
  await page.reload();
  expect(await designOf(page)).toBe("obsidian");
  // The home page looks the same for everybody; Atlas and Kadraj go by their address; the choice for the other pages stays.
  await page.goto("/tr");
  await expect(page.locator(".hm")).toBeVisible();
  expect(await designOf(page)).toBe("architecture");
  await page.goto("/tr/atlas");
  expect(await designOf(page)).toBe("architecture");
  await page.goto("/tr/iletisim");
  expect(await designOf(page)).toBe("obsidian");
});

test("the Kadraj menu holds every navigation link", async ({ page }) => {
  const links = await page.locator(".desktop-nav a").evaluateAll((all) => all.map((a) => a.getAttribute("href")));
  await page.getByRole("button", { name: "Kadraj’a geç" }).click();
  await page.locator(".menu-toggle").click();
  expect(await page.locator("#mobile-menu nav a").evaluateAll((all) => all.map((a) => a.getAttribute("href")))).toEqual(links);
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
