import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { locales } from "../config/i18n";
import { getContent } from "../content/site";
import { briefTypes } from "../content/brief";
import { getHomeCopy } from "../content/home";
import { solutionIds, solutionRoutes, solutionShowcase } from "../content/solutions";
import { getWorldData } from "../components/worlds/data";
import { localPath } from "./paths";

const designs = ["architecture", "obsidian"] as const;
const open = async (page: Page, design: string, path: string) => {
  await page.addInitScript((d) => { if (!localStorage.getItem("mk-design")) localStorage.setItem("mk-design", d); }, design);
  await page.goto(path);
  await expect(page.locator(design === "obsidian" ? ".kd" : ".at")).toBeVisible();
};

test("home copy is proof, not promises: no testimonials, ratings, figures or commercial terms", () => {
  for (const locale of locales) {
    const copy = JSON.stringify({ ...getHomeCopy(locale), process: getContent(locale).process });
    expect(copy, locale).not.toMatch(
      /testimonial|müşteri yorumu|yıldız|memnuniyet|\d+\s?%|%\s?\d+|kaynak kod|hosting|barındırma|bakım|KDV|revizyon|garanti|teslim süresi|destek süresi|SLA|\biOS\b|App Store|Android|AZG/i,
    );
    expect(getHomeCopy(locale).founder.paragraphs.join(" "), locale).toMatch(/20/);
  }
});

for (const locale of locales)
  for (const design of designs)
    test(`${locale} ${design}: every section, text and link of the home page is there`, async ({ page }) => {
      const data = getWorldData(locale);
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await open(page, design, `/${locale}`);
      const world = page.locator(".world");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toContainText(data.hero.title);
      const text = ((await world.textContent()) ?? "").replace(/\s+/g, " ");
      const flat = (value: string) => value.replace(/\s+/g, " ");
      for (const product of data.products) expect(text).toContain(flat(product.name));
      const home = getHomeCopy(locale);
      for (const value of [
        home.selectedWorks.title, home.selectedWorks.description, home.solutions.title, home.solutions.description, home.founder.title, ...home.founder.paragraphs, home.founder.name,
        data.process.title, ...data.process.steps.flatMap((s) => [s.title, s.description]), ...home.faq.items.flatMap((i) => [i.question, i.answer]),
        data.pricing.title, data.pricing.disclaimer, home.finalCta.title, home.finalCta.text, ...data.solutions.items.flatMap((i) => [i.name, i.need, i.approach]),
        ...(data.works.apps ? [data.works.apps.title, data.works.portfolio!.title, data.works.demos!.title] : []),
      ]) expect(text).toContain(flat(value));
      for (const id of solutionIds) {
        await expect(world.locator(`.ws-explore[href="${localPath(locale, solutionRoutes[id])}"]`)).toHaveCount(1);
        await expect(world.locator(`.ws-example[href="${localPath(locale, "/work")}#${solutionShowcase[id].home}"]`)).toHaveCount(1);
      }
      const types = world.locator(".ws-types a");
      await expect(types).toHaveCount(briefTypes.length);
      for (const [i, type] of briefTypes.entries()) await expect(types.nth(i)).toHaveAttribute("href", `${localPath(locale, "/contact")}?type=${type}`);
      await expect(world).toContainText("iletisim@mk-digitalsystems.com");
      for (const route of ["/legal/privacy", "/legal/terms", "/free-resources"] as const) await expect(world.locator(`.ws-info a[href="${localPath(locale, route)}"]`)).toHaveCount(1);
      const graph = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap((s) => JSON.parse(s)["@graph"] ?? []);
      expect(graph.map((n: { "@type": string }) => n["@type"])).not.toContain("FAQPage");
      expect(errors).toEqual([]);
    });

test("the server sends the full text of the page, not only the script", async ({ request }) => {
  const html = await (await request.get("/tr")).text();
  for (const product of getWorldData("tr").products) expect(html).toContain(product.name);
  expect(html).toContain("20 yılı aşkın telekom");
  expect(html).toContain('href="/tr/calismalar/saha-santiye"');
});

test("the footer invitation stays on every other page", async ({ page }) => {
  for (const route of ["/work", "/solutions", "/contact"] as const) {
    await page.goto(localPath("tr", route));
    await expect(page.locator(".footer-invitation"), route).toHaveCount(1);
  }
});

test("Atlas: keys, wheel, small map and the address travel between the places", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, "architecture", "/tr");
  const at = page.locator(".at");
  await expect(at).toHaveAttribute("data-stop", "start");
  await page.waitForTimeout(400);
  await page.keyboard.press("ArrowRight");
  await expect(at).toHaveAttribute("data-stop", "mk-ops");
  await expect(page).toHaveURL(/\/tr#mk-ops$/);
  await expect(page.locator("#at-mk-ops")).toBeVisible();
  await page.mouse.move(500, 500);
  await page.mouse.wheel(0, 120);
  await expect(at).toHaveAttribute("data-stop", "mk-adisyon");
  await page.keyboard.press("Escape");
  await expect(at).toHaveAttribute("data-stop", "start");
  await page.goto("about:blank");
  await page.goto("/tr#sorular");
  await expect(at).toHaveAttribute("data-stop", "sorular");
  await page.locator(".ws-faq summary").first().click();
  await expect(page.locator(".ws-faq details[open] p")).toBeVisible();
  await page.locator(".home-brand").click();
  await expect(at).toHaveAttribute("data-stop", "start");
  await expect(page).toHaveURL(/\/tr$/);
});

test("Kadraj: the reel, scrolling and the price ring move the film", async ({ page }) => {
  const data = getWorldData("tr");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "obsidian", "/tr");
  await page.waitForTimeout(400);
  const reel = page.locator(".kd-reel button");
  for (const [i, id] of ["start", "mk-ops", "mk-adisyon", "mk-farm", "seckin", "calismalar", "cozumler", "kurucu", "surec", "fiyatlar", "sorular", "iletisim"].entries()) {
    await reel.nth(i).click();
    await expect(reel.nth(i)).toHaveAttribute("aria-current", "true");
    await expect(page.locator(".kd-shot").nth(i), id).toBeVisible();
    await expect(page.locator(".kd-shot").nth(i), id).not.toHaveAttribute("inert");
  }
  await reel.nth(9).click();
  await expect(page.locator(".kd-amount")).toHaveText(data.pricing.items[0].price!);
  await page.getByRole("button", { name: "Sonraki" }).click();
  await expect(page.locator(".kd-amount")).toHaveText(data.pricing.items[1].price!);
  await page.locator('.kd-strip button', { hasText: "Namehub" }).evaluate((b: HTMLButtonElement) => b.click());
  await expect(page.locator("#kd-pick")).toHaveText("Namehub");
});

test("the viewfinder carries the product to the other world and back, and the choice is remembered", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/tr");
  await expect(page.locator(".at")).toBeVisible();
  await page.waitForTimeout(2600);
  const glass = (await page.locator(".vf-glass").boundingBox())!;
  const island = (await page.locator('[data-island="mk-farm"] .at-name').boundingBox())!;
  await page.mouse.move(glass.x + 70, glass.y + 40);
  await page.mouse.down();
  await page.mouse.move(900, 400, { steps: 4 });
  await page.mouse.move(island.x + island.width / 2, island.y + island.height / 2, { steps: 8 });
  await page.waitForTimeout(300);
  await page.mouse.up();
  await expect(page).toHaveURL(/\/tr#mk-farm$/);
  await expect(page.locator(".kd-film h2", { hasText: "MK Farm" })).toBeVisible();
  await expect(page.locator(".at")).toHaveCount(0);
  await page.waitForTimeout(1200);
  await page.reload();
  await expect(page.locator(".kd-film h2", { hasText: "MK Farm" })).toBeVisible();
  await page.locator(".mp").click();
  await expect(page.locator(".at")).toHaveAttribute("data-stop", "mk-farm");
  await expect(page.locator(".kd")).toHaveCount(0);
});

for (const design of designs)
  for (const width of [390, 1024, 1440])
    test(`${design} home at ${width}px: accessible at several places, no sideways scroll`, async ({ page }) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const stop of ["", "#mk-ops", "#cozumler", "#fiyatlar", "#iletisim"]) {
        await page.goto("about:blank");
        await open(page, design, `/tr${stop}`);
        await page.waitForTimeout(700);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), stop).toBeLessThanOrEqual(0);
        const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(", ")}`), stop).toEqual([]);
      }
    });

for (const design of designs)
  test(`${design}: links open the right page inside the site, without failed requests`, async ({ page }) => {
    const failed: string[] = [];
    page.on("response", (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [stop, selector, url] of [
      ["mk-ops", design === "obsidian" ? ".kd-sheet .kd-actions .kd-link" : '[data-on] .at-text[href="/tr/mk-ops"]', design === "obsidian" ? /\/tr\/mk-resepsiyon$/ : /\/tr\/mk-ops$/],
      ["calismalar", 'a.ws-link[href="/tr/demolar"]', /\/tr\/demolar$/],
      ["iletisim", '.ws-info a[href="/tr/hizmet-bolgeleri"]', /\/tr\/hizmet-bolgeleri$/],
      ["cozumler", '.ws-explore[href="/tr/cozumler/web-tasarim"]', /\/tr\/cozumler\/web-tasarim$/],
    ] as const) {
      await page.goto("about:blank");
      await open(page, design, `/tr#${stop}`);
      await page.waitForTimeout(500);
      await page.locator(selector).evaluate((a: HTMLAnchorElement) => a.click());
      await expect(page).toHaveURL(url);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator(".world")).toHaveCount(0);
      await page.goBack();
      await expect(page.locator(".world")).toBeVisible();
    }
    expect(failed.filter((f) => !f.includes("favicon"))).toEqual([]);
  });
