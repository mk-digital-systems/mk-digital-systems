// Builds the self-contained MK table apps (MK Stok Takip, MK Gelir Gider) into public/free-resources,
// the same way as MK Puantaj: one HTML file, inline CSS/JS, embedded branding, no external requests.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { loadFreeAppBranding } from "./lib/free-app-branding.mjs";
import { buildBlankTemplates } from "./lib/blank-templates.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const shared = ["tools/free-apps/kit.js", "tools/free-apps/xlsx.js", "tools/free-apps/workbook.js"];
export const tableApps = [
  { dir: "tools/stok", out: "MK-Stok-Takip.html", scripts: [...shared, "tools/stok/core.js", "tools/stok/excel.js", "tools/stok/app.js"] },
  { dir: "tools/gelir-gider", out: "MK-Gelir-Gider.html", scripts: [...shared, "tools/gelir-gider/core.js", "tools/gelir-gider/excel.js", "tools/gelir-gider/app.js"] },
];
const read = (file) => readFile(path.join(root, file), "utf8");
const branding = await loadFreeAppBranding(root);
const baseCss = `${await read("tools/puantaj/app.css")}\n${await read("tools/free-apps/table-apps.css")}`;
for (const app of tableApps) {
  const [shell, scripts] = await Promise.all([read(`${app.dir}/shell.html`), Promise.all(app.scripts.map(read))]);
  const html = shell
    .replace("__MK_BRAND_FAVICON__", () => branding.logoDataUrl)
    .replace("/* APP_CSS */", () => `${baseCss}\n${branding.css}`)
    .replace("/* APP_JS */", () => `${branding.script}\n${scripts.join("\n")}`);
  await writeFile(path.join(root, "public/free-resources", app.out), html, "utf8");
  console.log(`Built public/free-resources/${app.out} (self-contained, no external dependencies)`);
}

// Blank Excel templates (the apps' own export with no records) for the catalogue's "Excel Olarak İndir".
await mkdir(path.join(root, "public/free-resources/sablonlar"), { recursive: true });
for (const template of await buildBlankTemplates(root)) {
  await writeFile(path.join(root, "public/free-resources/sablonlar", template.file), template.bytes);
  console.log(`Built public/free-resources/sablonlar/${template.file} (${template.bytes.length} bytes)`);
}
