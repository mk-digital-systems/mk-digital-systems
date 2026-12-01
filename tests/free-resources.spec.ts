import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { runInNewContext } from "node:vm";
import { freeResources, resourceCategories, resourcesCopy } from "../content/free-resources";
import { locales } from "../config/i18n";
import { localPath } from "./paths";
import branding from "../content/free-app-branding.json";

const appUrl = "/free-resources/MK-Puantaj.html";
const key = "mk-puantaj:v1";
const employee = { id: "person-1", firstName: "Deniz", lastName: "Yılmaz", role: "Operatör", salary: "35000", startDate: "2026-12-02", endDate: "", notes: "" };
const fixture = () => ({ schemaVersion: 1, business: { name: "Örnek İşletme", logo: "" }, employees: [{ ...employee }], attendance: {} as Record<string, Record<string, string>> });
async function seed(page: Page, data = fixture()) {
  await page.goto(appUrl);
  await page.evaluate(({ key, data }) => localStorage.setItem(key, JSON.stringify(data)), { key, data });
  await page.reload();
}
async function attendance(page: Page, year = "2026", month = "12") {
  await page.getByRole("button", { name: "Puantaj", exact: true }).click();
  await page.getByLabel("Yıl", { exact: true }).fill(year);
  await page.getByLabel("Yıl", { exact: true }).dispatchEvent("change");
  await page.getByLabel("Ay", { exact: true }).selectOption(month);
}
const cell = (page: Page, date: string) => page.locator(`select[data-date="${date}"]`);

test("resource data is extensible and all published files are real", async ({ request }) => {
  expect(new Set(resourceCategories.map((category) => category.id)).size).toBe(resourceCategories.length);
  expect(freeResources.filter((resource) => resource.published).map((resource) => resource.id)).toEqual(["mk-puantaj"]);
  for (const resource of freeResources.filter((entry) => entry.published)) {
    expect(resourceCategories.map((entry) => entry.id)).toContain(resource.category);
    for (const url of [resource.openUrl, resource.image?.src, ...resource.downloads?.map((file) => file.url) || []].filter(Boolean) as string[]) {
      const result = await request.get(url);
      expect(result.status(), url).toBe(200);
      expect((await result.body()).length).toBeGreaterThan(100);
    }
  }
  const html = await (await request.get(appUrl)).text();
  expect(html).not.toMatch(/<(?:script|link)[^>]+(?:src|href)=["']https?:/);
  expect(html).toContain("connect-src 'none'");
  expect(html).not.toContain("/* APP_JS */");
  expect(html).toContain("v1.0.0");
});

test("catalogue filters, navigation, translations, SEO and responsive layout", async ({ page }) => {
  for (const locale of locales) {
    const copy = resourcesCopy[locale];
    await page.goto(localPath(locale, "/free-resources"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(copy.title);
    await expect(page).toHaveTitle(`${copy.label} | MK Digital Systems`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `http://localhost:3000${localPath(locale, "/free-resources")}`);
    await expect(page.locator('.desktop-nav a[aria-current="page"]')).toHaveText(copy.label);
    for (const target of locales) await expect(page.locator(`.language-options a[hreflang="${target}"]`)).toHaveAttribute("href", localPath(target, "/free-resources"));
    const filters = page.getByRole("group", { name: copy.filter });
    await filters.getByRole("button", { name: resourceCategories[1].label[locale], exact: true }).click();
    await expect(page.getByRole("heading", { name: copy.empty })).toBeVisible();
    await expect(page.locator("#resource-results article")).toHaveCount(0);
    await filters.getByRole("button", { name: resourceCategories[2].label[locale], exact: true }).click();
    await expect(page.getByRole("heading", { name: copy.empty })).toBeVisible();
    await filters.getByRole("button", { name: copy.all, exact: true }).click();
    await expect(page.locator("#resource-results article")).toHaveCount(1);
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${locale}: ${width}`).toBe(true);
    }
  }
  await page.goto("/tr/ucretsiz-kaynaklar");
  await page.screenshot({ path: "artifacts/qa/free-resources-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "artifacts/qa/free-resources-mobile.png", fullPage: true });
  await page.locator(".menu-toggle").click();
  await expect(page.locator(".mobile-menu").getByRole("link", { name: "Ücretsiz Kaynaklar" })).toBeVisible();
});

test("person creation, editing, exit and reload retain data", async ({ page }) => {
  await page.goto(appUrl);
  await page.getByRole("button", { name: "+ Personel ekle" }).click();
  await page.getByLabel("Adı", { exact: false }).first().fill("Deniz");
  await page.getByLabel("Soyadı").fill("Yılmaz");
  await page.getByLabel("İşe başlangıç tarihi").fill("2026-12-02");
  await page.getByLabel("Görevi").fill("Operatör");
  await page.getByLabel("Aylık maaşı").fill("35000");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Deniz Yılmaz" })).toBeVisible();
  await page.getByRole("button", { name: "Düzenle", exact: true }).click();
  await page.getByLabel("Personel notları").fill('<img src=x onerror="alert(1)">');
  await page.getByLabel("Görevi").fill("Usta");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await page.reload();
  await expect(page.locator(".person-card .role")).toHaveText("Usta");
  await expect(page.locator(".person-card img")).toHaveCount(0);
  await page.getByRole("button", { name: "Çıkış ver" }).click();
  await page.getByLabel("İşten ayrılış tarihi").fill("2026-12-05");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await page.getByRole("button", { name: "Tümü", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Deniz Yılmaz" })).toBeVisible();
  await attendance(page);
  await expect(cell(page, "2026-12-01")).toHaveCount(0);
  await expect(cell(page, "2026-12-02")).toHaveCount(1);
  await expect(cell(page, "2026-12-05")).toHaveCount(1);
  await expect(cell(page, "2026-12-06")).toHaveCount(0);
});

test("manual statuses, totals, clear, historical months and leap years", async ({ page }) => {
  await seed(page);
  await attendance(page);
  await expect(page.locator("select[data-date]")).toHaveCount(30);
  expect(await page.locator("select[data-date]").evaluateAll((nodes) => nodes.every((node) => (node as HTMLSelectElement).value === ""))).toBe(true);
  const codes = ["T", "Y", "HT", "İ", "R", "D", "RT"];
  for (let index = 0; index < codes.length; index++) await cell(page, `2026-12-0${index + 2}`).selectOption(codes[index]);
  for (const code of codes) await expect(page.locator(`[data-total="${code}"]`)).toHaveText("1");
  await expect(page.locator('[data-total="worked"]')).toHaveText("1,5");
  await cell(page, "2026-12-02").selectOption("");
  await expect(page.locator('[data-total="worked"]')).toHaveText("0,5");
  await cell(page, "2026-12-02").selectOption("T");
  await page.getByLabel("Ay", { exact: true }).selectOption("11");
  await expect(page.getByRole("heading", { name: "Bu ay için personel bulunamadı." })).toBeVisible();
  await page.getByLabel("Ay", { exact: true }).selectOption("12");
  await expect(cell(page, "2026-12-03")).toHaveValue("Y");
  await page.reload();
  await attendance(page, "2028", "2");
  await expect(page.locator("select[data-date]")).toHaveCount(29);
  await cell(page, "2028-02-29").selectOption("T");
  await attendance(page, "2027", "2");
  await expect(page.locator("select[data-date]")).toHaveCount(28);
  await attendance(page, "2026", "12");
  await expect(page.locator('[data-total="worked"]')).toHaveText("1,5");
});

test("exit preserves historical rows and rejects dates conflicting with records", async ({ page }) => {
  const data = fixture(); data.employees[0].startDate = "2020-01-01";
  data.attendance = { "person-1": { "2020-01-05": "T" } };
  await seed(page, data);
  await page.getByRole("button", { name: "Çıkış ver" }).click();
  await page.getByLabel("İşten ayrılış tarihi").fill("2020-01-04");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await expect(page.locator("#person-error")).toContainText("geçmiş kayıtlar silinmedi");
  await page.getByLabel("İşten ayrılış tarihi").fill("2020-01-05");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await page.getByRole("button", { name: "Ayrılmış personeller" }).click();
  await expect(page.getByRole("heading", { name: "Deniz Yılmaz" })).toBeVisible();
  await attendance(page, "2020", "1");
  await expect(cell(page, "2020-01-05")).toHaveValue("T");
  await expect(cell(page, "2020-01-06")).toHaveCount(0);
});

test("backup round trip, invalid restore, logo, reset confirmation and business settings", async ({ page }) => {
  await seed(page);
  await attendance(page); await cell(page, "2026-12-02").selectOption("T");
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  await page.getByLabel("İşletme adı", { exact: true }).fill("Test & İşletme");
  await page.getByLabel("İşletme logosu", { exact: true }).setInputFiles("public/brand/icon-192.png");
  await page.getByRole("button", { name: "İşletme bilgilerini kaydet" }).click();
  await expect(page.locator(".logo")).toBeVisible();
  const backupEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "JSON yedeği indir" }).click();
  const backup = await backupEvent, path = await backup.path();
  const json = JSON.parse(readFileSync(path!, "utf8"));
  expect(json.business.name).toBe("Test & İşletme");
  expect(json.attendance["person-1"]["2026-12-02"]).toBe("T");
  await page.getByLabel("JSON yedeğinden geri yükle").setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from('{"schemaVersion":1,"employees":[]}') });
  await expect(page.locator("#error")).toContainText("Mevcut kayıtlar korunuyor");
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).employees.length, key)).toBe(1);
  await page.getByRole("button", { name: "Tüm verileri sıfırla", exact: true }).click();
  await page.locator("#confirm-dialog").getByRole("button", { name: "Vazgeç" }).click();
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).employees.length, key)).toBe(1);
  await page.getByRole("button", { name: "Tüm verileri sıfırla", exact: true }).click();
  await page.getByRole("button", { name: "Evet, tüm verileri sil" }).click();
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).employees.length, key)).toBe(0);
  await page.getByLabel("JSON yedeğinden geri yükle").setInputFiles(path!);
  await page.getByRole("button", { name: "Yedeği geri yükle", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Deniz Yılmaz" })).toBeVisible();
  await attendance(page);
  await expect(cell(page, "2026-12-02")).toHaveValue("T");
});

test("storage failure, damaged data and concurrent edits never silently overwrite records", async ({ page }) => {
  await seed(page);
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); }; });
  await attendance(page); await cell(page, "2026-12-02").selectOption("T");
  await expect(page.locator("#error")).toContainText("Kayıt başarısız");
  await expect(cell(page, "2026-12-02")).toHaveValue("");
  await page.reload();
  await page.evaluate((key) => localStorage.setItem(key, "broken data"), key);
  await page.reload();
  await expect(page.locator("#error")).toContainText("Eski verilerin üzerine yazılmadı");
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  await expect(page.getByRole("button", { name: "Okunamayan ham veriyi indir" })).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe("broken data");
  await seed(page);
  await page.evaluate((key) => localStorage.setItem(key, localStorage.getItem(key)! + " "), key);
  await attendance(page); await cell(page, "2026-12-02").selectOption("T");
  await expect(page.locator("#error")).toContainText("başka bir sekmede değişti");
  await expect(cell(page, "2026-12-02")).toHaveValue("");
});

test("Excel is a real OOXML ZIP with typed totals and safe text; print includes records", async ({ page }, testInfo) => {
  const data = fixture(); data.employees[0].firstName = "=2+2";
  await seed(page, data); await attendance(page);
  await cell(page, "2026-12-02").selectOption("T"); await cell(page, "2026-12-03").selectOption("Y");
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Excel indir (.xlsx)" }).click();
  const file = await event; await file.saveAs(testInfo.outputPath("puantaj.xlsx"));
  const zip = readFileSync((await file.path())!);
  expect(zip.subarray(0, 4).toString("hex")).toBe("504b0304");
  const entries: Record<string, string> = {};
  let pos = 0;
  while (zip.readUInt32LE(pos) === 0x04034b50) {
    expect(zip.readUInt16LE(pos + 8)).toBe(0);
    const length = zip.readUInt32LE(pos + 18), nameLen = zip.readUInt16LE(pos + 26), extraLen = zip.readUInt16LE(pos + 28);
    const name = zip.subarray(pos + 30, pos + 30 + nameLen).toString();
    const start = pos + 30 + nameLen + extraLen;
    entries[name] = zip.subarray(start, start + length).toString(); pos = start + length;
  }
  expect(entries["[Content_Types].xml"]).toContain("spreadsheetml.sheet.main+xml");
  expect(entries["xl/workbook.xml"]).toContain("Aylık Puantaj");
  const xml = entries["xl/worksheets/sheet1.xml"];
  expect(xml).toContain("Örnek İşletme"); expect(xml).toContain("Aralık 2026");
  expect(xml).toContain('t="inlineStr"><is><t xml:space="preserve">=2+2 Yılmaz</t>');
  expect(xml).not.toContain("<f>=2+2");
  expect(xml).toContain('COUNTIF(B6:AF6,&quot;T&quot;)');
  expect(xml).toContain('<c r="AN6" s="7"><f>AG6+AH6*0.5</f><v>1.5</v></c>');
  expect(xml).toContain("AYLIK PERSONEL PUANTAJ CETVELİ");
  expect(xml).toContain('showGridLines="0"');
  expect(xml).toContain('width="3.6"');
  expect(xml).toContain("Hazırlayan");
  expect(xml).toContain("Onaylayan");
  expect(xml).toContain('fitToWidth="1" fitToHeight="0"');
  expect(xml).toContain('legacyDrawingHF r:id="rIdWatermark"');
  expect(entries["xl/workbook.xml"]).toContain("_xlnm.Print_Titles");
  expect(entries["xl/workbook.xml"]).toContain("_xlnm.Print_Area");
  expect(xml).toContain(branding.applicationNotice);
  expect(xml).toContain(branding.websiteLabel);
  expect(entries["xl/worksheets/_rels/sheet1.xml.rels"]).toContain(`Target="${branding.websiteUrl}" TargetMode="External"`);
  expect(entries["xl/drawings/drawing1.xml"]).toContain('noChangeAspect="1"');
  expect(zip.includes(readFileSync("public/brand/icon-192.png"))).toBe(true);
  await page.evaluate(() => { window.print = () => {}; });
  await page.getByRole("button", { name: "Yazdır / PDF" }).click();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("#print-area")).toBeVisible();
  await expect(page.locator("#print-area")).toContainText("=2+2 Yılmaz");
  await expect(page.locator(".mk-document-brand")).toContainText(branding.documentNotice);
  await expect(page.locator(".mk-document-brand a")).toHaveAttribute("href", branding.websiteUrl);
  await expect(page.locator(".workspace-watermark")).not.toBeVisible();
  await page.pdf({ path: testInfo.outputPath("puantaj.pdf"), preferCSSPageSize: true });
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Personeller", exact: true }).click();
  await page.getByRole("button", { name: "Kartı yazdır" }).click();
  await expect(page.locator("#print-area")).toContainText("35.000");
  await expect(page.locator(".mk-document-brand")).toHaveCount(1);
  await expect(page.locator(".mk-document-brand")).toContainText(branding.documentNotice);
});

test("Excel layout exports 28, 29, 30 and 31 day months with different staff counts", async ({ page }) => {
  test.setTimeout(120000);
  mkdirSync("artifacts/qa/excel", { recursive: true });
  const scenarios = [
    { year: 2027, month: 2, days: 28, count: 1 },
    { year: 2028, month: 2, days: 29, count: 12 },
    { year: 2026, month: 4, days: 30, count: 55 },
    { year: 2026, month: 12, days: 31, count: 120 },
    { year: 2028, month: 1, days: 31, count: 3, noCompany: true },
  ];
  for (const scenario of scenarios) {
    const data = fixture();
    data.business.name = scenario.noCompany ? "" : "Örnek İşletme";
    data.employees = Array.from({ length: scenario.count }, (_, index) => ({ ...employee, id: `person-${index + 1}`, firstName: "Örnek", lastName: `Personel ${index + 1}`, startDate: "2020-01-01" }));
    const prefix = `${scenario.year}-${String(scenario.month).padStart(2, "0")}`;
    data.attendance = Object.fromEntries(data.employees.map((person) => [person.id, { [`${prefix}-01`]: "T", [`${prefix}-02`]: "Y" }]));
    await seed(page, data);
    await attendance(page, String(scenario.year), String(scenario.month));
    const event = page.waitForEvent("download");
    await page.getByRole("button", { name: "Excel indir (.xlsx)" }).click();
    const file = await event;
    await file.saveAs(`artifacts/qa/excel/puantaj-${prefix}-${scenario.count}.xlsx`);
    const zip = readFileSync((await file.path())!);
    expect(zip.subarray(0, 4).toString("hex")).toBe("504b0304");
    expect(zip.toString()).toContain(`max="${scenario.days + 1}" width="3.6"`);
    expect(zip.toString()).toContain(`Örnek Personel ${scenario.count}`);
  }
});

test("downloaded HTML opens offline and preserves local records after reload", async ({ page, context }, testInfo) => {
  await page.goto("/tr/ucretsiz-kaynaklar");
  const event = page.waitForEvent("download");
  await page.getByRole("link", { name: "HTML Olarak İndir" }).click();
  const download = await event, target = testInfo.outputPath("MK-Puantaj.html");
  expect(download.suggestedFilename()).toBe("MK-Puantaj.html");
  await download.saveAs(target);
  await context.setOffline(true);
  const requests: string[] = [];
  page.on("request", (request) => { if (request.url().startsWith("http")) requests.push(request.url()); });
  await page.goto(pathToFileURL(target).href);
  await expect(page.getByRole("heading", { name: "Personeller", exact: true })).toBeVisible();
  await expect(page.locator("#app-brand-footer")).toContainText(branding.applicationNotice);
  await expect(page.locator(".mk-brand-logo")).toHaveAttribute("src", `data:image/png;base64,${readFileSync("public/brand/icon-192.png").toString("base64")}`);
  await page.getByRole("button", { name: "+ Personel ekle" }).click();
  await page.locator('input[name="firstName"]').fill("Çevrimdışı");
  await page.getByLabel("Soyadı").fill("Personel");
  await page.getByRole("button", { name: "Kaydet", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Çevrimdışı Personel" })).toBeVisible();
  await attendance(page);
  await expect(page.getByRole("heading", { name: "Puantaj", exact: true })).toBeVisible();
  expect(requests).toEqual([]);
});

test("app responsive layouts and WCAG checks on catalogue, app sections and person dialog", async ({ page }) => {
  await page.goto("/tr/ucretsiz-kaynaklar");
  const scan = async () => {
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations.map((entry) => ({ id: entry.id, nodes: entry.nodes.map((node) => node.target) }))).toEqual([]);
  };
  await scan();
  await seed(page);
  for (const name of ["Personeller", "Puantaj", "Ayarlar"]) {
    await page.getByRole("button", { name, exact: true }).click();
    if (name === "Puantaj") await attendance(page);
    for (const width of [360, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} at ${width}`).toBe(true);
    }
    await scan();
  }
  await attendance(page);
  await page.screenshot({ path: "artifacts/qa/puantaj-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "artifacts/qa/puantaj-mobile.png", fullPage: true });
  await page.getByRole("button", { name: "Personeller", exact: true }).click();
  await page.getByRole("button", { name: "+ Personel ekle" }).click();
  await scan();
});

test("backup validator rejects malformed dates, status codes, duplicates, unsafe logos and foreign records", () => {
  const context: { MkPuantajCore?: { validate: (input: unknown) => unknown } } = {};
  runInNewContext(readFileSync("tools/puantaj/core.js", "utf8"), context);
  const validate = context.MkPuantajCore!.validate;
  expect(() => validate(fixture())).not.toThrow();
  for (const mutate of [
    (data: ReturnType<typeof fixture>) => { data.employees[0].startDate = "2026-02-30"; },
    (data: ReturnType<typeof fixture>) => { data.employees.push({ ...data.employees[0] }); },
    (data: ReturnType<typeof fixture>) => { data.business.logo = "https://example.com/logo.svg"; },
    (data: ReturnType<typeof fixture>) => { data.attendance = { missing: { "2026-12-03": "T" } }; },
    (data: ReturnType<typeof fixture>) => { data.attendance = { "person-1": { "2026-12-03": "INVALID" } }; },
    (data: ReturnType<typeof fixture>) => { data.attendance = { "person-1": { "2026-12-01": "T" } }; },
    (data: ReturnType<typeof fixture>) => { data.employees[0].salary = "NaN"; },
  ]) { const data = fixture(); mutate(data); expect(() => validate(data)).toThrow(); }
});

test("shared original branding and fixed watermark work in every section without changing data", async ({ page }) => {
  const source = `data:image/png;base64,${readFileSync("public/brand/icon-192.png").toString("base64")}`;
  expect(branding.logoPath).toBe("public/brand/icon-192.png");
  await seed(page);
  const before = await page.evaluate((key) => localStorage.getItem(key), key);
  await expect(page.locator(".mk-brand-logo")).toHaveAttribute("src", source);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", source);
  await expect(page.locator("#app-brand-footer")).toContainText(branding.applicationNotice);
  await expect(page.locator("#app-brand-footer a")).toHaveAttribute("href", branding.websiteUrl);
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const section of ["Personeller", "Puantaj", "Ayarlar"]) {
      await page.getByRole("button", { name: section, exact: true }).click();
      const watermark = page.locator(".workspace-watermark"), logo = watermark.locator("img");
      await expect(watermark).toHaveCSS("position", "fixed");
      await expect(watermark).toHaveCSS("pointer-events", "none");
      await expect(watermark).toHaveAttribute("aria-hidden", "true");
      await expect(logo).toHaveCSS("opacity", "0.04");
      await expect(logo).toHaveAttribute("src", source);
      const box = await logo.boundingBox();
      expect(box!.width / box!.height).toBeCloseTo(1, 2);
      await page.evaluate(() => window.scrollTo(0, 500));
      const scrolled = await logo.boundingBox();
      expect(scrolled!.y).toBeCloseTo(box!.y, 1);
      await page.evaluate(() => window.scrollTo(0, 0));
      if (section === "Ayarlar") await page.screenshot({ path: `artifacts/qa/puantaj-brand-${width}.png`, fullPage: true });
    }
  }
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe(before);
});
