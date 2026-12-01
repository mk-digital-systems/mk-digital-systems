// Regenerate the catalogue image from the real Video Atölyesi UI, using a generated sample photo (no personal media).
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import path from "node:path";

const sample = path.join(tmpdir(), "video-atolyesi-ornek.png");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2b64"/><stop offset=".55" stop-color="#f8a261"/><stop offset="1" stop-color="#ffd8a8"/></linearGradient>
  <radialGradient id="sun"><stop offset="0" stop-color="#fff6d5"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
  <rect width="1080" height="1920" fill="url(#sky)"/><circle cx="540" cy="1080" r="330" fill="url(#sun)"/>
  <path d="M0 1350 L240 1180 L430 1300 L660 1120 L880 1260 L1080 1150 L1080 1920 L0 1920Z" fill="#2b2140"/>
  <path d="M0 1520 L300 1400 L560 1500 L820 1390 L1080 1480 L1080 1920 L0 1920Z" fill="#171226"/></svg>`;
await sharp(Buffer.from(svg)).png().toFile(sample);

const browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe" });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  await page.goto(pathToFileURL(path.resolve("public/free-resources/video-atolyesi/index.html")).href);
  await page.locator("#mediaPicker").setInputFiles(sample);
  await page.locator("#sceneTrack .scene-card").first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(800);
  await sharp(await page.screenshot()).webp({ quality: 88 }).toFile("public/free-resources/video-atolyesi-v3.webp");
  console.log("Captured real Video Atölyesi UI with a generated sample photo.");
} finally { await browser.close(); }
