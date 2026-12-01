// Builds the published MK Excel & PDF Şablon Oluşturucu: the unbranded source (tools/excel-pdf/sablon.html, kept identical to
// Mustafa's own copy) plus the shared MK Digital Systems header, footer and PDF notice.
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { loadFreeAppBranding } from "./lib/free-app-branding.mjs";

const VERSION = "1.0.0";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = await readFile(path.join(root, "tools/excel-pdf/sablon.html"), "utf8");
const branding = await loadFreeAppBranding(root);

const css = `${branding.css}
.mk-app-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px;background:#fff;border-bottom:1px solid #cfd6dd}
#app-brand{display:flex;align-items:center;gap:12px;min-width:0}#app-brand strong{display:block;font-size:20px;letter-spacing:-.3px}#app-brand span{display:block;margin-top:3px;color:#65717d;font-size:13px}
.mk-free-badge{background:#e7f5ed;color:#216242;padding:6px 10px;border-radius:20px;font-size:13px;white-space:nowrap}
#app-brand-footer{text-align:center;padding:20px 16px;color:#65717d;border-top:1px solid #cfd6dd;background:#fff;font-size:13px;line-height:1.6}#app-brand-footer a{color:#1769aa}
.mk-print-brand{display:none}@media print{.mk-print-brand{display:block}.mk-print-brand .mk-document-brand{margin-top:6mm;padding-top:3mm;gap:3mm}.mk-print-brand p,.mk-print-brand a{font-size:8pt}.mk-print-brand .mk-document-logo{width:9mm;height:9mm}}`;

const steps = [
  ["<title>MK Liste Hazırlayıcı</title>", `<title>Ücretsiz Excel Şablonu ve PDF Oluşturucu | MK Digital Systems</title><meta name="description" content="Ücretsiz Excel şablonu oluşturun: başlığı ve sütunları kendiniz yazın, formül ve toplam ekleyin, Excel (.xlsx) ve PDF olarak indirin. Üyelik yok; verileriniz tarayıcınızda kalır."><link rel="icon" href="${branding.logoDataUrl}">`],
  ["</style>", `\n${css}\n</style>`],
  ['<div class="toolbar no-print">', `<header class="mk-app-header no-print"><div id="app-brand"></div><span id="app-contact"></span></header>
<div class="toolbar no-print">`],
  ['<div id="lists"></div></main>', '<div id="lists"></div><div class="mk-print-brand" id="print-brand"></div></main>'],
  // The embedded Excel library also contains "</body></html>"; the page's own closing tags end the file.
  ["</body></html>", `<footer id="app-brand-footer" class="no-print"></footer>
<script>${branding.script}
document.getElementById('app-brand').innerHTML=MkFreeAppBrand.applicationHeader('MK Excel & PDF Şablon Oluşturucu','Ücretsiz Excel şablonu ve PDF oluşturucu · v${VERSION}');
document.getElementById('app-contact').outerHTML=MkFreeAppBrand.contact();
document.getElementById('app-brand-footer').innerHTML=MkFreeAppBrand.applicationFooter()+'<p>Verileriniz yalnızca bu tarayıcıda saklanır.</p>';
document.getElementById('print-brand').innerHTML=MkFreeAppBrand.documentFooter();</script></body></html>`],
];
let html = source;
for (const [anchor, replacement] of steps) {
  if (anchor === "</body></html>") {
    if (!html.trimEnd().endsWith(anchor)) throw new Error("build-excel-pdf: source must end with </body></html>");
    html = html.trimEnd().slice(0, -anchor.length) + replacement + "\n";
    continue;
  }
  if (html.split(anchor).length !== 2) throw new Error(`build-excel-pdf: anchor not found exactly once: ${anchor}`);
  html = html.replace(anchor, () => replacement);
}
await writeFile(path.join(root, "public/free-resources/MK-Excel-PDF-Sablon.html"), html, "utf8");
console.log("Built public/free-resources/MK-Excel-PDF-Sablon.html (MK Digital Systems branding added; source stays unbranded)");
