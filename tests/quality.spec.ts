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
    await expect(page.getByRole("button", { name: design, exact: false }).first()).toHaveAttribute("aria-pressed", "true");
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

test("the Obsidian home page keeps its layout still on a phone while the 3D stage loads", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("mk-design", "obsidian");
    const w = window as unknown as { shift: number };
    w.shift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) w.shift += (entry as unknown as { value: number }).value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/tr");
  await expect(page.locator(".os canvas")).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.1);
});

test("without WebGL the Obsidian still image never covers the heading, copy or controls", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("mk-design", "obsidian");
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  for (const [width, height] of [[390, 844], [1024, 768], [1200, 900], [1440, 900], [1920, 1080], [1366, 640]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/tr");
    await expect(page.locator(".os-fallback")).toBeVisible();
    const products = page.locator(".ds-products button");
    for (let i = 0; i < (await products.count()); i++) {
      await products.nth(i).click();
      await page.waitForFunction(() => {
        const image = document.querySelector<HTMLImageElement>(".os-fallback")!;
        return image.complete && image.naturalWidth > 0;
      });
      const covered = await page.evaluate(() => {
        const image = document.querySelector(".os-fallback")!.getBoundingClientRect();
        return [...document.querySelectorAll(".dh h1, .dh-copy > p, .dh-actions a, .ds-products button, .ds-needs button, .ds-arrows button")]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.left < image.right && box.right > image.left && box.top < image.bottom && box.bottom > image.top;
          })
          .map((el) => el.textContent);
      });
      expect(covered, `${width}x${height} product ${i}`).toEqual([]);
      expect((await page.locator(".os-fallback").boundingBox())!.height, `${width}x${height} product ${i}`).toBeGreaterThan(80);
    }
  }
});
