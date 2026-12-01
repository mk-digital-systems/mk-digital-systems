// Regenerate the catalogue image from the actual application using clearly labelled sample data.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { pathToFileURL } from "node:url";
import path from "node:path";

const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe" });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  await page.addInitScript(() => localStorage.setItem("mk-puantaj:v1", JSON.stringify({
    schemaVersion: 1, business: { name: "Örnek İşletme", logo: "" },
    employees: [{ id: "example", firstName: "Örnek", lastName: "Personel", role: "Örnek kayıt", salary: "", startDate: "2026-12-01", endDate: "", notes: "" }],
    attendance: { example: { "2026-12-01": "T", "2026-12-02": "Y", "2026-12-03": "T", "2026-12-04": "İ", "2026-12-05": "HT" } },
  })));
  await page.goto(pathToFileURL(path.resolve("public/free-resources/MK-Puantaj.html")).href);
  await page.getByRole("button", { name: "Puantaj", exact: true }).click();
  await page.getByLabel("Yıl", { exact: true }).fill("2026");
  await page.getByLabel("Yıl", { exact: true }).dispatchEvent("change");
  await page.getByLabel("Ay", { exact: true }).selectOption("12");
  await sharp(await page.screenshot()).webp({ quality: 90 }).toFile("public/free-resources/mk-puantaj-v1.webp");
  console.log("Captured real MK Puantaj UI with labelled example data.");
} finally { await browser.close(); }
