// Blank, formula-ready Excel templates offered next to MK Stok Takip and MK Gelir Gider ("Excel Olarak İndir").
// They are the apps' own Excel export with no records (tools/*/excel.js), so the downloadable template and
// the app's export always share one layout. Deterministic output (compressed with zlib).
import { readFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { deflateRawSync } from "node:zlib";

export const blankTemplates = [
  { file: "MK-Stok-Takip-Sablonu.xlsx", make: (g) => g.MkStokExcel.create(g.MkStokCore.empty(), deflate, { products: 200, moves: 1000 }) },
  { file: "MK-Gelir-Gider-Tablosu.xlsx", make: (g) => g.MkGelirGiderExcel.create(g.MkGelirGiderCore.empty(), null, deflate, 1000) },
];
function deflate(bytes) { return deflateRawSync(bytes, { level: 9 }); }

/** The shared and app scripts run in an isolated context (MkStokExcel, MkGelirGiderExcel, cores …). */
export async function loadTableAppContext(root) {
  const branding = JSON.parse(await readFile(path.join(root, "content/free-app-branding.json"), "utf8"));
  const context = vm.createContext({ TextEncoder, Blob, Uint8Array, DataView, Math, Date, Number, String, Array, Object, Map, Set, JSON });
  context.globalThis = context;
  context.MkFreeAppBranding = branding;
  for (const file of ["tools/free-apps/kit.js", "tools/free-apps/xlsx.js", "tools/free-apps/workbook.js", "tools/stok/core.js", "tools/stok/excel.js", "tools/gelir-gider/core.js", "tools/gelir-gider/excel.js"]) {
    vm.runInContext(await readFile(path.join(root, file), "utf8"), context, { filename: file });
  }
  return context;
}

/** Returns [{ file, bytes }] for every blank template. */
export async function buildBlankTemplates(root) {
  const context = await loadTableAppContext(root);
  return Promise.all(blankTemplates.map(async (template) => ({ file: template.file, bytes: new Uint8Array(await template.make(context).arrayBuffer()) })));
}
