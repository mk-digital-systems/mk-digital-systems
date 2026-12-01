import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { loadFreeAppBranding } from "./lib/free-app-branding.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "tools", "puantaj");
const read = (file) => readFile(path.join(source, file), "utf8");
const [shell, css, ...scripts] = await Promise.all([read("shell.html"), read("app.css"), read("core.js"), readFile(path.join(root, "tools/free-apps/xlsx.js"), "utf8"), read("excel.js"), read("app.js")]);
const branding = await loadFreeAppBranding(root);
const html = shell.replace("__MK_BRAND_FAVICON__", () => branding.logoDataUrl).replace("/* APP_CSS */", () => `${css}\n${branding.css}`).replace("/* APP_JS */", () => `${branding.script}\n${scripts.join("\n")}`);
await mkdir(path.join(root, "public", "free-resources"), { recursive: true });
await writeFile(path.join(root, "public", "free-resources", "MK-Puantaj.html"), html, "utf8");
console.log("Built public/free-resources/MK-Puantaj.html (self-contained, no external dependencies)");
