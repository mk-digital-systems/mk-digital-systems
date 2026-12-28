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
/** Fired on window to open a place on the current page; the home page, Atlas and Kadraj cancel it when they take the visitor there. */
export const GO_EVENT = "mk-go";

/** The address of each world, below the language. */
export const worldPaths = { architecture: "/atlas", obsidian: "/kadraj" } as const satisfies Record<DesignId, string>;
export const worldTitles: Record<DesignId, string> = { architecture: "MK Atlas | MK Digital Systems", obsidian: "MK Kadraj | MK Digital Systems" };
/** Atlas, Kadraj and the home page always look the same. Every other page (null) follows the visitor's own choice. */
export function designForPath(path: string): DesignId | null {
  const [, , page, below] = path.split("/");
  if (below) return null;
  return !page || page === "atlas" ? "architecture" : page === "kadraj" ? "obsidian" : null;
}
/** The same rule before first paint, so no visitor sees the other design flash. */
export const designBootScript = `(function(){var p=location.pathname.split("/"),d=document.documentElement,k="obsidian";if(!p[3]&&(!p[2]||p[2]==="atlas"))return;if(!p[3]&&p[2]==="kadraj"){d.dataset.design=k;return}try{if(localStorage.getItem("mk-design")===k)d.dataset.design=k}catch(e){}})()`;
