// Regenerate the catalogue image from the real, blank MK Excel & PDF Şablon Oluşturucu.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { pathToFileURL } from "node:url";
import path from "node:path";

const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe" });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  await page.goto(pathToFileURL(path.resolve("public/free-resources/MK-Excel-PDF-Sablon.html")).href);
  await page.locator("table").first().waitFor();
  await sharp(await page.screenshot()).webp({ quality: 90 }).toFile("public/free-resources/mk-excel-pdf-v1.webp");
  console.log("Captured blank MK Excel & PDF Şablon Oluşturucu.");
} finally { await browser.close(); }
