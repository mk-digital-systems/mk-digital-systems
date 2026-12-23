"use client";
import { setDesign, useDesign } from "./useDesign";

export function DesignSwitch() {
  const design = useDesign();
  return (
    <div className="design-switch" role="group" aria-label="Architecture | Obsidian">
      <button type="button" aria-pressed={design === "architecture"} onClick={() => setDesign("architecture")}>
        Architecture
      </button>
      <button type="button" aria-pressed={design === "obsidian"} onClick={() => setDesign("obsidian")}>
        Obsidian
      </button>
    </div>
  );
}
