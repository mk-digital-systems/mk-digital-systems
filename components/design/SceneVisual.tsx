import Image from "next/image";
import type { CSSProperties } from "react";
import type { Scene } from "@/content/home-visuals";

/** The same product screens twice: hanging plates (Architecture) and a studio still (Obsidian). CSS shows one. */
export function SceneVisual({ scene, alt, sizes = "(max-width: 767px) 92vw, 1000px" }: { scene: Scene; alt: string; sizes?: string }) {
  const phones = scene.plates.every((plate) => plate.height > plate.width);
  return (
    <div className="hs-visual">
      <div className={`hs-plates ${phones ? `is-phones is-${scene.plates.length}` : ""}`}>
        {scene.plates.map((plate, i) => (
          <span
            key={plate.src}
            className={`hs-plate ${plate.height > plate.width ? "is-tall" : ""}`}
            style={{ "--r": (plate.width / plate.height).toFixed(3), "--i": i } as CSSProperties}
          >
            <Image src={plate.src} alt={i === 0 ? alt : ""} width={plate.width} height={plate.height} sizes={sizes} />
          </span>
        ))}
      </div>
      <Image className="hs-still" src={scene.still.src} alt={alt} width={scene.still.width} height={scene.still.height} sizes="100vw" />
    </div>
  );
}

/** Lets CSS size a one-line name to the page width. */
export const nameLength = (name: string) => ({ "--len": name.length }) as CSSProperties;
