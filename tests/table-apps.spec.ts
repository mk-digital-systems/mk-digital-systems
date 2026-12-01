import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { contactConfig } from "../lib/contact-config";
import branding from "../content/free-app-branding.json";

const stockUrl = "/free-resources/MK-Stok-Takip.html";
const ledgerUrl = "/free-resources/MK-Gelir-Gider.html";
// Records cannot be dated in the future, so the clock is fixed after every date used below.
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date("2026-12-10T10:00:00")); });

function watch(page: Page) {
  const errors: string[] = [], outside: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => { if (!request.url().startsWith("http://127.0.0.1:3015/") && !request.url().startsWith("blob:") && !request.url().startsWith("data:")) outside.push(request.url()); });
  return { errors, outside };
}
async function download(page: Page, name: string | RegExp) {
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name }).click();
  const file = await event;
  return { name: file.suggestedFilename(), bytes: readFileSync((await file.path())!) };
}

/* ---------------- MK Stok Takip ---------------- */
async function addProduct(page: Page, values: Record<string, string>) {
  await page.getByRole("button", { name: "+ Ürün ekle" }).click();
  for (const [field, value] of Object.entries(values)) await page.locator(`#product-form [name="${field}"]`).fill(value);
  await page.locator("#product-form").getByRole("button", { name: "Kaydet" }).click();
}
async function addMove(page: Page, product: string, type: "Giriş" | "Çıkış", quantity: string, document = "") {
  const form = page.locator("#move-form");
  await form.locator('[name="productId"]').selectOption({ label: product });
  await form.getByText(type, { exact: true }).click();
  await form.locator('[name="quantity"]').fill(quantity);
  await form.locator('[name="document"]').fill(document);
  await form.getByRole("button", { name: "Hareketi kaydet" }).click();
}
const stockRow = (page: Page, code: string) => page.locator("tbody tr", { has: page.getByRole("cell", { name: code, exact: true }) });

test("MK Stok Takip: products, stock in/out, critical stock, rules and Excel export", async ({ page }) => {
  const { errors, outside } = watch(page);
  await page.goto(stockUrl);
  await expect(page.locator("#app-brand")).toContainText("v1.0.0");
  await expect(page.locator(".app-header .mk-whatsapp")).toHaveAttribute("href", contactConfig.whatsappHref);
  await expect(page.locator("#app-brand-footer")).toContainText(branding.applicationNotice);
  await expect(page.getByRole("heading", { name: "Ürünlerinizi ekleyerek başlayın." })).toBeVisible();

  await addProduct(page, { code: "K-001", name: "NYM Kablo 3x2,5", unit: "m", opening: "100", critical: "50", price: "12,5" });
  await addProduct(page, { code: "K-002", name: "PVC Boru", unit: "adet", opening: "10", critical: "10", price: "5" });
  // Stock codes are unique (case-insensitive) and numbers are validated.
  await addProduct(page, { code: "k-001", name: "Kopya" });
  await expect(page.locator("#product-error")).toContainText("“k-001” stok kodu “NYM Kablo 3x2,5” ürününde kullanılıyor");
  await page.locator("#product-form [name='code']").fill("K-003");
  await page.locator("#product-form [name='opening']").fill("-4");
  await page.locator("#product-form").getByRole("button", { name: "Kaydet" }).click();
  await expect(page.locator("#product-error")).toContainText("Açılış stoğu sıfır ya da pozitif");
  await page.locator("#product-dialog").getByRole("button", { name: "Vazgeç" }).click();

  await page.getByRole("button", { name: "Hareketler", exact: true }).click();
  await expect(page.locator("#move-form [name='date']")).toHaveValue("2026-12-10");
  await addMove(page, "K-001 — NYM Kablo 3x2,5", "Giriş", "40", "İrs-1");
  await expect(page.locator("#save-status")).toContainText("Giriş kaydedildi: 40 m — NYM Kablo 3x2,5");
  await addMove(page, "K-001 — NYM Kablo 3x2,5", "Çıkış", "95", "Fiş-7");
  await addMove(page, "K-002 — PVC Boru", "Giriş", "2,5", "İrs-2");
  await expect(page.locator("#move-stock")).toContainText("Mevcut stok: 12,5 adet");
  // An issue beyond the current stock asks first; cancelling keeps nothing.
  await addMove(page, "K-002 — PVC Boru", "Çıkış", "20");
  await expect(page.locator("#confirm-message")).toContainText("stoğu eksiye düşecek (mevcut 12,5, çıkış 20)");
  await page.locator("#confirm-dialog").getByRole("button", { name: "Vazgeç" }).click();
  await expect(page.locator("#move-count")).toContainText("3 hareket");
  // Future dates are refused.
  await page.locator("#move-form [name='date']").fill("2026-12-11");
  await page.locator("#move-form [name='quantity']").fill("1");
  await page.locator("#move-form").getByRole("button", { name: "Hareketi kaydet" }).click();
  await expect(page.locator("#move-error")).toHaveText("İleri tarihli hareket girilemez.");

  await page.getByRole("button", { name: "Stok Listesi", exact: true }).click();
  const cells = async (code: string) => (await stockRow(page, code).locator("td, th").allInnerTexts()).slice(0, 11);
  expect(await cells("K-001")).toEqual(["K-001", "NYM Kablo 3x2,5", "m", "100", "40", "95", "45", "50", "Kritik", "₺12,50", "₺562,50"]);
  expect(await cells("K-002")).toEqual(["K-002", "PVC Boru", "adet", "10", "2,5", "0", "12,5", "10", "Yeterli", "₺5,00", "₺62,50"]);
  await expect(page.locator("#critical-count")).toHaveText("1");
  await expect(page.locator("#stock-value")).toHaveText("₺625,00");
  await page.getByRole("button", { name: "Kritik olanlar" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByRole("button", { name: "Tümü", exact: true }).click();
  await page.locator("#search").fill("boru");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.locator("#search").fill("");

  // A product with movements cannot be deleted; its movements must go first.
  await stockRow(page, "K-001").getByRole("button", { name: "NYM Kablo 3x2,5 sil" }).click();
  await expect(page.locator("#error")).toContainText("“NYM Kablo 3x2,5” ürününün 2 stok hareketi var");
  await expect(page.locator("tbody tr")).toHaveCount(2);

  // Excel export: the user's data in the shared layout with live formulas (uncompressed in the browser).
  const xlsx = await download(page, "Excel indir (.xlsx)");
  expect(xlsx.name).toBe("MK-Stok-Takip-2026-12-10.xlsx");
  const text = xlsx.bytes.toString("latin1");
  expect(xlsx.bytes.subarray(0, 2).toString()).toBe("PK");
  for (const fragment of ["Stok Listesi", "Stok Hareketleri", "SUMIFS(&apos;Stok Hareketleri&apos;!$E$5:$E$", "IF($A5=&quot;&quot;,&quot;&quot;,N(D5)+E5-F5)", "Fiş-7", "fullCalcOnLoad"]) {
    expect(text.includes(Buffer.from(fragment).toString("latin1")), fragment).toBe(true);
  }

  // Deleting movements recalculates the stock, then the product can be deleted.
  await page.getByRole("button", { name: "Hareketler", exact: true }).click();
  for (let i = 0; i < 2; i++) {
    await page.locator("tbody tr", { hasText: "NYM Kablo 3x2,5" }).first().getByRole("button", { name: /hareketini sil/ }).click();
    await page.getByRole("button", { name: "Hareketi sil" }).click();
  }
  await page.getByRole("button", { name: "Stok Listesi", exact: true }).click();
  await stockRow(page, "K-001").getByRole("button", { name: "NYM Kablo 3x2,5 sil" }).click();
  await page.getByRole("button", { name: "Ürünü sil" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(1);
  expect(errors).toEqual([]);
  expect(outside).toEqual([]);
});

test("MK Stok Takip: backup round trip, damaged data and reload keep records safe", async ({ page }) => {
  await page.goto(stockUrl);
  await addProduct(page, { code: "A1", name: "Vida", opening: "5" });
  await page.reload();
  await expect(stockRow(page, "A1")).toBeVisible();
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  const backup = await download(page, "JSON yedeği indir");
  const json = JSON.parse(backup.bytes.toString("utf8"));
  expect(json.products[0]).toMatchObject({ code: "A1", name: "Vida", opening: 5, critical: null, price: null });
  await page.getByRole("button", { name: "Tüm verileri sıfırla" }).click();
  await page.getByRole("button", { name: "Evet, tüm verileri sil" }).click();
  await page.getByLabel("JSON yedeğinden geri yükle").setInputFiles({ name: "yedek.json", mimeType: "application/json", buffer: backup.bytes });
  await expect(page.locator("#confirm-message")).toContainText("1 ürün ve 0 hareket");
  await page.getByRole("button", { name: "Yedeği geri yükle" }).click();
  await page.getByRole("button", { name: "Stok Listesi", exact: true }).click();
  await expect(stockRow(page, "A1")).toBeVisible();
  // Invalid backups are refused; damaged storage is never overwritten.
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  await page.getByLabel("JSON yedeğinden geri yükle").setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from('{"schemaVersion":1,"business":{"name":""},"products":[],"movements":[{"id":"m","date":"2026-01-01","productId":"none","type":"in","quantity":1,"document":"","note":""}]}') });
  await expect(page.locator("#error")).toContainText("Stok hareketinin ürünü bulunamadı");
  await page.evaluate(() => localStorage.setItem("mk-stok-takip:v1", "broken"));
  await page.reload();
  await expect(page.locator("#error")).toContainText("Eski verilerin üzerine yazılmadı");
  await addProduct(page, { code: "B1", name: "Somun" });
  await expect(page.locator("#product-error")).toContainText("Veri depolaması hazır değil");
  expect(await page.evaluate(() => localStorage.getItem("mk-stok-takip:v1"))).toBe("broken");
});

/* ---------------- MK Gelir Gider ---------------- */
async function addEntry(page: Page, kind: "Gelir" | "Gider", values: Record<string, string>) {
  await page.getByRole("button", { name: `+ ${kind} ekle` }).click();
  for (const [field, value] of Object.entries(values)) {
    const input = page.locator(`#entry-form [name="${field}"]`);
    if (field === "method") await input.selectOption(value); else await input.fill(value);
  }
  await page.locator("#entry-form").getByRole("button", { name: "Kaydet" }).click();
}

test("MK Gelir Gider: records, balance, periods, monthly and category summary, Excel export", async ({ page }) => {
  const { errors, outside } = watch(page);
  await page.goto(ledgerUrl);
  await expect(page.locator(".app-header .mk-whatsapp")).toHaveAttribute("href", contactConfig.whatsappHref);
  await addEntry(page, "Gelir", { date: "2026-01-05", amount: "18.500", description: "Ocak satışları", category: "Satış", method: "Havale/EFT" });
  await addEntry(page, "Gider", { date: "2026-01-10", amount: "7500", description: "Kira", category: "Kira" });
  await addEntry(page, "Gider", { date: "2026-02-15", amount: "1.240,50", description: "Elektrik", category: "Fatura", method: "Kredi kartı" });
  await addEntry(page, "Gelir", { date: "2025-12-31", amount: "50", description: "Eski yıl", category: "Diğer gelir" });
  // Validation: amount and future dates.
  await addEntry(page, "Gider", { date: "2026-12-11", amount: "10", description: "Gelecek" });
  await expect(page.locator("#entry-error")).toHaveText("İleri tarihli kayıt girilemez.");
  await page.locator("#entry-form [name='date']").fill("2026-12-01");
  await page.locator("#entry-form [name='amount']").fill("abc");
  await page.locator("#entry-form").getByRole("button", { name: "Kaydet" }).click();
  await expect(page.locator("#entry-error")).toContainText("Tutar sıfırdan büyük");
  await page.locator("#entry-dialog").getByRole("button", { name: "Vazgeç" }).click();

  await expect(page.locator("#sum-income")).toHaveText("₺18.550,00");
  await expect(page.locator("#sum-expense")).toHaveText("₺8.740,50");
  await expect(page.locator("#sum-net")).toHaveText("₺9.809,50");
  // Newest first, each row with the balance after it.
  expect(await page.locator("tbody tr").evaluateAll((rows) => rows.map((row) => row.children[5].textContent))).toEqual(["₺9.809,50", "₺11.050,00", "₺18.550,00", "₺50,00"]);
  await page.locator("#period").fill("2026-01");
  await page.locator("#period").dispatchEvent("change");
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await expect(page.locator("#sum-net")).toHaveText("₺11.000,00");
  await page.locator("#period").fill("");
  await page.locator("#period").dispatchEvent("change");
  await page.getByRole("button", { name: "Gider", exact: true }).click();
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await page.getByRole("button", { name: "Tümü", exact: true }).click();

  // Edit and delete.
  await page.getByRole("button", { name: "Elektrik düzenle" }).click();
  await page.locator("#entry-form [name='amount']").fill("1240,5");
  await page.locator("#entry-form [name='description']").fill("Elektrik faturası");
  await page.locator("#entry-form").getByRole("button", { name: "Kaydet" }).click();
  await expect(page.getByRole("rowheader", { name: "Elektrik faturası" })).toBeVisible();
  await page.getByRole("button", { name: "Eski yıl sil" }).click();
  await page.getByRole("button", { name: "Kaydı sil" }).click();
  await expect(page.locator("#sum-count")).toHaveText("3");

  await page.getByRole("button", { name: "Aylık Özet", exact: true }).click();
  await page.locator("#year").selectOption("2026");
  const months = await page.locator("tbody").first().locator("tr").evaluateAll((rows) => rows.slice(0, 2).map((row) => (row as HTMLElement).innerText.split("\t")));
  expect(months).toEqual([["Ocak", "₺18.500,00", "₺7.500,00", "₺11.000,00", "2"], ["Şubat", "₺0,00", "₺1.240,50", "-₺1.240,50", "1"]]);
  await expect(page.locator("tfoot")).toContainText("₺9.759,50");
  await expect(page.locator("tbody").nth(1).locator("tr")).toHaveCount(3);

  const xlsx = await download(page, "Excel indir (.xlsx)");
  const text = xlsx.bytes.toString("latin1");
  for (const fragment of ["Gelir Gider", "Aylık Özet", "SUM(D$8:D8)-SUM(E$8:E8)", "Ocak satışları", "<v>2026</v>", "SUMIFS(&apos;Gelir Gider&apos;!$D$8:$D$"]) {
    expect(text.includes(Buffer.from(fragment).toString("latin1")), fragment).toBe(true);
  }
  expect(errors).toEqual([]);
  expect(outside).toEqual([]);
});

test("blank Excel templates match the apps' own export and are offered in the catalogue", async ({ page, request }) => {
  const { buildBlankTemplates, loadTableAppContext } = await import("../scripts/lib/blank-templates.mjs");
  for (const template of await buildBlankTemplates(process.cwd())) {
    expect(Buffer.from(template.bytes).equals(readFileSync(`public/free-resources/sablonlar/${template.file}`)), `${template.file} is stale: run npm run build:table-apps`).toBe(true);
    const response = await request.get(`/free-resources/sablonlar/${template.file}`);
    expect(response.status()).toBe(200);
  }
  // The blank template keeps spare formula rows and the current year formula.
  const context = await loadTableAppContext(process.cwd());
  const stock = context.MkStokExcel.sheets(context.MkStokCore.empty(), { products: 200, moves: 1000 });
  const formula = (sheet: { rows: { r: number; cells: { c: number; f?: string }[] }[] }, r: number, c: number) => sheet.rows.find((row) => row.r === r)!.cells.find((cell) => cell.c === c)!.f;
  expect(formula(stock[0], 205, 10)).toBe("SUM(K5:K204)");
  expect(formula(stock[1], 1004, 6)).toContain("INDEX('Stok Listesi'!$B$5:$B$204");
  const ledger = context.MkGelirGiderExcel.sheets(context.MkGelirGiderCore.empty(), null, 1000);
  expect(formula(ledger[1], 4, 1)).toBe("YEAR(TODAY())");
  expect(formula(ledger[0], 1007, 5)).toBe('IF(AND(D1007="",E1007=""),"",SUM(D$8:D1007)-SUM(E$8:E1007))');

  await page.goto("/tr/ucretsiz-kaynaklar");
  for (const [name, html, xlsx] of [["MK Stok Takip", "MK-Stok-Takip.html", "MK-Stok-Takip-Sablonu.xlsx"], ["MK Gelir Gider", "MK-Gelir-Gider.html", "MK-Gelir-Gider-Tablosu.xlsx"]]) {
    const card = page.locator("#resource-results article", { has: page.getByRole("heading", { name, exact: true }) });
    await expect(card.getByRole("link", { name: "Uygulamayı Aç" })).toHaveAttribute("href", `/free-resources/${html}`);
    await expect(card.getByRole("link", { name: "HTML Olarak İndir" })).toHaveAttribute("download", html);
    await expect(card.getByRole("link", { name: "Excel Olarak İndir" })).toHaveAttribute("href", `/free-resources/sablonlar/${xlsx}`);
  }
});

test("table apps are accessible and fit narrow screens in every section", async ({ page }) => {
  for (const [url, sections] of [[stockUrl, ["Stok Listesi", "Hareketler", "Ayarlar"]], [ledgerUrl, ["Kayıtlar", "Aylık Özet", "Ayarlar"]]] as const) {
    await page.goto(url);
    if (url === stockUrl) await addProduct(page, { code: "K-1", name: "Örnek ürün", opening: "3", critical: "5", price: "10" });
    else await addEntry(page, "Gelir", { date: "2026-12-01", amount: "100", description: "Örnek" });
    for (const section of sections) {
      await page.getByRole("button", { name: section, exact: true }).click();
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })), `${url} ${section}`).toEqual([]);
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${url} ${section} at ${width}`).toBe(true);
      }
    }
    await page.getByRole("button", { name: sections[0], exact: true }).click();
    await page.getByRole("button", { name: url === stockUrl ? "+ Ürün ekle" : "+ Gelir ekle" }).click();
    const dialog = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(dialog.violations.map((v) => v.id)).toEqual([]);
  }
});
