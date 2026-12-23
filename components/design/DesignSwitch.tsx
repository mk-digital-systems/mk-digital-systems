"use client";
import type { Locale } from "@/config/i18n";
import { setDesign, useDesign } from "./useDesign";

const labels: Record<Locale, [string, string]> = { tr: ["Kadraj’a geç", "Atlas’a dön"], en: ["Switch to Kadraj", "Back to Atlas"] };

/** On the pages below the home page the viewfinder is a small button showing the other world. */
export function DesignSwitch({ locale }: { locale: Locale }) {
  const design = useDesign();
  const film = design === "obsidian";
  return (
    <button type="button" className="design-switch" onClick={() => setDesign(film ? "architecture" : "obsidian")}>
      <span className="design-glass" aria-hidden="true"><i /><i /><i /></span>
      <span className="design-label">{labels[locale][film ? 1 : 0]}</span>
    </button>
  );
}
