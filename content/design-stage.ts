import type { HeroImage, HeroSlideId } from "./hero";

/**
 * Screens for the two redesign heroes (Architecture: separating plates, Obsidian: 3D devices).
 * Real product screens only. The MK OPS files are the panel windows cut out of the
 * existing MK OPS visuals (public/work/mk-ops), without their marketing headlines.
 */
const file = (src: string, width: number, height: number): HeroImage => ({ src, width, height });
const desktop = (src: string) => file(src, 1600, 1000);

const opsOverview = file("/design/ops-overview.webp", 950, 868);
const opsProject = file("/design/ops-project.webp", 946, 876);
const opsAttendance = file("/design/ops-attendance.webp", 674, 344);
const kasa = desktop("/hero/adisyon-kasa.webp");
const kitchen = desktop("/cases/adisyon-kitchen.webp");
const waiter = file("/hero/adisyon-garson.webp", 560, 1212);
const farmDashboard = desktop("/cases/farm-dashboard.webp");
const farmReports = desktop("/cases/farm-reports.webp");
const farmPhone = file("/cases/farm-animals-mobile.webp", 390, 844);
const aura = ["today", "mood", "calendar"].map((name) => file(`/hero/aura-${name}.webp`, 560, 1212));

export type StageDevices = { monitor?: HeroImage; laptop?: HeroImage; phones?: HeroImage[] };
export type StageVisual = {
  /** Architecture: front plate first. */
  layers: HeroImage[];
  /** Obsidian: only device types the product really runs on. */
  devices: StageDevices;
};

export const stageVisuals: Record<HeroSlideId, StageVisual> = {
  "saha-santiye": {
    layers: [opsOverview, opsProject, opsAttendance],
    devices: { monitor: opsOverview, laptop: opsAttendance },
  },
  aura: { layers: aura, devices: { phones: aura } },
  "mk-adisyon": {
    layers: [kasa, kitchen, waiter],
    devices: { monitor: kasa, laptop: kitchen, phones: [waiter] },
  },
  "kadraj-rotam": {
    layers: [desktop("/hero/kadraj-rotam.webp")],
    devices: { monitor: desktop("/hero/kadraj-rotam.webp") },
  },
  "mk-farm": {
    layers: [farmDashboard, farmReports, farmPhone],
    devices: { monitor: farmDashboard, laptop: farmReports, phones: [farmPhone] },
  },
  "mavi-kadraj-arsiv": {
    layers: [desktop("/hero/mavi-kadraj-arsiv.webp"), file("/hero/mavi-kadraj-photo.webp", 900, 601)],
    devices: { monitor: desktop("/hero/mavi-kadraj-arsiv.webp") },
  },
  namehub: {
    layers: [desktop("/hero/namehub.webp")],
    devices: { monitor: desktop("/hero/namehub.webp") },
  },
};
