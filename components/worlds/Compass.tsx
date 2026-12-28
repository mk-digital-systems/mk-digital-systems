"use client";
import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { designLabels, type DesignId } from "@/lib/design";
import { LensIcon } from "@/components/design/LensIcon";
import type { WorldData } from "./data";
import { islandOf, islands } from "./places";

/** The picture each place opens with in Kadraj. Places made of text have none. */
export function filmPicture(data: WorldData, stop: string) {
  const still = (id: string) => data.products.find((p) => p.id === id)?.still?.src;
  const own: Record<string, string | undefined> = { start: "/hero/mavi-kadraj-photo.webp", "mavi-kadraj": "/home/mavi-kadraj.webp", calismalar: still("mk-resepsiyon"), cozumler: data.solutions.items[0].image, kaynaklar: data.resources.items[0].image };
  return own[stop] ?? still(stop);
}

/** Fetches only the one picture the other world opens with at this place. */
const loading = new Map<string, Promise<unknown>>();
export function warm(data: WorldData, to: DesignId, stop: string) {
  const plate = data.products.find((p) => p.id === stop)?.plates[0]?.src;
  const src = to === "obsidian" ? filmPicture(data, stop) : plate;
  if (!src) return Promise.resolve();
  const large = to === "obsidian" && ["start", "mk-ops", "mk-adisyon", "mk-farm", "mavi-kadraj"].includes(stop);
  const sizes = to === "architecture" ? "(max-width: 899px) 70vw, 760px" : large ? "100vw" : "(max-width: 899px) 100vw, 50vw";
  const key = sizes + src;
  if (!loading.has(key)) {
    const { props } = getImageProps({ src, alt: "", fill: true, sizes });
    const img = new window.Image();
    img.sizes = props.sizes!;
    img.srcset = props.srcSet!;
    img.src = props.src;
    loading.set(key, img.decode().catch(() => loading.delete(key)));
  }
  return loading.get(key)!;
}

/** The one control that leads to the other world, at the same spot in both. */
export function Compass({ data, design, stop, onTravel }: { data: WorldData; design: DesignId; stop: string; onTravel: (to: DesignId) => void }) {
  const [look, setLook] = useState(false);
  /** The pointer still rests on the control after the move: do not open the preview over the new picture. */
  const quiet = useRef(0);
  const to: DesignId = design === "obsidian" ? "architecture" : "obsidian";
  const [action, view] = designLabels[data.locale][to];
  const name = data.places.find((p) => p.id === stop)?.name ?? "";
  // Ready the next picture once the visitor stays somewhere; phones wait for the touch.
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData || !window.matchMedia("(hover: hover)").matches) return;
    const timer = window.setTimeout(() => warm(data, to, stop), 1600);
    return () => window.clearTimeout(timer);
  }, [data, to, stop]);
  const center = islandOf.get(stop) ?? { x: 560, y: 330 };
  const picture = filmPicture(data, stop);
  return (
    <div className="compass">
      {look && (
        <div className={`compass-view is-${to}`} aria-hidden="true">
          {to === "obsidian" ? (
            <>
              {picture && <Image src={picture} alt="" fill sizes="280px" />}
              <span>{stop === "start" ? "MK Kadraj" : name}</span>
            </>
          ) : (
            <>
              <i className="compass-map">
                {islands.map((i) => (
                  <b key={i.id} className={i.id === stop ? "is-on" : ""} style={{ left: (i.x - i.w / 2 - center.x) * 0.065, top: (i.y - i.h / 2 - center.y) * 0.065, width: i.w * 0.065, height: i.h * 0.065, background: i.top, "--side": i.side } as CSSProperties} />
                ))}
              </i>
              <span>{stop === "start" ? "MK Atlas" : name}</span>
            </>
          )}
        </div>
      )}
      <button
        type="button"
        className="compass-button"
        onPointerEnter={(e) => { warm(data, to, stop); if (e.pointerType === "mouse" && e.timeStamp > quiet.current) setLook(true); }}
        onPointerLeave={() => setLook(false)}
        onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setLook(true); }}
        onBlur={() => setLook(false)}
        onClick={(e) => { const button = e.currentTarget; button.dataset.pressed = ""; window.setTimeout(() => delete button.dataset.pressed, 500); quiet.current = e.timeStamp + 1500; setLook(false); onTravel(to); }}
      >
        <LensIcon to={to} />
        <span className="compass-text"><strong>{action}</strong><small>{view}</small></span>
      </button>
    </div>
  );
}

/** The ring that opens during the move; hidden at all other times. */
export function LensRing() {
  return (
    <svg className="lens-ring" viewBox="-300 -300 600 600" aria-hidden="true">
      <circle r="283" fill="none" stroke="#0a1626" strokeWidth="30" />
      <circle r="268" fill="none" stroke="#ffb35c" strokeWidth="2.5" />
      <circle r="297" fill="none" stroke="#5d7189" strokeWidth="2" />
      {Array.from({ length: 72 }, (_, i) => <line key={i} x1={i % 6 ? 284 : 276} x2="292" stroke="#dbe9f6" strokeOpacity={i % 6 ? 0.45 : 0.95} strokeWidth="2.5" transform={`rotate(${i * 5})`} />)}
    </svg>
  );
}
