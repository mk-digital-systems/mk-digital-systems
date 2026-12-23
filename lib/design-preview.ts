/**
 * Two-design redesign (Architecture / Obsidian). Off by default: visitors get the current
 * site until NEXT_PUBLIC_DESIGN_PREVIEW=1 is set at build time.
 */
export const designPreview = process.env.NEXT_PUBLIC_DESIGN_PREVIEW === "1";

export const designs = ["architecture", "obsidian"] as const;
export type DesignId = (typeof designs)[number];
export const defaultDesign: DesignId = "architecture";

/** Runs before first paint, so a returning visitor never sees the other design flash. */
export const designBootScript = `try{var d=document.documentElement,s=localStorage;if(s.getItem("mk-design")==="obsidian")d.dataset.design="obsidian";if(s.getItem("mk-palette")==="b")d.dataset.palette="b"}catch(e){}`;
