import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { resourcePages, resourcePageLocales } from "../content/free-resource-pages";
import { freeResources } from "../content/free-resources";
import { localPath } from "./paths";

const origin = "http://localhost:3000";

test("every free resource SEO page renders its copy, CTA, canonical, hreflang and structured data", async ({ page }) => {
  for (const entry of resourcePages) {
    const resource = freeResources.find((item) => item.id === entry.resourceId)!;
    for (const locale of resourcePageLocales) {
      const copy = entry.copy[locale];
      const path = localPath(locale, entry.route);
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page).toHaveTitle(copy.meta.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", copy.meta.description);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(copy.title);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${origin}${path}`);
      for (const other of resourcePageLocales) await expect(page.locator(`link[rel="alternate"][hreflang="${other}"]`)).toHaveAttribute("href", `${origin}${localPath(other, entry.route)}`);
      await expect(page.locator('link[rel="alternate"][hreflang="de"]')).toHaveCount(0);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", `${origin}${localPath("tr", entry.route)}`);
      // Open application links point at the real app, on the page and in the closing call to action.
      const open = page.getByRole("link", { name: locale === "tr" ? "Uygulamayı Aç" : "Open Application" });
      await expect(open).toHaveCount(2);
      await expect(open.first()).toHaveAttribute("href", resource.openUrl!);
      for (const item of copy.faq) await expect(page.getByRole("heading", { level: 3, name: item.q })).toBeVisible();
      const graph = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!)["@graph"] as { "@type": string; [key: string]: unknown }[];
      const types = graph.map((node) => node["@type"]);
      expect(types).toEqual(expect.arrayContaining(["WebPage", "BreadcrumbList", "SoftwareApplication", "FAQPage", "Organization", "WebSite"]));
      const app = graph.find((node) => node["@type"] === "SoftwareApplication")!;
      expect(app).toMatchObject({ name: resource.name, isAccessibleForFree: true, offers: { price: "0" }, url: `${origin}${resource.openUrl}` });
      expect((graph.find((node) => node["@type"] === "FAQPage")!.mainEntity as unknown[]).length).toBe(copy.faq.length);
      // Related links go to the other two pages in the same language.
      for (const other of resourcePages.filter((item) => item.id !== entry.id)) {
        await expect(page.locator(`a[href="${localPath(locale, other.route)}"]`).first()).toBeVisible();
      }
    }
    for (const locale of ["de", "fr"] as const) {
      const response = await page.goto(`/${locale}${entry.route}`);
      expect(response?.status(), `${locale} ${entry.route}`).toBe(404);
    }
  }
});

test("catalogue cards link to the SEO pages and the language switcher keeps the page", async ({ page }) => {
  await page.goto("/tr/ucretsiz-kaynaklar");
  for (const entry of resourcePages) await expect(page.locator(`#resource-results a[href="${localPath("tr", entry.route)}"]`)).toHaveText("Ayrıntılar ve kullanım");
  await page.goto("/de/free-resources");
  await expect(page.getByRole("link", { name: "Details", exact: true })).toHaveCount(0);
  const excel = resourcePages.find((entry) => entry.id === "excel-pdf")!;
  await page.goto(localPath("tr", excel.route));
  await expect(page.locator('.desktop-nav a[aria-current="page"]')).toHaveText("Ücretsiz Kaynaklar");
  await expect(page.locator('.language-options a[hreflang="en"]')).toHaveAttribute("href", localPath("en", excel.route));
  await expect(page.locator('.language-options a[hreflang="de"]')).toHaveAttribute("href", localPath("de", "/free-resources"));
  // The old English-slug Turkish URL is permanently redirected.
  const old = await page.request.get(`/tr${excel.route}`, { maxRedirects: 0 });
  expect(old.status()).toBe(301);
  expect(old.headers().location).toContain(localPath("tr", excel.route));
});

test("free resource SEO pages are accessible and fit narrow screens", async ({ page }) => {
  for (const entry of resourcePages) {
    await page.goto(localPath("tr", entry.route));
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) }))).toEqual([]);
    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${entry.id} at ${width}`).toBe(true);
    }
    await page.setViewportSize({ width: 1280, height: 900 });
  }
  await page.goto(localPath("tr", resourcePages[0].route));
  await page.screenshot({ path: "artifacts/qa/resource-page-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "artifacts/qa/resource-page-mobile.png", fullPage: true });
});
