/** Two designs on one content base: Architecture (default) and Obsidian. */
export const designs = ["architecture", "obsidian"] as const;
export type DesignId = (typeof designs)[number];
export const defaultDesign: DesignId = "architecture";

/** Runs before first paint, so a returning visitor never sees the other design flash. */
export const designBootScript = `try{if(localStorage.getItem("mk-design")==="obsidian")document.documentElement.dataset.design="obsidian"}catch(e){}`;
