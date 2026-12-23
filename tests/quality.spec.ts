import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { designs } from "../lib/design";

/** [address, the same page in the other language]; Turkish-only pages open the English home page. */
const switches: [string, string][] = [
  ["/tr", "/en"],
  ["/tr/cozumler", "/en/solutions"],
  ["/tr/cozumler/web-tasarim", "/en/solutions/web-design"],
  ["/tr/calismalar", "/en/work"],
  ["/tr/calismalar/saha-santiye", "/en/work/saha-santiye"],
  ["/tr/iletisim", "/en/contact"],
  ["/tr/yasal/gizlilik", "/en/legal/privacy"],
  ["/tr/demolar", "/en/demos"],
  ["/tr/demolar/mavi-kafe", "/en/demos/mavi-kafe"],
  ["/tr/ucretsiz-kaynaklar", "/en/free-resources"],
  ["/tr/ucretsiz-kaynaklar/gelir-gider-tablosu", "/en/free-resources/income-expense-tracker"],
  ["/tr/hizmet-bolgeleri", "/en"],
  ["/tr/bolu-web-tasarim", "/en"],
  ["/tr/mk-ops", "/en"],
  ["/tr/mk-ops/saha-yonetimi", "/en"],
  ["/en/solutions/web-design", "/tr/cozumler/web-tasarim"],
  ["/en/work/saha-santiye", "/tr/calismalar/saha-santiye"],
  ["/en/legal/terms", "/tr/yasal/kosullar"],
];

test("the language switch opens the same page, never a 404, in the raw HTML and in the browser", async ({ page, request }) => {
  for (const [from, to] of switches) {
    const other = from.startsWith("/tr") ? "en" : "tr";
    const own = other === "en" ? "tr" : "en";
    const html = await (await request.get(from)).text();
    expect(html, from).not.toMatch(/href="[^"]*\[(area|topic|slug)\]/);
    await page.goto(from);
    for (const menu of [".language-options", ".footer-languages"]) {
      await expect(page.locator(`${menu} a[hreflang=${other}]`), from).toHaveAttribute("href", to);
      await expect(page.locator(`${menu} a[hreflang=${own}]`), from).toHaveAttribute("href", from);
    }
    expect((await request.get(to)).status(), to).toBe(200);
  }
});

test("the menu marks the current section on Turkish pages", async ({ page }) => {
  for (const [path, label] of [["/tr/cozumler", "Çözümler"], ["/tr/calismalar", "Çalışmalar"], ["/tr/iletisim", "İletişim"]]) {
    await page.goto(path);
    await expect(page.locator(".desktop-nav a[aria-current=page]"), path).toHaveText(label);
  }
});

test("unknown addresses show the site's own 404 in the right language and both designs", async ({ page }) => {
  const cases = [
    ["/tr/yok-boyle", "Bu sayfa taşınmış olabilir."],
    ["/tr/calismalar/yok", "Bu sayfa taşınmış olabilir."],
    ["/tr/mk-ops/yok", "Bu sayfa taşınmış olabilir."],
    ["/tr/a/b/c", "Bu sayfa taşınmış olabilir."],
    ["/en/nope", "This page has moved."],
    ["/en/mk-ops", "This page has moved."],
    ["/en/work/nope", "This page has moved."],
  ];
  for (const [path, title] of cases) {
    const response = await page.goto(path);
    expect(response!.status(), path).toBe(404);
    await expect(page.locator("h1"), path).toHaveText(title);
    await expect(page.locator("html")).toHaveAttribute("lang", path.slice(1, 3));
    await expect(page.locator(".site-header")).toBeVisible();
    await expect(page).toHaveTitle(new RegExp(title.replace(".", "\\.")));
    expect(await page.locator('meta[name="robots"][content*="noindex"]').count(), path).toBeGreaterThan(0);
  }
  for (const design of designs) {
    await page.evaluate((id) => localStorage.setItem("mk-design", id), design);
    await page.goto("/tr/yok-boyle");
    await expect(page.locator("html")).toHaveAttribute("data-design", design);
    await expect(page.locator(".design-switch")).toHaveText(design === "obsidian" ? "Atlas’a dön" : "Kadraj’a geç");
    expect((await new AxeBuilder({ page }).analyze()).violations, design).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("product and demo pages have one main landmark", async ({ page }) => {
  for (const path of ["/tr/mk-ops", "/tr/mk-ops/saha-yonetimi", "/tr/demolar", "/tr/demolar/mavi-kafe"]) {
    await page.goto(path);
    await expect(page.locator("main"), path).toHaveCount(1);
  }
});

test("both home pages keep their layout still while they load on a phone", async ({ browser }) => {
  for (const design of designs) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.addInitScript((d) => {
      localStorage.setItem("mk-design", d);
      const w = window as unknown as { shift: number };
      w.shift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) w.shift += (entry as unknown as { value: number }).value;
      }).observe({ type: "layout-shift", buffered: true });
    }, design);
    await page.goto("/tr");
    await expect(page.locator("#world-title")).toBeVisible();
    await page.waitForTimeout(2500);
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift), design).toBeLessThan(0.1);
    await page.close();
  }
});
