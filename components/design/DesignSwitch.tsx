"use client";
import type { Locale } from "@/config/i18n";
import { designLabels } from "@/lib/design";
import { LensIcon } from "./LensIcon";
import { requestDesign, useDesign } from "./useDesign";

/** The compass of the pages below the home page: same words and icon, in the header. The page stays where it is. */
export function DesignSwitch({ locale }: { locale: Locale }) {
  const to = useDesign() === "obsidian" ? "architecture" : "obsidian";
  const [action, view] = designLabels[locale][to];
  return (
    <button type="button" className="design-switch" title={view} onClick={() => requestDesign(to)}>
      <LensIcon to={to} />
      <span className="design-label">{action}</span>
    </button>
  );
}
