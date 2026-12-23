"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { HeroImage } from "@/content/hero";
import type { SiteContent } from "@/content/site";
import type { DesignSlide } from "./DesignStage";

const EDGES = [1, 2, 3, 4, 5, 6, 7];
const ratio = (image: HeroImage) => image.width / image.height;

/**
 * One product as a physical object: its real screens are thick plates that hang apart,
 * follow the pointer, and close into a single plate as the page scrolls.
 * Pressing a plate brings that screen to the front, flat and readable.
 */
export function ArchitectureStage({
  slide,
  prev,
  next,
  onGo,
  labels,
}: {
  slide: DesignSlide;
  prev?: DesignSlide;
  next?: DesignSlide;
  onGo: (step: number) => void;
  labels: SiteContent["hero"]["stage"];
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<{ id: string; layer: number } | null>(null);
  const flat = focus?.id === slide.id ? focus.layer : null;
  const phones = slide.layers.every((layer) => ratio(layer) < 0.8);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const now = { x: 0, y: 0, open: still.matches ? 1 : 0.15 };
    const goal = { x: 0, y: 0, open: 1 };
    let frame = 0;
    const tick = () => {
      frame = 0;
      let moving = false;
      for (const key of ["x", "y", "open"] as const) {
        const gap = goal[key] - now[key];
        if (Math.abs(gap) > 0.001) {
          now[key] += gap * 0.07;
          moving = true;
        } else now[key] = goal[key];
        node.style.setProperty(`--${key}`, now[key].toFixed(4));
      }
      if (moving) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const scroll = () => {
      if (still.matches) return;
      const view = window.innerHeight;
      const passed = (view * 0.2 - node.getBoundingClientRect().top) / (view * 0.45);
      goal.open = 1 - Math.min(1, Math.max(0, passed));
      wake();
    };
    const move = (e: PointerEvent) => {
      if (still.matches || e.pointerType !== "mouse") return;
      goal.x = (e.clientX / window.innerWidth) * 2 - 1;
      goal.y = (e.clientY / window.innerHeight) * 2 - 1;
      wake();
    };
    scroll();
    wake();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  const neighbour = (other: DesignSlide | undefined, side: "prev" | "next") =>
    other && (
      <button
        type="button"
        className={`as-neighbour is-${side}`}
        aria-label={labels.goTo.replace("{name}", other.name)}
        onClick={() => onGo(side === "prev" ? -1 : 1)}
      >
        <Image
          key={other.id}
          src={other.layers[0].src}
          alt=""
          width={other.layers[0].width}
          height={other.layers[0].height}
          sizes="420px"
          loading="lazy"
        />
      </button>
    );

  return (
    <div
      ref={stage}
      className="as"
      onKeyDown={(e) => {
        if (e.key === "Escape") setFocus(null);
      }}
    >
      {neighbour(prev, "prev")}
      <div className="as-scene">
        <div
          key={slide.id}
          className={`as-object ${phones ? "is-phones" : ""} ${flat !== null ? "is-flat" : ""}`}
          style={{ "--n": slide.layers.length } as CSSProperties}
        >
          {slide.layers.map((layer, i) => (
            <button
              key={layer.src}
              type="button"
              className={`as-layer ${ratio(layer) < 0.8 ? "is-phone" : ""} ${flat === i ? "is-front" : ""}`}
              style={{ "--i": i, "--r": ratio(layer).toFixed(4) } as CSSProperties}
              aria-label={`${slide.name} — ${slide.category} (${i + 1}/${slide.layers.length})`}
              aria-pressed={flat === i}
              onClick={() => setFocus(flat === i ? null : { id: slide.id, layer: i })}
            >
              <span className="as-shadow" />
              {EDGES.map((edge) => (
                <span key={edge} className="as-edge" style={{ "--e": edge } as CSSProperties} />
              ))}
              <span className="as-face">
                <Image
                  src={layer.src}
                  alt=""
                  width={layer.width}
                  height={layer.height}
                  sizes="(max-width: 767px) 80vw, 900px"
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  draggable={false}
                />
              </span>
            </button>
          ))}
        </div>
      </div>
      {neighbour(next, "next")}
    </div>
  );
}
