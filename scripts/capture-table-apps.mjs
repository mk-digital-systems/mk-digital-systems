// Catalogue images from the real MK Stok Takip and MK Gelir Gider with clearly labelled example data.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { pathToFileURL } from "node:url";
import path from "node:path";

const stock = { schemaVersion: 1, business: { name: "Örnek İşletme" }, products: [
  { id: "p1", code: "K-001", name: "NYM Kablo 3x2,5", unit: "m", opening: 100, critical: 50, price: 12.5 },
  { id: "p2", code: "K-002", name: "PVC Boru 50 mm", unit: "adet", opening: 10, critical: 10, price: 5 },
  { id: "p3", code: "K-003", name: "Sigorta 16A", unit: "adet", opening: 60, critical: 20, price: 45 },
  { id: "p4", code: "K-004", name: "Sıva altı priz", unit: "adet", opening: 30, critical: 10, price: 38 },
], movements: [
  { id: "m1", date: "2026-12-01", productId: "p1", type: "in", quantity: 40, document: "İrs-101", note: "" },
  { id: "m2", date: "2026-12-02", productId: "p1", type: "out", quantity: 95, document: "Fiş-7", note: "Şantiye" },
  { id: "m3", date: "2026-12-03", productId: "p2", type: "in", quantity: 5, document: "İrs-102", note: "" },
  { id: "m4", date: "2026-12-03", productId: "p3", type: "in", quantity: 20, document: "İrs-103", note: "" },
  { id: "m5", date: "2026-12-04", productId: "p3", type: "out", quantity: 12, document: "Fiş-8", note: "" },
  { id: "m6", date: "2026-12-05", productId: "p4", type: "out", quantity: 26, document: "Fiş-9", note: "" },
] };
const ledger = { schemaVersion: 1, business: { name: "Örnek İşletme" }, entries: [
  { id: "e1", date: "2026-12-01", type: "income", amount: 18500, description: "Aralık satışları", category: "Satış", method: "Havale/EFT", note: "" },
  { id: "e2", date: "2026-12-02", type: "expense", amount: 7500, description: "Dükkân kirası", category: "Kira", method: "Havale/EFT", note: "Aralık" },
  { id: "e3", date: "2026-12-03", type: "expense", amount: 1240.5, description: "Elektrik faturası", category: "Fatura", method: "Kredi kartı", note: "" },
  { id: "e4", date: "2026-12-04", type: "income", amount: 3200, description: "Bakım hizmeti", category: "Hizmet", method: "Nakit", note: "" },
  { id: "e5", date: "2026-12-05", type: "expense", amount: 860, description: "Malzeme alımı", category: "Malzeme", method: "Banka kartı", note: "" },
] };
const apps = [
  { file: "MK-Stok-Takip.html", key: "mk-stok-takip:v1", data: stock, image: "mk-stok-takip-v1.webp" },
  { file: "MK-Gelir-Gider.html", key: "mk-gelir-gider:v1", data: ledger, image: "mk-gelir-gider-v1.webp" },
];
const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe" });
try {
  for (const app of apps) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
    await page.clock.setFixedTime(new Date("2026-12-06T10:00:00"));
    await page.addInitScript(({ key, data }) => localStorage.setItem(key, JSON.stringify(data)), { key: app.key, data: app.data });
    await page.goto(pathToFileURL(path.resolve("public/free-resources", app.file)).href);
    await sharp(await page.screenshot()).webp({ quality: 90 }).toFile(path.resolve("public/free-resources", app.image));
    console.log(`Captured ${app.image}`);
    await page.close();
  }
} finally { await browser.close(); }
