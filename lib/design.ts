import type { Locale } from "@/config/i18n";

/** Two designs on one content base: Architecture (default) and Obsidian. */
export const designs = ["architecture", "obsidian"] as const;
export type DesignId = (typeof designs)[number];
export const defaultDesign: DesignId = "architecture";

/** What the switch to each design says: the action, and the point of view it leads to. */
export const designLabels: Record<Locale, Record<DesignId, [string, string]>> = {
  tr: { obsidian: ["Kadraj’a geç", "Yakın plan"], architecture: ["Atlas’a dön", "Kuşbakışı"] },
  en: { obsidian: ["Switch to Kadraj", "Close-up"], architecture: ["Back to Atlas", "Bird’s-eye view"] },
};
/** Fired on window to open a place on the home page; the home page cancels it when it takes the visitor there. */
export const GO_EVENT = "mk-go";

/** Runs before first paint, so a returning visitor never sees the other design flash. */
export const designBootScript = `try{if(localStorage.getItem("mk-design")==="obsidian")document.documentElement.dataset.design="obsidian"}catch(e){}`;
