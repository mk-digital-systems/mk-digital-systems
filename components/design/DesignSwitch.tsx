"use client";
import { setDesign, setPalette, useDesign, usePalette } from "./useDesign";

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

/** Prototype only: compares the two Architecture palettes. Removed once one is chosen. */
export function PaletteSwitch() {
  const palette = usePalette();
  return (
    <div className="palette-switch" role="group" aria-label="Architecture renk paleti (yalnızca prototip)">
      <button type="button" aria-pressed={palette === "a"} onClick={() => setPalette("a")}>
        <i style={{ background: "#1f4fd8" }} /> Beton + Kobalt
      </button>
      <button type="button" aria-pressed={palette === "b"} onClick={() => setPalette("b")}>
        <i style={{ background: "#b45309" }} /> Krem + Bakır
      </button>
    </div>
  );
}
