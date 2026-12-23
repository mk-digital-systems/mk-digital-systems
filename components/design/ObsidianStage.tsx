"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Laptop, Monitor, Smartphone } from "lucide-react";
import type { DesignSlide } from "./DesignStage";
import { createObsidianScene, type SceneApi } from "./obsidianScene";

/** Studio stage: the canvas is decorative for assistive tech; every action has a real button. */
export default function ObsidianStage({ slide }: { slide: DesignSlide }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SceneApi | null>(null);
  const [failed, setFailed] = useState(false);
  const [focus, setFocus] = useState<{ id: string; device: number } | null>(null);
  const focused = focus?.id === slide.id ? focus.device : null;
  const { monitor, laptop, phones = [] } = slide.devices;
  const buttons = [
    ...(monitor ? [Monitor] : []),
    ...(laptop ? [Laptop] : []),
    ...phones.map(() => Smartphone),
  ];

  useEffect(() => {
    const node = root.current!;
    const hero = node.closest<HTMLElement>(".dh")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let api: SceneApi;
    try {
      api = createObsidianScene(canvas.current!, { still, compact: window.innerWidth < 768 });
    } catch {
      setFailed(true);
      return;
    }
    scene.current = api;
    const measure = new ResizeObserver(() => api.resize(node.clientWidth, node.clientHeight));
    measure.observe(node);
    const seen = new IntersectionObserver(([entry]) => api.setActive(entry.isIntersecting));
    seen.observe(node);
    const scroll = () => {
      const pinned = window.innerWidth >= 1200;
      const box = (pinned ? hero : node).getBoundingClientRect();
      const length = pinned ? box.height - window.innerHeight : box.height * 0.8;
      const start = pinned ? 0 : window.innerHeight * 0.12;
      const progress = still ? 0 : Math.min(1, Math.max(0, (start - box.top) / Math.max(1, length)));
      hero.style.setProperty("--p", pinned ? progress.toFixed(3) : "0");
      // Once the camera has moved in, the faded copy must not be clickable or focusable.
      hero.toggleAttribute("data-close", pinned && progress > 0.38);
      api.setProgress(progress);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse")
        api.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      measure.disconnect();
      seen.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      window.removeEventListener("pointermove", move);
      hero.style.removeProperty("--p");
      hero.removeAttribute("data-close");
      scene.current = null;
      api.dispose();
    };
  }, []);

  useEffect(() => {
    scene.current?.setProduct(slide.devices).catch(() => setFailed(true));
  }, [slide]);
  useEffect(() => {
    scene.current?.focus(focused);
  }, [focused]);

  const toggle = (device: number | null) =>
    setFocus(device === null || device === focused ? null : { id: slide.id, device });

  return (
    <div
      ref={root}
      className={`os ${focused !== null ? "is-focused" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") setFocus(null);
      }}
    >
      {failed ? (
        <Image className="os-fallback" src={slide.layers[0].src} alt="" width={slide.layers[0].width} height={slide.layers[0].height} />
      ) : (
        <canvas
          ref={canvas}
          aria-hidden="true"
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            toggle(
              scene.current?.pick(
                ((e.clientX - box.left) / box.width) * 2 - 1,
                1 - ((e.clientY - box.top) / box.height) * 2,
              ) ?? null,
            );
          }}
        />
      )}
      {!failed && (
        <div className="os-devices">
          {buttons.map((Icon, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={focused === i}
              aria-label={`${slide.name} — ${slide.category} (${i + 1}/${buttons.length})`}
              onClick={() => toggle(i)}
            >
              <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
