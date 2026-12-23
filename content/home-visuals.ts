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
};

/** Products without a public screen (MK Pati, MK TraceOps, Mavi Kadrajla Öğreniyorum) stay typographic. */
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
