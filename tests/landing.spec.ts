import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getLandingCopy } from "../content/home/landing";

const sections = ["start", "cozumler", "surec", "disiplin", "calismalar", "mk-ops", "aksamsefasi", "mavi-kadraj", "bebegimin-ilk-yili", "anlati", "mk-resepsiyon", "fiyatlar", "sorular", "iletisim"];
/** The page's script has taken over the links. */
const awake = (page: Page) => page.waitForFunction(() => { const link = document.querySelector(".hm-invite a"); return !!link && Object.keys(link).some((key) => key.startsWith("__reactProps")); });
const covers = (page: Page) => page.locator("div[data-entry]");

for (const locale of ["tr", "en"] as const)
  test(`${locale}: the home page says what we do on the first screen and loads nothing of the experiences`, async ({ page }) => {
    const errors: string[] = [], files: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("response", async (r) => { if (/\.(js|css)(\?|$)/.test(r.url())) files.push(await r.text().catch(() => "")); });
    const t = getLandingCopy(locale);
    for (const [width, height] of [[1440, 900], [390, 844], [360, 740]]) {
      await page.setViewportSize({ width, height });
      await page.goto(`/${locale}`);
      await expect(page.locator("h1")).toHaveCount(1);
      const chat = page.locator('#start a[href*="wa.me"]').first();
      await expect(chat).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}`).toBeLessThanOrEqual(0);
    }
    for (const id of sections) await expect(page.locator(`#${id}`), id).toHaveCount(1);
    await expect(page.locator(".hm-invite")).toContainText(t.hero.invite);
    await expect(page.locator(".world")).toHaveCount(0);
    await page.waitForLoadState("load");
    await awake(page);
    expect(files.length).toBeGreaterThan(5);
    expect(files.filter((f) => f.includes("at-plate") || f.includes("kd-reel"))).toHaveLength(0);
    expect(errors).toEqual([]);
  });

for (const width of [390, 1024, 1440])
  test(`home at ${width}px is accessible, in every service tab`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/tr");
    const tabs = page.getByRole("tab");
    for (let i = 0; i < (await tabs.count()); i++) {
      await tabs.nth(i).click();
      await expect(tabs.nth(i)).toHaveAttribute("aria-selected", "true");
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => `${n.target} ${n.any[0]?.message ?? ""}`).join(", ")}`)).toEqual([]);
    }
  });

test("old addresses still lead to the same thing", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const id of ["mk-ops", "mavi-kadraj", "mk-resepsiyon", "bebegimin-ilk-yili", "cozumler", "surec", "calismalar", "fiyatlar", "sorular", "iletisim"]) {
    await page.goto("about:blank");
    await page.goto(`/tr#${id}`);
    await expect(page.locator(`#${id}`), id).toBeInViewport();
    await expect(page, id).toHaveURL(new RegExp(`/tr#${id}$`));
  }
  for (const [from, to] of [["/tr#kaynaklar", "/tr/ucretsiz-kaynaklar"], ["/tr#kurucu", "/tr/kadraj#kurucu"], ["/tr#mk-farm", "/tr/mk-farm"], ["/tr#mk-traceops", "/tr/mk-traceops"], ["/en#mk-farm", "/en/work#mk-farm"], ["/en#namehub", "/en/work"], ["/en#kaynaklar", "/en/free-resources"]]) {
    await page.goto("about:blank");
    await page.goto(from);
    await expect(page, from).toHaveURL(new RegExp(`${to}$`));
    await expect(page.locator("h1"), from).toHaveCount(1);
  }
});

test("a link to a work leads to a place that is there", async ({ request }) => {
  const pages = ["/tr/nevsehir-web-tasarim", "/tr/zonguldak-web-tasarim", "/tr/cozumler", "/tr/atlas", "/en/atlas", "/en/solutions"];
  const lists = { "/tr/calismalar": await (await request.get("/tr/calismalar")).text(), "/en/work": await (await request.get("/en/work")).text() };
  for (const page of pages) {
    const links = [...(await (await request.get(page)).text()).matchAll(/href="(\/tr\/calismalar|\/en\/work)#([^"]+)"/g)];
    for (const [, list, id] of links) expect(lists[list as keyof typeof lists], `${page} -> ${list}#${id}`).toContain(`id="${id}"`);
  }
  for (const id of ["namehub", "kadraj-rotam"]) expect((await request.get(`/tr/${id}`)).status()).toBe(200);
});

test("the experiences stay out of search results and the site map", async ({ request }) => {
  const map = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/tr/atlas", "/tr/kadraj", "/en/atlas", "/en/kadraj"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text(), path).toMatch(/<meta name="robots" content="noindex, ?(no)?follow"/);
    expect(map, path).not.toContain(path);
  }
});

for (const [name, phone] of [["desktop", false], ["phone", true]] as const)
  test.describe(`the ways in, ${name}`, () => {
    test.use(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 900 } });
    const press = async (page: Page, to: string) => { const link = page.locator(`.hm-invite a[href="/tr/${to}"]`); await (phone ? link.tap() : link.click()); };
    test("the globe opens into Atlas, and again, faster, for a visitor who comes back", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/tr");
      await awake(page);
      await press(page, "atlas");
      await expect(covers(page).locator("canvas")).toHaveCount(1);
      await expect(page).toHaveURL(/\/tr\/atlas$/);
      await expect(covers(page)).toHaveCount(0, { timeout: 5000 });
      await expect(page.locator(".at")).toHaveAttribute("data-stop", "start");
      // The islands stand where the dots left them: they do not come up a second time.
      const place = () => page.locator('.at-island[data-island="mk-ops"]').evaluate((i) => { const box = i.getBoundingClientRect(); return [box.x, box.y, box.width].map(Math.round); });
      const landed = await place();
      await expect(page.locator("html")).not.toHaveAttribute("data-entry", /.+/);
      await page.waitForTimeout(150);
      expect(await place()).toEqual(landed);
      await page.locator(".home-brand").click();
      await expect(page.locator(".hm")).toBeVisible();
      await press(page, "atlas");
      await expect(covers(page)).toHaveCount(1);
      await expect(covers(page).locator("canvas")).toHaveCount(1);
      await expect(page.locator(".at")).toBeVisible();
      await expect(covers(page)).toHaveCount(0, { timeout: 4000 });
      expect(errors).toEqual([]);
    });
    test("a touch skips the globe", async ({ page }) => {
      await page.goto("/tr");
      await awake(page);
      await press(page, "atlas");
      await page.waitForTimeout(350);
      // Timed inside the page: the whole way takes more than four seconds. What is left is the page's own first drawing.
      await page.evaluate(() => {
        const w = window as unknown as { left: number };
        addEventListener("pointerdown", () => {
          const start = performance.now();
          const look = () => { if (document.querySelector("div[data-entry]")) requestAnimationFrame(look); else w.left = performance.now() - start; };
          look();
        }, { capture: true, once: true });
      });
      await (phone ? page.touchscreen.tap(200, 300) : page.mouse.click(700, 300));
      await expect(covers(page)).toHaveCount(0);
      expect(await page.evaluate(() => (window as unknown as { left: number }).left)).toBeLessThan(2500);
      await expect(page.locator(".at")).toHaveAttribute("data-stop", "start");
    });
    test("the shutter opens into Kadraj; less movement gets a fade; the address alone gets nothing", async ({ page }) => {
      await page.goto("/tr");
      await awake(page);
      await press(page, "kadraj");
      await expect(covers(page).locator("i")).toHaveCount(8);
      await expect(page).toHaveURL(/\/tr\/kadraj$/);
      await expect(covers(page)).toHaveCount(0, { timeout: 4000 });
      await expect(page.locator(".kd")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-design", "obsidian");
      await page.goBack();
      await expect(page.locator(".hm")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-design", "architecture");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await press(page, "kadraj");
      await expect(covers(page)).toHaveCount(1);
      await expect(covers(page).locator("i")).toHaveCount(0);
      await expect(covers(page)).toHaveCount(0, { timeout: 4000 });
      await expect(page.locator(".kd")).toBeVisible();
      await page.goto("/tr/atlas", { waitUntil: "commit" });
      await expect(page.locator(".at")).toBeVisible();
      await expect(covers(page)).toHaveCount(0);
    });
  });

test.describe("the shutter sound", () => {
  /** Notes every sound that starts, and how long after the click. */
  const listen = (page: Page) => page.addInitScript(() => {
    const w = window as unknown as { heard: number[]; clicked: number };
    w.heard = [];
    addEventListener("click", () => { w.clicked = performance.now(); }, true);
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when = 0, ...rest) {
      w.heard.push(performance.now() - w.clicked + (when - this.context.currentTime) * 1000);
      return start.call(this, when, ...rest);
    };
  });
  const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: number[] }).heard);
  const kadraj = (page: Page) => page.locator('.hm-invite a[href="/tr/kadraj"]');

  test("plays with the closing and with the opening of the blades, can be turned off, and the choice is remembered", async ({ page }) => {
    const asked: string[] = [];
    page.on("request", (r) => { if (r.url().endsWith(".mp3")) asked.push(r.url()); });
    await listen(page);
    await page.goto("/tr");
    await awake(page);
    const button = page.getByRole("button", { name: "Deklanşör sesi" });
    await expect(button).toHaveAttribute("aria-pressed", "true");
    expect(asked).toEqual([]);
    await kadraj(page).click();
    await expect(page).toHaveURL(/\/tr\/kadraj$/);
    await expect(covers(page)).toHaveCount(0, { timeout: 5000 });
    const times = await heard(page);
    // One click while the blades close (0 to 260 ms), one when they open.
    expect(times).toHaveLength(2);
    expect(times[0]).toBeGreaterThan(20);
    expect(times[0]).toBeLessThan(260);
    expect(times[1]).toBeGreaterThan(290);
    await page.goto("/tr");
    await awake(page);
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await page.reload();
    await awake(page);
    await expect(button).toHaveAttribute("aria-pressed", "false");
    asked.length = 0;
    await kadraj(page).click();
    await expect(page).toHaveURL(/\/tr\/kadraj$/);
    await expect(covers(page)).toHaveCount(0, { timeout: 5000 });
    expect(await heard(page)).toEqual([]);
    expect(asked).toEqual([]);
  });

  test("a missing sound or a slow page does not hold the shutter", async ({ page }) => {
    await page.route("**/deklansor.mp3", (route) => route.abort());
    let slow = true;
    await page.route(/\/tr\/kadraj.*_rsc/, async (route) => { while (slow) await new Promise((done) => setTimeout(done, 100)); await route.continue(); });
    await page.goto("/tr");
    await awake(page);
    await kadraj(page).click();
    await expect(covers(page).locator("[data-loading]")).toBeVisible({ timeout: 3000 });
    slow = false;
    await expect(page.locator(".kd")).toBeVisible();
    await expect(covers(page)).toHaveCount(0, { timeout: 5000 });
  });
});
