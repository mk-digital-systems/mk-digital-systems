import { test, expect, type Page } from "@playwright/test";
import { getPlaces } from "../components/worlds/data";
import { search, type SearchEntry } from "../lib/search";

/** The tour agreed with Mustafa on 2026-12-24. */
const tour = ["start", "mk-ops", "mk-adisyon", "mk-farm", "mk-resepsiyon", "aura-gunluk", "mavi-kadraj-ile-ogreniyorum", "bebegimin-ilk-yili", "namehub", "mavi-kadraj", "kadraj-rotam", "mk-pati", "mk-traceops", "calismalar", "cozumler", "surec", "fiyatlar", "kaynaklar", "kurucu", "sorular", "iletisim"];
const atlas = (page: Page) => page.locator(".at");
const open = async (page: Page, path: string, { width = 1440, height = 900, still = true } = {}) => {
  await page.setViewportSize({ width, height });
  if (still) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  await expect(page.locator(".world")).toBeVisible();
  await page.waitForTimeout(400);
};
/** Share of the map area whose nearest thing is an island, sampled on a grid. */
const landInView = (page: Page) =>
  page.evaluate(() => {
    let land = 0;
    for (let i = 1; i < 12; i++) for (let k = 1; k < 9; k++) if (document.elementsFromPoint((innerWidth * i) / 12, (document.querySelector(".at-stage")!.clientHeight * k) / 9).some((el) => el.closest("[data-island]"))) land++;
    return land / 88;
  });

test("Atlas: the tour has the agreed order in both languages", () => {
  expect(getPlaces("tr").map((p) => p.id)).toEqual(tour);
  // MK Pati and MK TraceOps have no English copy.
  expect(getPlaces("en").map((p) => p.id)).toEqual(tour.filter((id) => id !== "mk-pati" && id !== "mk-traceops"));
});

for (const locale of ["tr", "en"] as const)
  test(`Atlas ${locale}: the ring closes in both directions and skips nothing`, async ({ page }) => {
    const order = getPlaces(locale).map((p) => p.id);
    await open(page, `/${locale}/atlas`);
    const [back, next] = [page.locator(".at-keys button").first(), page.locator(".at-keys button").nth(1)];
    for (const id of [...order.slice(1), "start"]) {
      await next.click();
      await expect(atlas(page)).toHaveAttribute("data-stop", id);
      if (id !== "start") await expect(page.locator(".at-card[data-on]")).toHaveAttribute("aria-labelledby", `at-${id}`);
    }
    for (const id of [...order].reverse()) {
      await page.keyboard.press("ArrowLeft");
      await expect(atlas(page)).toHaveAttribute("data-stop", id);
    }
    await back.click();
    await expect(atlas(page)).toHaveAttribute("data-stop", "iletisim");
  });

for (const from of ["", "#kurucu", "#mk-traceops", "#iletisim"])
  test(`Atlas: dragging far in any direction from ${from || "the opening"} never ends on open sea`, async ({ page }) => {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) {
      await page.goto("about:blank");
      await open(page, `/tr/atlas${from}`);
      for (let i = 0; i < 5; i++) {
        await page.mouse.move(600 - dx * 260, 420 - dy * 260);
        await page.mouse.down();
        await page.mouse.move(600 + dx * 260, 420 + dy * 260, { steps: 3 });
        await page.mouse.up();
      }
      // The map glides on after the hand lets go and then drifts to the nearest island.
      await page.waitForTimeout(300);
      await expect(page.locator(".at-world")).not.toHaveClass(/is-moving/);
      expect(await landInView(page), `${from} ${dx},${dy}`).toBeGreaterThan(0.08);
      // The tour goes on from the island the visitor stopped at.
      const near = (await atlas(page).getAttribute("data-stop"))!;
      await page.keyboard.press("ArrowRight");
      await expect(atlas(page)).toHaveAttribute("data-stop", tour[(tour.indexOf(near) + 1) % tour.length]);
    }
  });

test("both worlds keep the place: every stop there and back", async ({ page }) => {
  test.setTimeout(120000);
  await open(page, "/tr/atlas");
  const compass = page.locator(".compass-button");
  for (const id of tour) {
    await page.evaluate((stop) => window.dispatchEvent(new CustomEvent("mk-go", { detail: stop, cancelable: true })), id);
    await expect(atlas(page)).toHaveAttribute("data-stop", id);
    await compass.click();
    await expect(page.locator(".kd")).toBeVisible();
    await expect(page.locator(".compass-button")).toContainText("Atlas’a dön");
    const scene = page.locator(".kd-shot:not([inert])");
    if (["mk-resepsiyon", "aura-gunluk", "mk-pati", "mk-traceops"].includes(id)) await expect(scene.locator("#kd-pick")).toHaveText(getPlaces("tr").find((p) => p.id === id)!.name);
    await expect(page).toHaveURL(new RegExp(`/tr/kadraj${id === "start" ? "" : `#${id}`}$`));
    await compass.click();
    await expect(atlas(page)).toHaveAttribute("data-stop", id);
    await expect(page).toHaveURL(new RegExp(`/tr/atlas${id === "start" ? "" : `#${id}`}$`));
    await expect(page.locator(".kd")).toHaveCount(0);
  }
});

test("the lens move: hurried clicks do not break it, focus stays, the address says which one it is", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page, "/tr/atlas#fiyatlar", { still: false });
  await page.waitForTimeout(1800);
  const compass = page.locator(".compass-button");
  await compass.focus();
  for (let i = 0; i < 6; i++) { await page.keyboard.press("Enter"); await page.waitForTimeout(90); }
  await expect(page.locator("html")).not.toHaveAttribute("data-travel", /.+/, { timeout: 5000 });
  await page.waitForTimeout(400);
  if (await atlas(page).count()) { await page.keyboard.press("Enter"); await expect(page.locator(".kd")).toBeVisible(); }
  await expect(page.locator(".world")).toHaveCount(1);
  await expect(compass).toBeFocused();
  await expect(page).toHaveURL(/#fiyatlar$/);
  await expect(page.locator("html")).not.toHaveAttribute("data-travel", /.+/, { timeout: 5000 });
  // The browser's back button leads to the other camera, at the same place.
  await expect(page).toHaveURL(/\/tr\/kadraj#fiyatlar$/);
  await page.goBack();
  await expect(atlas(page)).toHaveAttribute("data-stop", "fiyatlar");
  await expect(page.locator("html")).toHaveAttribute("data-design", "architecture");
  await page.goto("about:blank");
  await page.goto("/tr/kadraj#kaynaklar");
  await expect(page.locator(".kd")).toBeVisible();
  await expect(page.locator(".kd-shot:not([inert]) #kd-tools")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the lens move: the map is there every time, not only on the first move", async ({ page }) => {
  await open(page, "/tr/atlas#mk-ops", { still: false });
  await page.evaluate(() => {
    const start = document.startViewTransition!.bind(document);
    const seen: number[] = ((window as unknown as { seen: number[] }).seen = []);
    document.startViewTransition = ((swap: () => void) => {
      const transition = start(swap)!;
      const old = document.documentElement.dataset.design === "architecture";
      transition.ready.then(() => requestAnimationFrame(() => seen.push(Number(getComputedStyle(document.documentElement, `::view-transition-${old ? "old" : "new"}(root)`).opacity))));
      return transition;
    }) as typeof document.startViewTransition;
  });
  for (let i = 1; i <= 4; i++) {
    await page.locator(".compass-button").click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { seen: number[] }).seen.length)).toBe(i);
    await expect(page.locator("html")).not.toHaveAttribute("data-travel", /.+/, { timeout: 5000 });
    expect(await page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith("::view-transition")).length)).toBe(0);
  }
  expect(await page.evaluate(() => (window as unknown as { seen: number[] }).seen)).toEqual([1, 1, 1, 1]);
});

test("the preview shows the same place, only while the pointer is there", async ({ page }) => {
  await open(page, "/tr/atlas#mk-farm");
  await page.locator(".compass-button").hover();
  await expect(page.locator(".compass-view.is-obsidian")).toContainText("MK Farm");
  await page.mouse.move(700, 300);
  await expect(page.locator(".compass-view")).toHaveCount(0);
  await page.locator(".compass-button").click();
  await page.mouse.move(700, 300);
  await page.waitForTimeout(1600);
  await page.locator(".compass-button").hover();
  await expect(page.locator(".compass-view.is-architecture")).toContainText("MK Farm");
});

test("free resources: an island and a scene with every published tool", async ({ page }) => {
  for (const selector of [".at-card[data-on] .ws-tools a", ".kd-shot:not([inert]) .kd-frames a"]) {
    await open(page, "/tr/atlas#kaynaklar");
    if (selector.startsWith(".kd")) await page.locator(".compass-button").click();
    await expect(page.locator(selector)).toHaveCount(5);
    await expect(page.locator(selector).first()).toHaveAttribute("href", "/tr/ucretsiz-kaynaklar/ucretsiz-puantaj-programi");
  }
});

test("search understands commands, endings and missing Turkish letters", async ({ request }) => {
  const index = { tr: (await (await request.get("/api/search/tr")).json()) as SearchEntry[], en: (await (await request.get("/api/search/en")).json()) as SearchEntry[] };
  const first = (locale: "tr" | "en", query: string) => { const hit = search(index[locale], query)[0]; return hit && `${hit.kind}:${hit.to}`; };
  for (const [query, target] of [
    ["MK OPS’u aç", "place:mk-ops"], ["mk opsu ac", "place:mk-ops"], ["MK Adisyon'a git", "place:mk-adisyon"], ["Ücretsiz kaynakları göster", "place:kaynaklar"], ["ucretsiz", "place:kaynaklar"],
    ["Fiyatları incele", "place:fiyatlar"], ["fiyatlandırma", "place:fiyatlar"], ["İletişime geç", "place:iletisim"], ["ILETISIM", "place:iletisim"], ["Kadraj görünümüne geç", "design:obsidian"], ["Atlas görünümüne dön", "design:architecture"],
    ["gunluk", "place:aura-gunluk"], ["sss", "place:sorular"], ["mustafa öner", "place:kurucu"], ["çözüm", "place:cozumler"], ["bolu", "page:/tr/bolu-web-tasarim"], ["gizlilik", "page:/tr/yasal/gizlilik"], ["musty", "page:/tr/demolar/musty-music"],
  ]) expect(first("tr", query), query).toBe(target);
  for (const [query, target] of [["open MK OPS", "place:mk-ops"], ["show pricing", "place:fiyatlar"], ["switch to Kadraj", "design:obsidian"], ["back to atlas", "design:architecture"], ["free resources", "place:kaynaklar"], ["faq", "place:sorular"], ["contact", "place:iletisim"]])
    expect(first("en", query), query).toBe(target);
  expect(search(index.tr, "zzqx")).toEqual([]);
});

test("every address in the search opens", async ({ request }) => {
  test.setTimeout(120000);
  for (const locale of ["tr", "en"] as const) {
    const entries = (await (await request.get(`/api/search/${locale}`)).json()) as { kind: string; to: string }[];
    const pages = entries.filter((e) => e.kind === "page").map((e) => e.to);
    expect(new Set(pages).size).toBe(pages.length);
    for (let i = 0; i < pages.length; i += 6) for (const r of await Promise.all(pages.slice(i, i + 6).map((to) => request.get(to, { maxRedirects: 0 })))) expect(r.status(), r.url()).toBe(200);
  }
});

for (const design of ["architecture", "obsidian"])
  test(`command palette in ${design}: keyboard, products, pages, and the design stays`, async ({ page }) => {
    await page.addInitScript((d) => localStorage.setItem("mk-design", d), design);
    const world = design === "obsidian" ? "kadraj" : "atlas";
    await open(page, `/tr/${world}`);
    await page.keyboard.press("Control+k");
    const field = page.getByRole("combobox");
    await expect(field).toBeFocused();
    await field.fill("mk farm");
    await expect(page.getByRole("option").first()).toContainText("MK Farm");
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("option").nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`/tr/${world}#mk-farm$`));
    await expect(page.locator("html")).toHaveAttribute("data-design", design);
    await page.keyboard.press("Control+k");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.keyboard.press("Control+k");
    await field.fill(design === "obsidian" ? "atlas görünümüne dön" : "kadraj görünümüne geç");
    await expect(page.getByRole("option").first()).toContainText(design === "obsidian" ? "Atlas" : "Kadraj");
    await page.keyboard.press("Enter");
    await expect(page.locator(design === "obsidian" ? ".at-card[data-on] h2" : ".kd-shot:not([inert]) h2").first()).toHaveText("MK Farm", { ignoreCase: true });
    // From another page a product that is not on the home page opens its own page, in the same design.
    await page.goto("/tr/iletisim");
    await page.getByRole("button", { name: "Ara", exact: true }).click();
    await field.fill("traceops");
    await page.getByRole("option").first().click();
    await expect(page).toHaveURL(/\/tr\/mk-traceops$/);
    await expect(page.locator("html")).toHaveAttribute("data-design", design);
    await page.keyboard.press("Control+k");
    await field.fill("mk ops");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/tr#mk-ops$/);
    await expect(page.locator("#mk-ops")).toBeInViewport();
  });

test("subpages: the switch keeps the page and the place in the text", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/solutions/web-design");
  const heading = page.locator("main h2").nth(2);
  await heading.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 300));
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Switch to Kadraj" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-design", "obsidian");
  await expect(page.locator("html")).not.toHaveAttribute("data-travel", /.+/);
  await expect(page).toHaveURL(/\/en\/solutions\/web-design$/);
  await expect(heading).toBeInViewport();
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const swipe = async (page: Page, x1: number, y1: number, x2: number, y2: number) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x1, y: y1 }] });
    for (let i = 1; i <= 8; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x1 + ((x2 - x1) * i) / 8, y: y1 + ((y2 - y1) * i) / 8 }] }); await page.waitForTimeout(16); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  test("swiping the cards is a ring; moving the map never switches the design", async ({ page }) => {
    await page.goto("/tr/atlas");
    await expect(atlas(page)).toBeVisible();
    await page.waitForTimeout(2200);
    await swipe(page, 60, 620, 330, 620);
    await expect(atlas(page)).toHaveAttribute("data-stop", "iletisim");
    await page.waitForTimeout(1500);
    await swipe(page, 330, 620, 60, 620);
    await expect(atlas(page)).toHaveAttribute("data-stop", "start");
    await page.waitForTimeout(1500);
    await swipe(page, 330, 620, 60, 620);
    await expect(atlas(page)).toHaveAttribute("data-stop", "mk-ops");
    await page.waitForTimeout(1300);
    for (let i = 0; i < 4; i++) await swipe(page, 320, 250, 40, 120);
    await page.waitForTimeout(1500);
    expect(await landInView(page)).toBeGreaterThan(0.08);
    await expect(page.locator("html")).toHaveAttribute("data-design", "architecture");
    await page.locator(".compass-button").tap();
    await expect(page.locator(".kd")).toBeVisible();
  });
  test("controls are 48px and nothing in the bars overlaps", async ({ page }) => {
    for (const design of ["architecture", "obsidian"])
      for (const width of [360, 390]) {
        await page.goto("about:blank");
        await page.setViewportSize({ width, height: 780 });
        await page.goto(`/tr/${design === "obsidian" ? "kadraj" : "atlas"}#mavi-kadraj`);
        await page.waitForTimeout(800);
        const boxes = await page.evaluate(() => [".compass-button", ".search-open", ".menu-toggle", ".at-keys", ".kd-reel", ".home-brand", ".language-menu"].flatMap((s) => { const el = document.querySelector(s); const r = el?.getBoundingClientRect(); return r?.width ? [{ s, x: r.x, y: r.y, r: r.right, b: r.bottom, h: r.height }] : []; }));
        for (const box of boxes) if ([".compass-button", ".search-open"].includes(box.s)) expect(box.h, box.s).toBeGreaterThanOrEqual(48);
        for (const a of boxes) for (const b of boxes) if (a.s < b.s) expect(a.x < b.r - 1 && b.x < a.r - 1 && a.y < b.b - 1 && b.y < a.b - 1, `${design} ${width}: ${a.s} / ${b.s}`).toBe(false);
        for (const box of boxes) expect(box.r, box.s).toBeLessThanOrEqual(width);
      }
  });
  test("the map carries eleven islands; a work that is not on it opens its own page", async ({ page }) => {
    await page.goto("/tr/atlas");
    await expect(page.locator("[data-island]:visible")).toHaveCount(11);
    await expect(page.locator(".at-card")).toHaveCount(12);
    await page.evaluate(() => { if (window.dispatchEvent(new CustomEvent("mk-go", { detail: "mk-farm", cancelable: true }))) document.title = "left to the address"; });
    await expect(page).toHaveTitle("left to the address");
    // From a Kadraj scene without an island the map opens at the works.
    await page.goto("/tr/kadraj#mk-farm");
    await page.waitForTimeout(800);
    await page.locator(".compass-button").tap();
    await expect(atlas(page)).toHaveAttribute("data-stop", "calismalar");
  });
  test("the reel goes one frame per swipe, also when the finger rests on the way; a tap opens a frame", async ({ page }) => {
    await page.goto("/tr/kadraj");
    await page.waitForTimeout(800);
    const frames = page.locator(".kd-reel [data-frame]");
    await expect(page.locator(".kd-head")).toBeHidden();
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: string, x?: number) => cdp.send("Input.dispatchTouchEvent", { type: type as "touchStart", touchPoints: x ? [{ x, y: 800 }] : [] });
    for (let i = 1; i < 14; i++) {
      await touch("touchStart", 340);
      for (let k = 1; k <= 8; k++) { await touch("touchMove", 340 - k * 11); await page.waitForTimeout(k === 4 && i % 3 === 0 ? 350 : 16); }
      await touch("touchEnd");
      await expect(frames.nth(i)).toHaveAttribute("aria-current", "true");
      await page.waitForTimeout(500);
      await expect(frames.nth(i)).toHaveAttribute("aria-current", "true");
    }
    await frames.nth(12).tap();
    await expect(frames.nth(12)).toHaveAttribute("aria-current", "true");
  });
});

test("Kadraj: the arrow opens the scene it stands on and settles when it is let go", async ({ page }) => {
  await open(page, "/tr/kadraj");
  const frames = page.locator(".kd-reel [data-frame]"), arrow = page.locator(".kd-head svg");
  const middle = async (i: number) => { const b = (await frames.nth(i).boundingBox())!; return b.x + b.width / 2; };
  const from = (await arrow.boundingBox())!, y = from.y + 14;
  await page.mouse.move(from.x + from.width / 2, y);
  await page.mouse.down();
  for (const i of [1, 5, 12, 7, 2]) {
    await page.mouse.move(await middle(i), y, { steps: 5 });
    await expect(frames.nth(i)).toHaveAttribute("aria-current", "true");
  }
  await page.mouse.move((await middle(3)) + 14, y, { steps: 5 });
  await page.mouse.up();
  await expect(frames.nth(3)).toHaveAttribute("aria-current", "true");
  await expect.poll(async () => { const b = (await arrow.boundingBox())!; return Math.abs(b.x + b.width / 2 - (await middle(3))); }).toBeLessThan(3);
});

for (const [width, height] of [[1440, 900], [1366, 650], [900, 640], [390, 740], [360, 640]])
  test(`Kadraj: the five steps fit the screen at ${width}x${height}`, async ({ page }) => {
    for (const locale of ["tr", "en"]) {
      await page.goto("about:blank");
      await open(page, `/${locale}/kadraj#surec`, { width, height });
      const room = await page.evaluate(() => {
        const box = (n: Element) => n.getBoundingClientRect();
        const steps = [...document.querySelectorAll(".kd-track li")].map(box);
        const head = [...document.querySelector(".kd-process-head")!.children].filter((n) => (n as HTMLElement).offsetHeight).at(-1)!;
        return { above: Math.min(...steps.map((r) => r.top)) - box(head).bottom, below: box(document.querySelector(".kd-reel")!).top - Math.max(...steps.map((r) => r.bottom)), right: innerWidth - Math.max(...steps.map((r) => r.right)), cut: [...document.querySelectorAll(".kd-track :is(h3, p)")].filter((n) => n.scrollWidth > n.clientWidth + 1).length };
      });
      expect(room.cut, locale).toBe(0);
      for (const side of ["above", "below", "right"] as const) expect(room[side], `${locale} ${side}`).toBeGreaterThanOrEqual(0);
    }
  });

for (const [width, height] of [[1920, 940], [1536, 730], [1366, 650], [1280, 600], [900, 640], [768, 1024], [390, 740], [360, 640], [360, 560]])
  test(`Kadraj: the title never lies on the text below it at ${width}x${height}`, async ({ page }) => {
    for (const locale of ["tr", "en"]) {
      await page.goto("about:blank");
      await open(page, `/${locale}/kadraj`, { width, height });
      const room = await page.evaluate(() => {
        const words = [...document.querySelectorAll(".kd-open .kd-word")].map((n) => { const range = document.createRange(); range.selectNodeContents(n); return { bottom: n.getBoundingClientRect().bottom, right: range.getBoundingClientRect().right }; });
        return { below: document.querySelector(".kd-lead")!.getBoundingClientRect().top - Math.max(...words.map((r) => r.bottom)), right: innerWidth - Math.max(...words.map((r) => r.right)) };
      });
      expect(room.below, locale).toBeGreaterThanOrEqual(0);
      expect(room.right, locale).toBeGreaterThanOrEqual(0);
    }
  });

for (const [width, height] of [[390, 844], [390, 740], [360, 640]])
  test(`Kadraj: the film strip leaves the buttons of every product free at ${width}x${height}`, async ({ page }) => {
    await open(page, "/tr/kadraj#aura-gunluk", { width, height });
    for (const button of await page.locator(".kd-strip button").all()) {
      await button.evaluate((n: HTMLElement) => n.click());
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(button).toBeInViewport({ ratio: 0.9 });
      const room = await page.evaluate(() => document.querySelector(".kd-strips")!.getBoundingClientRect().top - Math.max(...[...document.querySelectorAll(".kd-loupe .kd-actions > *")].map((n) => n.getBoundingClientRect().bottom)));
      expect(room, await page.locator("#kd-pick").innerText()).toBeGreaterThanOrEqual(0);
    }
  });

test("Atlas stands before any script runs, exactly where the script leaves it", async ({ browser }) => {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const seen: number[][] = [];
    for (const javaScriptEnabled of [false, true]) {
      const context = await browser.newContext({ viewport: { width, height }, javaScriptEnabled, reducedMotion: "reduce" });
      const page = await context.newPage();
      await page.goto("/tr/atlas");
      await page.waitForTimeout(500);
      const box = (await page.locator('[data-island="mk-ops"] .at-top').boundingBox())!;
      seen.push([box.x, box.y, box.width, box.height]);
      await context.close();
    }
    for (const [i, value] of seen[0].entries()) expect(Math.abs(value - seen[1][i])).toBeLessThan(1);
  }
});
