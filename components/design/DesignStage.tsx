"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import type { HeroSlideId } from "@/content/hero";
import type { StageVisual } from "@/content/design-stage";
import type { NeedId } from "@/content/projects";
import type { SiteContent } from "@/content/site";
import { Arrow } from "@/components/brand/Arrow";
import { ArchitectureStage } from "./ArchitectureStage";
import { useDesign } from "./useDesign";

// The 3D studio (three.js) is only downloaded when Obsidian is the active design.
// Until it arrives, an empty stage of the same size holds its place.
const ObsidianStage = dynamic(() => import("./ObsidianStage"), { ssr: false, loading: () => <div className="os" /> });

export type DesignSlide = StageVisual & { id: HeroSlideId; name: string; category: string; tag: string };
type Copy = Pick<SiteContent["hero"], "visual" | "needsLabel" | "needs" | "stage">;
const needOrder: NeedId[] = ["operations", "presence", "idea"];
/** The product each design opens with, until the visitor picks one. */
const opening: Record<string, HeroSlideId> = { architecture: "saha-santiye", obsidian: "mk-adisyon" };

/** Visitor-controlled product stage: no autoplay. The choice survives a design switch. */
export function DesignStage({
  slides,
  rotation,
  needSlides,
  copy,
}: {
  slides: DesignSlide[];
  rotation: HeroSlideId[];
  needSlides: Record<NeedId, HeroSlideId[]>;
  copy: Copy;
}) {
  const design = useDesign();
  const [need, setNeed] = useState<NeedId | null>(null);
  const [picked, setPicked] = useState<HeroSlideId | null>(null);
  const ids = need ? needSlides[need] : rotation;
  const list = ids.map((id) => slides.find((slide) => slide.id === id)!);
  const index = Math.max(0, ids.indexOf(picked ?? opening[design]));
  const active = list[index];
  const at = (step: number) => list[(index + step + list.length) % list.length];
  const go = (step: number) => setPicked(at(step).id);

  return (
    <section
      className="ds"
      aria-label={copy.visual}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      {design === "obsidian" ? (
        <ObsidianStage slide={active} />
      ) : (
        <ArchitectureStage
          slide={active}
          prev={list.length > 2 ? at(-1) : undefined}
          next={list.length > 1 ? at(1) : undefined}
          onGo={go}
          labels={copy.stage}
        />
      )}
      <div className="ds-bar">
        <div className="ds-caption" aria-live="polite">
          <p className="ds-name">{active.name}</p>
          <p className="ds-meta">
            <span>{active.category}</span>
            <span className="ds-tag">{active.tag}</span>
          </p>
        </div>
        <div className="ds-products">
          {list.map((slide) => (
            <button
              key={slide.id}
              type="button"
              aria-label={copy.stage.goTo.replace("{name}", slide.name)}
              aria-current={slide.id === active.id ? "true" : undefined}
              onClick={() => setPicked(slide.id)}
            >
              {slide.name}
            </button>
          ))}
        </div>
        <div className="ds-arrows">
          <button type="button" aria-label={copy.stage.prev} onClick={() => go(-1)} disabled={list.length < 2}>
            <Arrow className="ds-flip" />
          </button>
          <button type="button" aria-label={copy.stage.next} onClick={() => go(1)} disabled={list.length < 2}>
            <Arrow />
          </button>
        </div>
      </div>
      <div className="ds-needs" role="group" aria-label={copy.needsLabel}>
        <span aria-hidden="true">{copy.needsLabel}</span>
        {needOrder.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={need === id}
            onClick={() => {
              setNeed(need === id ? null : id);
              setPicked(need === id ? picked : needSlides[id][0]);
            }}
          >
            {copy.needs[id]}
          </button>
        ))}
      </div>
    </section>
  );
}
