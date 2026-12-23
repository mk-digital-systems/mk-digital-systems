import type { ProductId } from "./products";
import type { ProjectId } from "./projects";
import type { SolutionId } from "./solutions";

/**
 * Pictures of the redesigned home page. Plates are real product screens (Architecture);
 * stills are the same screens on the studio devices, rendered by scripts/render-devices.mjs (Obsidian).
 */
export type Plate = { src: string; width: number; height: number };
const plate = (src: string, width: number, height: number): Plate => ({ src, width, height });
const desktop = (src: string) => plate(src, 1600, 1000);

export const storyVisuals: Partial<Record<ProjectId, { plates: Plate[]; still: Plate }>> = {
  "saha-santiye": {
    plates: [plate("/design/ops-stock.webp", 952, 393), plate("/design/ops-vehicles.webp", 952, 164)],
    still: plate("/design/studio-story-ops.webp", 1800, 1080),
  },
  "mk-adisyon": {
    plates: [desktop("/cases/adisyon-kitchen.webp"), plate("/design/adisyon-tables.webp", 852, 1524)],
    still: plate("/design/studio-story-adisyon.webp", 1800, 1080),
  },
  "mk-farm": {
    plates: [desktop("/cases/farm-dashboard.webp"), plate("/cases/farm-animals-mobile.webp", 390, 844)],
    still: plate("/design/studio-story-farm.webp", 1800, 1080),
  },
  "mk-resepsiyon": {
    plates: [desktop("/work/mk-resepsiyon.webp")],
    still: plate("/design/studio-product-resepsiyon.webp", 1800, 1080),
  },
};

export const productPlates: Partial<Record<ProductId, Plate>> = {
  "mk-ops": plate("/design/ops-overview.webp", 950, 868),
  "mk-adisyon": desktop("/hero/adisyon-kasa.webp"),
  "mk-farm": desktop("/cases/farm-reports.webp"),
  "mk-resepsiyon": desktop("/work/mk-resepsiyon.webp"),
  "aura-gunluk": plate("/hero/aura-today.webp", 560, 1212),
  "bebegimin-ilk-yili": plate("/work/bebegimin-ilk-yili.webp", 1017, 2048),
  namehub: desktop("/hero/namehub.webp"),
  "mavi-kadraj": desktop("/hero/mavi-kadraj-arsiv.webp"),
  "kadraj-rotam": desktop("/hero/kadraj-rotam.webp"),
  "mk-pati": desktop("/work/mk-pati.webp"),
  "mk-traceops": desktop("/work/mk-traceops.webp"),
  "mavi-kadraj-ile-ogreniyorum": plate("/work/ogreniyorum-renkler.webp", 712, 1438),
};

const scene = (name: string) => plate(`/design/studio-product-${name}.webp`, 1800, 1080);
/** Opening picture of a product or solution page. */
export type Scene = { plates: Plate[]; still: Plate };
export const productScenes: Partial<Record<ProductId, Scene>> = {
  "mk-ops": { plates: [plate("/design/ops-overview.webp", 950, 868), plate("/design/ops-attendance.webp", 674, 344)], still: storyVisuals["saha-santiye"]!.still },
  "mk-adisyon": { plates: [desktop("/hero/adisyon-kasa.webp"), plate("/design/adisyon-tables.webp", 852, 1524)], still: storyVisuals["mk-adisyon"]!.still },
  "mk-farm": storyVisuals["mk-farm"],
  "mk-resepsiyon": storyVisuals["mk-resepsiyon"],
  "aura-gunluk": { plates: ["mood", "calendar", "today"].map((name) => plate(`/hero/aura-${name}.webp`, 560, 1212)), still: scene("aura") },
  "bebegimin-ilk-yili": { plates: [plate("/work/bebegimin-ilk-yili.webp", 1017, 2048)], still: scene("bebegim") },
  namehub: { plates: [desktop("/hero/namehub.webp")], still: scene("namehub") },
  "mavi-kadraj": { plates: [desktop("/hero/mavi-kadraj-arsiv.webp"), plate("/hero/mavi-kadraj-photo.webp", 900, 601)], still: scene("mavi-kadraj") },
  "kadraj-rotam": { plates: [desktop("/hero/kadraj-rotam.webp")], still: scene("kadraj-rotam") },
  // MK TraceOps has no public demo: its screens come from a local copy filled with made-up records.
  "mk-pati": { plates: [desktop("/work/mk-pati.webp"), plate("/work/mk-pati-mobile.webp", 780, 1688)], still: scene("pati") },
  "mk-traceops": { plates: [desktop("/work/mk-traceops.webp"), plate("/work/mk-traceops-mobile.webp", 780, 1688)], still: scene("traceops") },
  "mavi-kadraj-ile-ogreniyorum": { plates: ["yesil", "sayilar", "renkler"].map((name) => plate(`/work/ogreniyorum-${name}.webp`, 712, 1438)), still: scene("ogreniyorum") },
};
export const solutionScenes: Record<SolutionId, Scene> = {
  web: productScenes.namehub!,
  custom: productScenes["mavi-kadraj"]!,
  business: productScenes["mk-resepsiyon"]!,
  mobile: productScenes["aura-gunluk"]!,
};

export const applicationVisuals: Partial<Record<ProductId, { plate: Plate; still: Plate }>> = {
  "mk-adisyon": { plate: plate("/design/adisyon-tables.webp", 852, 1524), still: plate("/design/studio-app-adisyon.webp", 760, 1080) },
  "aura-gunluk": { plate: plate("/hero/aura-mood.webp", 560, 1212), still: plate("/design/studio-app-aura.webp", 760, 1080) },
  "bebegimin-ilk-yili": { plate: plate("/work/bebegimin-ilk-yili.webp", 1017, 2048), still: plate("/design/studio-app-bebegim.webp", 760, 1080) },
};

export const solutionStills: Record<SolutionId, string> = {
  web: "/design/studio-work-web.webp",
  custom: "/design/studio-work-software.webp",
  business: "/design/studio-work-business.webp",
  mobile: "/design/studio-work-mobile.webp",
};
