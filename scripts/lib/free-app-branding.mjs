import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/**
 * WhatsApp contact of the site, read from lib/contact-config.ts (the single source; env override as there)
 * without importing TypeScript, so the build works on any Node version. Fails loudly if the source changes.
 */
export async function loadWhatsappContact(root) {
  const source = await readFile(path.join(root, "lib/contact-config.ts"), "utf8");
  const fallback = /process\.env\.NEXT_PUBLIC_WHATSAPP_NUMBER\s*\|\|\s*"(\d+)"/.exec(source)?.[1];
  if (!fallback) throw new Error("free-app branding: WhatsApp number not found in lib/contact-config.ts");
  const digits = String(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || fallback).replace(/\D/g, "").replace(/^00/, "");
  const number = /^0\d{10}$/.test(digits) ? `90${digits.slice(1)}` : /^5\d{9}$/.test(digits) ? `90${digits}` : digits;
  const display = /^905\d{9}$/.test(number) ? `0${number.slice(2, 5)} ${number.slice(5, 8)} ${number.slice(8, 10)} ${number.slice(10)}` : `+${number}`;
  return { whatsappUrl: `https://wa.me/${number}`, whatsappDisplay: display };
}

/** Reusable packaging for free apps: embed the original logo and shared brand renderers. */
export async function loadFreeAppBranding(root) {
  const config = { ...JSON.parse(await readFile(path.join(root, "content/free-app-branding.json"), "utf8")), ...(await loadWhatsappContact(root)) };
  const [logo, runtime, css] = await Promise.all([
    readFile(path.join(root, config.logoPath)),
    readFile(path.join(root, "tools/free-apps/branding.js"), "utf8"),
    readFile(path.join(root, "tools/free-apps/branding.css"), "utf8"),
  ]);
  // A print-header image uses the unchanged original artwork, with alpha only reduced.
  // Transparent padding centers it on A4 landscape without floating over worksheet cells.
  const faded = await sharp(logo).resize(384, 384, { fit: "inside" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let pixel = 3; pixel < faded.data.length; pixel += 4) faded.data[pixel] = Math.round(faded.data[pixel] * config.watermarkOpacity);
  // Only pass pixel dimensions: resize metadata can carry premultiplied=true,
  // which must not be reused after changing alpha independently of RGB.
  const faintLogo = await sharp(faded.data, { raw: { width: faded.info.width, height: faded.info.height, channels: 4 } }).png().toBuffer();
  const watermark = await sharp({ create: { width: 1048, height: 704, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 0 } } })
    .composite([{ input: faintLogo, left: Math.round((1048 - faded.info.width) / 2), top: 195 }])
    // Precompose the 4% appearance on paper white for consistent print rendering;
    // the image stays in the print header behind cells.
    .flatten({ background: "#ffffff" }).png().toBuffer();
  const embedded = { ...config, logoDataUrl: `data:image/png;base64,${logo.toString("base64")}`, printWatermarkDataUrl: `data:image/png;base64,${watermark.toString("base64")}` };
  return {
    logoDataUrl: embedded.logoDataUrl,
    script: `globalThis.MkFreeAppBranding = ${JSON.stringify(embedded).replace(/</g, "\\u003c")};\n${runtime}`,
    css: `${css}\n:root{--mk-watermark-opacity:${config.watermarkOpacity};}`,
  };
}
