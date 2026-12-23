"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "@/config/navigation";
import { Arrow } from "@/components/brand/Arrow";
import type { WorldProduct } from "./data";
import { CtaText, FaqList, FounderText, SiteInfo, SolutionText, WorksText } from "./Sections";
import { calm, menuOpen, type WorldProps } from "./Worlds";

/** One place on the map, in world pixels. */
type Island = { id: string; x: number; y: number; w: number; h: number; d: number; top: string; side: string; ink: string };
const place = (id: string, x: number, y: number, w: number, h: number, d: number, top: string, side: string, ink = "#fff"): Island => ({ id, x, y, w, h, d, top, side, ink });
const islands: Island[] = [
  place("mk-ops", 0, -170, 1040, 800, 130, "#ff6b2c", "#c8430c", "#2b0d00"),
  place("mk-adisyon", 1260, -430, 900, 680, 100, "#2450e6", "#1433a6"),
  place("mk-farm", 1190, 430, 860, 660, 100, "#23965a", "#12673b"),
  place("mk-resepsiyon", -1150, -330, 860, 640, 90, "#0d6f86", "#07495a"),
  place("aura-gunluk", 2270, 420, 940, 760, 90, "#6a48e0", "#4427ae"),
  place("mavi-kadraj-ile-ogreniyorum", 3180, 980, 620, 460, 70, "#ffc928", "#cf9500", "#2e2000"),
  place("bebegimin-ilk-yili", 3160, 230, 560, 760, 80, "#ff9c86", "#d96650", "#3c0d04"),
  place("namehub", 560, -1290, 860, 620, 80, "#c5ee4a", "#8fb51a", "#1d2900"),
  place("mavi-kadraj", 1640, -1330, 900, 640, 90, "#123f8c", "#08265c"),
  place("kadraj-rotam", 2450, -580, 900, 640, 80, "#a8431d", "#762a0d"),
  place("mk-pati", -1000, -1120, 660, 480, 70, "#ec4a78", "#ae2350", "#36000f"),
  place("mk-traceops", -190, -1090, 620, 440, 60, "#46536a", "#2b3547"),
  place("fiyatlar", 1560, 2010, 1980, 560, 40, "#ffffff", "#a9c7d3", "#0c2340"),
  place("cozumler", 3420, 2050, 1180, 880, 70, "#0fb5a6", "#0a7d73", "#00231f"),
  place("calismalar", 3440, -850, 780, 520, 60, "#ffd9a0", "#d9a45c", "#3a1f00"),
  place("surec", 760, 3080, 2160, 560, 40, "#effaf4", "#a5cdb9", "#0c2340"),
  place("kurucu", -1080, 3080, 1080, 600, 80, "#7b2d8b", "#561c63"),
  place("sorular", 2680, 3080, 900, 600, 70, "#ffc928", "#cf9500", "#2e2000"),
  place("iletisim", -760, 2060, 1080, 520, 60, "#0c2340", "#051427"),
];
const byId = new Map(islands.map((i) => [i.id, i]));
const route = ["start", "mk-ops", "mk-adisyon", "mk-farm", "mk-resepsiyon", "mk-pati", "mk-traceops", "aura-gunluk", "bebegimin-ilk-yili", "mavi-kadraj-ile-ogreniyorum", "namehub", "mavi-kadraj", "kadraj-rotam", "calismalar", "cozumler", "fiyatlar", "surec", "kurucu", "sorular", "iletisim"];
/** Islands that are not products. */
const places = new Set(["calismalar", "cozumler", "fiyatlar", "surec", "kurucu", "sorular", "iletisim"]);
/** The piece of world the small map shows. */
const map = { x: -1800, y: -1750, w: 5950, h: 5250 };

type Cam = { x: number; y: number; s: number; rx: number; rz: number; ox: number; oy: number };
const keys = ["x", "y", "s", "rx", "rz", "ox", "oy"] as const;
const PANEL = 440;

function view(stop: string, w: number, h: number, compact: boolean): Cam {
  if (stop === "start")
    return compact
      ? { x: 40, y: 330, s: Math.min(w / 3350, h / 1500), rx: 42, rz: -8, ox: 0, oy: 24 }
      : { x: 560, y: 330, s: Math.min(w / 5000, h / 3000), rx: 46, rz: -9, ox: w * 0.075, oy: 6 };
  const i = byId.get(stop)!;
  const room = compact ? { w: w * 0.94, h: h * 0.8 } : { w: w - PANEL - 110, h: h - 190 };
  const ox = compact ? 0 : -(PANEL + 20) / 2;
  if (stop === "fiyatlar" || stop === "surec") return { x: i.x - 60, y: i.y, s: Math.min(room.w / 2180, room.h / 900), rx: 58, rz: -14, ox, oy: compact ? 50 : 150 };
  return { x: i.x, y: i.y, s: Math.min(room.w / (i.w * 1.12), room.h / (i.h * 1.12)), rx: 20, rz: -5, ox, oy: compact ? 14 : 0 };
}

/** Where each screen lies on its island, as fractions of the island; z is the hover height. */
function layout(island: Island, product: WorldProduct) {
  const { w, h } = island;
  const ps = product.plates;
  const at = (n: number, width: number, x: number, y: number, z: number) => ({ plate: ps[n], width, x, y, z });
  const ratio = (n: number) => ps[n].width / ps[n].height;
  if (product.id === "mk-ops") return [at(0, w * 0.5, w * 0.04, h * 0.05, 40), at(1, w * 0.45, w * 0.51, h * 0.11, 90), at(2, w * 0.52, w * 0.27, h * 0.52, 150)];
  if (ps.length === 3) return ps.map((_, n) => at(n, w * 0.27, w * (0.055 + n * 0.31), h * (0.1 - n * 0.02), 40 + n * 45));
  if (ps.length === 2 && ratio(1) < 1) return [at(0, w * 0.72, w * 0.05, h * 0.07, 40), at(1, h * 0.72 * ratio(1), w * 0.95 - h * 0.72 * ratio(1), h * 0.1, 120)];
  if (ps.length === 2) return [at(0, w * 0.74, w * 0.05, h * 0.07, 40), at(1, w * 0.4, w * 0.54, h * 0.34, 120)];
  if (ps.length === 1) return ratio(0) < 1 ? [at(0, h * 0.72 * ratio(0), (w - h * 0.72 * ratio(0)) / 2, h * 0.05, 70)] : [at(0, w * 0.86, w * 0.07, h * 0.06, 50)];
  return [];
}

const ground = { x: -4200, y: -3600, w: 9600, h: 7800, k: 0.25 };
/** Water, grid and shallows, painted once: as live CSS this halves the frame rate of a flight. */
function Ground() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!.getContext("2d");
    if (!c) return;
    c.setTransform(ground.k, 0, 0, ground.k, -ground.x * ground.k, -ground.y * ground.k);
    c.fillStyle = "#bfe3ea";
    c.fillRect(ground.x, ground.y, ground.w, ground.h);
    c.strokeStyle = "rgba(12,60,90,.12)";
    c.lineWidth = 4;
    c.beginPath();
    for (let x = ground.x; x <= ground.x + ground.w; x += 480) { c.moveTo(x, ground.y); c.lineTo(x, ground.y + ground.h); }
    for (let y = ground.y; y <= ground.y + ground.h; y += 480) { c.moveTo(ground.x, y); c.lineTo(ground.x + ground.w, y); }
    c.stroke();
    const rings: [number, string][] = [[300, "rgba(214,240,243,.3)"], [170, "rgba(222,244,245,.42)"], [70, "rgba(231,248,247,.62)"], [0, "#d6eff1"]];
    for (const [grow, color] of rings) {
      c.fillStyle = color;
      islands.forEach((i, n) => {
        const w = i.w + grow * 2, h = i.h + grow * 2;
        c.save();
        c.translate(i.x, i.y);
        c.rotate(((((n * 47) % 24) - 12) * Math.PI) / 180);
        c.translate(-w / 2, -h / 2);
        c.beginPath();
        c.ellipse(w * 0.46, h * 0.57, w * 0.46, h * 0.57, 0, Math.PI, Math.PI * 1.5);
        c.ellipse(w * 0.46, h * 0.44, w * 0.54, h * 0.44, 0, Math.PI * 1.5, Math.PI * 2);
        c.ellipse(w * 0.59, h * 0.44, w * 0.41, h * 0.56, 0, 0, Math.PI * 0.5);
        c.ellipse(w * 0.59, h * 0.57, w * 0.59, h * 0.43, 0, Math.PI * 0.5, Math.PI);
        c.fill();
        c.restore();
      });
    }
  }, []);
  return <canvas ref={canvas} className="at-ground" aria-hidden="true" width={ground.w * ground.k} height={ground.h * ground.k} />;
}

const depths = [0, 1, 2, 3, 4, 5, 6];
/** Real extruded letters: the same words stacked in depth. Only the top copy is read out. */
function Solid({ children }: { children: string }) {
  return (
    <>
      {depths.map((n) => (
        <span key={n} className="at-solid" aria-hidden="true" style={{ "--n": n } as CSSProperties}>{children}</span>
      ))}
      <span className="at-face">{children}</span>
    </>
  );
}

/** A block standing on an island. */
function Tower({ left, width, tall, label, picked, onPick }: { left: number; width: number; tall: number; label: string; picked?: boolean; onPick?: () => void }) {
  return (
    <span className={`at-tower ${picked ? "is-picked" : ""}`} style={{ left, width, "--tall": `${tall}px` } as CSSProperties} onClick={onPick}>
      <span className="tw is-front"><em>{label}</em></span><span className="tw is-right" /><span className="tw is-left" /><span className="tw is-top" />
    </span>
  );
}

export function Atlas({ data, start, onTravel, onStop }: WorldProps) {
  const { ui } = data;
  const byProduct = useMemo(() => new Map<string, WorldProduct>(data.products.map((p) => [p.id, p])), [data]);
  const order = useMemo(() => route.filter((id) => id === "start" || places.has(id) || byProduct.has(id)), [byProduct]);
  const shown = useMemo(() => islands.filter((i) => order.includes(i.id)), [order]);
  const labels: Record<string, string> = { start: "MK Atlas", calismalar: ui.works, cozumler: data.nav.solutions, fiyatlar: ui.prices, surec: ui.process, kurucu: ui.founder, sorular: ui.questions, iletisim: data.nav.contact };
  const nameOf = (id: string) => byProduct.get(id)?.name ?? labels[id];
  const seas = [
    { name: data.solutions.items[2].name, x: -1500, y: 20 },
    { name: data.solutions.items[3].name, x: 1960, y: 850 },
    { name: data.solutions.items[0].name, x: 700, y: -1760 },
  ];
  const [stop, setStop] = useState(order.includes(start) ? start : "start");
  const [free, setFree] = useState(false);
  const [compact, setCompact] = useState(false);
  const [tower, setTower] = useState(data.pricing.items[0].id);
  const [lens, setLens] = useState<string | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const finder = useRef<HTMLButtonElement>(null);
  const cam = useRef<Cam | null>(null);
  const flight = useRef<{ from: Cam; to: Cam; t0: number; ms: number } | null>(null);
  const tilt = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const glide = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const current = useRef(stop);

  const tick = useCallback(function tick(now: number) {
    frame.current = 0;
    if (!world.current) return;
    const c = cam.current!;
    let more = false;
    const f = flight.current;
    if (f) {
      const t = Math.min(1, Math.max(0, (now - f.t0) / f.ms));
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      for (const k of keys) c[k] = f.from[k] + (f.to[k] - f.from[k]) * e;
      // Climb a little in the middle of a long flight, like a real camera move.
      const far = Math.hypot(f.to.x - f.from.x, f.to.y - f.from.y);
      c.s *= 1 - Math.sin(Math.PI * e) * Math.min(0.42, far / 5200);
      if (t < 1) more = true;
      else flight.current = null;
    }
    const g = glide.current;
    if (Math.abs(g.x) + Math.abs(g.y) > 0.3) {
      c.x += g.x; c.y += g.y; g.x *= 0.92; g.y *= 0.92;
      more = true;
    }
    const m = tilt.current;
    m.x += (m.tx - m.x) * 0.08; m.y += (m.ty - m.y) * 0.08;
    if (Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) > 0.002) more = true;
    world.current!.style.transform = `translate3d(${c.ox}px,${c.oy}px,0) scale(${c.s}) rotateX(${c.rx - m.y * 4}deg) rotateZ(${c.rz + m.x * 5}deg) translate3d(${-c.x}px,${-c.y}px,0)`;
    // In flight the browser moves finished pictures; at rest it draws them sharp again.
    world.current.classList.toggle("is-moving", more);
    if (more) frame.current = requestAnimationFrame(tick);
  }, []);
  const wake = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(tick);
  }, [tick]);

  const fly = useCallback((to: string, ms = 1250) => {
    const box = stage.current;
    if (!box) return;
    const target = view(to, box.clientWidth, box.clientHeight, window.innerWidth < 900);
    glide.current = { x: 0, y: 0 };
    current.current = to;
    setStop(to);
    setFree(false);
    onStop(to);
    if (!cam.current || calm() || ms === 0) {
      cam.current = target;
      flight.current = null;
    } else flight.current = { from: { ...cam.current }, to: target, t0: performance.now(), ms };
    wake();
  }, [wake, onStop]);

  const byHand = useRef(false);
  const step = useCallback((by: number) => {
    const next = order[(order.indexOf(current.current) + by + order.length) % order.length];
    fly(next);
  }, [fly, order]);

  // Arrival: the camera comes down from straight above.
  useEffect(() => {
    const box = stage.current!;
    const small = window.innerWidth < 900;
    setCompact(small);
    const first = view(current.current, box.clientWidth, box.clientHeight, small);
    cam.current = calm() ? first : { ...first, s: first.s * 0.62, rx: 8, rz: first.rz + 16 };
    if (calm()) wake();
    else {
      flight.current = { from: { ...cam.current }, to: first, t0: performance.now() + 60, ms: 1700 };
      wake();
    }
    const resize = () => {
      setCompact(window.innerWidth < 900);
      fly(current.current, 0);
      // Turning the phone changes the card width: keep the open card in place.
      const list = cards.current!;
      byHand.current = false;
      if (window.innerWidth < 900) list.scrollTo({ left: order.indexOf(current.current) * list.clientWidth, behavior: "instant" });
    };
    let ready = false;
    const skipFirst = new ResizeObserver(() => { if (ready) resize(); ready = true; });
    skipFirst.observe(box);
    return () => {
      skipFirst.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [fly, wake, order]);

  // Wheel travels from place to place; Ctrl/pinch zooms.
  useEffect(() => {
    const node = stage.current!;
    let sum = 0, locked = 0, last = 0;
    const wheel = (e: WheelEvent) => {
      if (window.innerWidth < 900) return;
      e.preventDefault();
      if (e.ctrlKey) {
        flight.current = null;
        cam.current!.s = Math.min(1.6, Math.max(0.16, cam.current!.s * Math.exp(-e.deltaY * 0.006)));
        return wake();
      }
      const quiet = e.timeStamp - last > 180;
      last = e.timeStamp;
      if (e.timeStamp < locked) return;
      if (quiet) sum = 0;
      sum += e.deltaY;
      if (Math.abs(sum) < 50) return;
      locked = e.timeStamp + 1000;
      step(sum > 0 ? 1 : -1);
      sum = 0;
    };
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || menuOpen()) return;
      // Inside a text card the up and down keys keep scrolling the text.
      if (e.key.startsWith("Arrow") && !["ArrowLeft", "ArrowRight"].includes(e.key) && (e.target as Element).closest?.(".at-card")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") step(1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") step(-1);
      else if (e.key === "Escape") fly("start");
      else return;
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || calm()) return;
      tilt.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      tilt.current.ty = (e.clientY / window.innerHeight) * 2 - 1;
      wake();
    };
    node.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      node.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointermove", move);
    };
  }, [fly, step, wake]);

  // Phones: swiping the cards moves the camera, as in a maps app.
  useEffect(() => {
    const list = cards.current!;
    let timer = 0;
    // A scroll the camera asked for must not steer the camera back.
    const touch = () => { byHand.current = true; };
    const settle = () => {
      if (window.innerWidth >= 900 || !byHand.current) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const next = order[Math.round(list.scrollLeft / list.firstElementChild!.getBoundingClientRect().width)];
        if (next && next !== current.current) fly(next, 1000);
      }, 90);
    };
    list.addEventListener("scroll", settle, { passive: true });
    list.addEventListener("pointerdown", touch, { passive: true });
    list.addEventListener("wheel", touch, { passive: true });
    return () => {
      window.clearTimeout(timer);
      list.removeEventListener("scroll", settle);
      list.removeEventListener("pointerdown", touch);
      list.removeEventListener("wheel", touch);
    };
  }, [fly, order]);
  useEffect(() => {
    const list = cards.current!;
    if (!compact) return;
    const width = list.firstElementChild!.getBoundingClientRect().width;
    const left = order.indexOf(stop) * width;
    if (Math.abs(list.scrollLeft - left) > width / 2) {
      byHand.current = false;
      list.scrollTo({ left, behavior: calm() || Math.abs(list.scrollLeft - left) > width * 1.5 ? "auto" : "smooth" });
    }
  }, [stop, compact, order]);

  // Drag the map.
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const toWorld = (dx: number, dy: number) => {
    const c = cam.current!;
    const a = (-c.rz * Math.PI) / 180;
    const x = dx / c.s, y = dy / (c.s * Math.max(0.35, Math.cos((c.rx * Math.PI) / 180)));
    return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
  };
  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, moved: 0 };
    glide.current = { x: 0, y: 0 };
  };
  const dragging = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.moved += Math.abs(dx) + Math.abs(dy);
    d.x = e.clientX; d.y = e.clientY;
    if (d.moved < 8) return;
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    flight.current = null;
    const by = toWorld(dx, dy);
    cam.current!.x -= by.x; cam.current!.y -= by.y;
    glide.current = { x: -by.x * 0.5, y: -by.y * 0.5 };
    setFree(true);
    wake();
  };
  const up = () => {
    window.setTimeout(() => (drag.current = null), 0);
  };
  const zoom = (by: number) => {
    const c = cam.current!;
    flight.current = { from: { ...c }, to: { ...c, s: Math.min(1.6, Math.max(0.16, c.s * by)) }, t0: performance.now(), ms: 350 };
    wake();
  };

  // The viewfinder: click it, or carry it over an island and let go.
  const carry = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const under = (x: number, y: number) => {
    for (const el of document.elementsFromPoint(x, y)) {
      const id = el.closest<HTMLElement>("[data-island]")?.dataset.island;
      if (id && byProduct.has(id)) return id;
    }
    return null;
  };
  const shoot = (id: string) => {
    const box = finder.current!.querySelector(".vf-glass")!.getBoundingClientRect();
    onTravel(id, { left: box.left, top: box.top, width: box.width, height: box.height });
  };
  const seen = byProduct.get(lens ?? stop);
  const lensStill = seen?.still?.src ?? "/hero/mavi-kadraj-photo.webp";
  const price = data.pricing.items.find((i) => i.id === tower)!;

  return (
    <div className={`world at ${start === "start" ? "is-intro" : ""} ${free ? "is-free" : ""}`} data-stop={stop}>
      <div className="at-stage" ref={stage} onPointerDown={down} onPointerMove={dragging} onPointerUp={up} onPointerCancel={up}>
        <div className="at-world" ref={world}>
          <Ground />
          {seas.map((sea) => (
            <span key={sea.name} className="at-sea" aria-hidden="true" style={{ left: sea.x, top: sea.y }}>{sea.name}</span>
          ))}
          <h1 id="world-title" tabIndex={-1} className="at-title">
            <span className="at-line"><Solid>{data.hero.title}</Solid></span>{" "}
            <span className="at-line"><Solid>{data.hero.accent}</Solid></span>
          </h1>
          {shown.map((i, n) => {
            const product = byProduct.get(i.id);
            const label = nameOf(i.id);
            return (
              <div
                key={i.id}
                data-island={i.id}
                role="button"
                tabIndex={compact ? -1 : 0}
                aria-label={label}
                aria-current={stop === i.id ? "true" : undefined}
                className={`at-island at-${i.id} ${stop === i.id && !free ? "is-on" : ""} ${lens === i.id ? "is-aimed" : ""}`}
                style={{ left: i.x - i.w / 2, top: i.y - i.h / 2, width: i.w, height: i.h, "--d": `${i.d}px`, "--top": i.top, "--side": i.side, "--ink": i.ink, "--wait": `${200 + n * 55}ms` } as CSSProperties}
                onClick={() => { if (!drag.current || drag.current.moved < 8) fly(i.id); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fly(i.id); } }}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) fly(i.id); }}
              >
                <span className="at-wall is-front" /><span className="at-wall is-right" /><span className="at-wall is-left" />
                <span className="at-top" />
                {product && layout(i, product).map((p, k) => (
                  <span key={k} className="at-plate" style={{ left: p.x, top: p.y, width: p.width, aspectRatio: `${p.plate.width}/${p.plate.src.includes("adisyon-kitchen") ? 890 : p.plate.height}`, "--z": `${p.z}px`, "--k": k } as CSSProperties}>
                    <Image src={p.plate.src} alt="" fill sizes="(max-width: 899px) 70vw, 760px" draggable={false} loading={n < 5 ? "eager" : "lazy"} />
                  </span>
                ))}
                {product && <span className={`at-name ${product.plates.length ? "" : "is-big"}`}><b data-shadow={product.name}>{product.name}</b></span>}
                {i.id === "cozumler" && data.solutions.items.map((item, k) => (
                  <span key={item.id} className="at-plate" style={{ left: 60 + (k % 2) * 545, top: 50 + Math.floor(k / 2) * 345, width: 515, aspectRatio: "1.6", "--z": `${40 + k * 26}px`, "--k": k } as CSSProperties}>
                    <Image src={item.image} alt="" fill sizes="(max-width: 899px) 40vw, 400px" draggable={false} loading="lazy" />
                  </span>
                ))}
                {i.id === "calismalar" && data.products.filter((p) => p.story).map((p, k) => (
                  <span key={p.id} className="at-plate" style={{ left: 34 + k * 196, top: 36 + k * 44, width: 320, aspectRatio: "5/3", "--z": `${40 + k * 44}px`, "--k": k } as CSSProperties}>
                    <Image src={p.still!.src} alt="" fill sizes="(max-width: 899px) 40vw, 400px" draggable={false} loading="lazy" />
                  </span>
                ))}
                {(i.id === "calismalar" || i.id === "cozumler") && <span className="at-name"><b data-shadow={label}>{label}</b></span>}
                {(i.id === "sorular" || i.id === "iletisim") && <span className="at-name is-big"><b data-shadow={label}>{label}</b></span>}
                {i.id === "kurucu" && <span className="at-name is-big"><b data-shadow={data.founder.name}>{data.founder.name}</b></span>}
                {(i.id === "sorular" || i.id === "iletisim") && (
                  <span className="at-glyph">{depths.map((n) => <span key={n} style={{ "--n": n } as CSSProperties}>{i.id === "sorular" ? "?" : "@"}</span>)}</span>
                )}
                {i.id === "fiyatlar" && data.pricing.items.map((item, k) => (
                  <Tower key={item.id} left={60 + k * 172} width={136} tall={item.price ? 40 + (item.value / 35000) * 520 : 150} label={item.price?.replace(" TL", "") ?? ""} picked={tower === item.id} onPick={() => setTower(item.id)} />
                ))}
                {i.id === "surec" && data.process.steps.map((item, k, all) => {
                  const wide = (i.w - 120) / all.length;
                  return <Tower key={item.title} left={60 + k * wide} width={wide - 40} tall={90 + k * 85} label={item.title} />;
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Every place has its text in the page; only the current one is shown. */}
      <div className="at-cards" ref={cards}>
        <section className="at-card is-start" inert={!compact && stop !== "start"} data-on={stop === "start" && !free ? "" : undefined}>
          <p className="at-intro">{data.hero.description}</p>
          <div className="at-actions">
            <a className="at-button" href={data.contact.whatsapp} target="_blank" rel="noopener noreferrer">{data.hero.primary}<Arrow diagonal /></a>
            <button type="button" className="at-text" onClick={() => fly("mk-ops")}>{data.hero.secondary}<Arrow /></button>
          </div>
        </section>
        {order.slice(1).map((id) => {
          const product = byProduct.get(id);
          const on = stop === id && !free;
          const props = { className: "at-card", inert: !compact && !on, "data-on": on ? "" : undefined, "aria-labelledby": `at-${id}`, style: { "--c": byId.get(id)!.top, "--cs": byId.get(id)!.side } as CSSProperties };
          const head = (title: string, text?: string) => <><h2 id={`at-${id}`}>{title}</h2>{text && <p className="at-sum">{text}</p>}</>;
          if (product)
            return (
              <section key={id} {...props}>
                {head(product.name)}
                <p className="at-kind">{[product.category, product.status].filter(Boolean).join(" · ")}</p>
                <p className="at-sum">{product.summary}</p>
                {product.features.length > 0 && <ul className="at-features">{product.features.map((f) => <li key={f}>{f}</li>)}</ul>}
                <div className="at-actions">
                  {product.link && <a className="at-button" href={product.link.url} target="_blank" rel="noopener noreferrer">{product.link.label}<Arrow diagonal /></a>}
                  <Link className="at-text" href={product.href} prefetch={false}>{ui.details}<Arrow /></Link>
                  {product.story && <Link className="at-text at-story" href={product.story.href}>{product.story.label}<Arrow /></Link>}
                </div>
              </section>
            );
          if (id === "fiyatlar")
            return (
              <section key={id} {...props} className="at-card is-prices">
                {head(data.pricing.title)}
                <ul className="at-levels">
                  {data.pricing.items.map((item) => (
                    <li key={item.id}>
                      <button type="button" aria-pressed={tower === item.id} onClick={() => setTower(item.id)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setTower(item.id); }}>
                        <span>{item.title}</span>{item.price && <b>{item.price}</b>}
                      </button>
                    </li>
                  ))}
                </ul>
                {data.pricing.quote && <p className="at-quote">{data.pricing.quote}</p>}
                <p className="at-sum" aria-live="polite">{price.description}</p>
                <a className="at-button" href={price.href} target="_blank" rel="noopener noreferrer">{data.pricing.cta}<Arrow diagonal /></a>
                <p className="at-note">{data.pricing.disclaimer}</p>
                <Link className="ws-link" href={{ pathname: "/solutions", hash: "pricing" }}>{data.pricing.all}<Arrow /></Link>
              </section>
            );
          return (
            <section key={id} {...props} className={`at-card is-text is-${id}`} tabIndex={id === "surec" ? 0 : undefined}>
              {id === "calismalar" && <>{head(data.works.title)}<WorksText data={data} /></>}
              {id === "cozumler" && (
                <>
                  {head(data.solutions.title, data.solutions.description)}
                  {data.solutions.items.map((item) => <div key={item.id} className="ws-block"><SolutionText data={data} item={item} /></div>)}
                  <Link className="ws-link" href="/solutions">{data.solutions.all}<Arrow /></Link>
                </>
              )}
              {id === "surec" && (
                <>
                  {head(data.process.title, data.process.description)}
                  <ol className="at-steps">{data.process.steps.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.description}</p></li>)}</ol>
                </>
              )}
              {id === "kurucu" && <>{head(data.founder.title)}<FounderText data={data} /></>}
              {id === "sorular" && <>{head(data.faq.title)}<FaqList data={data} /></>}
              {id === "iletisim" && <>{head(data.cta.title)}<CtaText data={data} button="at-button" /><SiteInfo data={data} /></>}
            </section>
          );
        })}
      </div>

      <div className="at-dock">
        <div className="at-mini" aria-hidden="true">
          {shown.map((i) => (
            <button key={i.id} type="button" tabIndex={-1} title={nameOf(i.id)} className={stop === i.id ? "is-on" : ""} onClick={() => fly(i.id)}
              style={{ left: `${((i.x - i.w / 2 - map.x) / map.w) * 100}%`, top: `${((i.y - i.h / 2 - map.y) / map.h) * 100}%`, width: `${(i.w / map.w) * 100}%`, height: `${(i.h / map.h) * 100}%`, background: i.top }} />
          ))}
        </div>
        <div className="at-keys">
          <button type="button" aria-label={ui.prev} onClick={() => step(-1)}><Arrow className="is-back" /></button>
          <span aria-live="polite">{nameOf(stop)}</span>
          <button type="button" aria-label={ui.next} onClick={() => step(1)}><Arrow /></button>
          <button type="button" className="at-zoom" aria-label={ui.zoomOut} onClick={() => zoom(1 / 1.35)}>−</button>
          <button type="button" className="at-zoom" aria-label={ui.zoomIn} onClick={() => zoom(1.35)}>+</button>
        </div>
      </div>

      <button
        ref={finder}
        type="button"
        className="vf"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); carry.current = { x: e.clientX, y: e.clientY, moved: false }; }}
        onPointerMove={(e) => {
          const c = carry.current;
          if (!c) return;
          const dx = e.clientX - c.x, dy = e.clientY - c.y;
          if (!c.moved && Math.hypot(dx, dy) < 6) return;
          c.moved = true;
          e.currentTarget.style.translate = `${dx}px ${dy}px`;
          e.currentTarget.classList.add("is-carried");
          const box = e.currentTarget.querySelector(".vf-glass")!.getBoundingClientRect();
          setLens(under(box.left + box.width / 2, box.top + box.height / 2));
        }}
        onPointerUp={(e) => {
          if (carry.current?.moved && lens) shoot(lens);
          e.currentTarget.classList.remove("is-carried");
          e.currentTarget.style.translate = "";
          setLens(null);
          window.setTimeout(() => (carry.current = null), 0);
        }}
        onClick={() => { if (!carry.current?.moved) shoot(stop); }}
      >
        <span className="vf-glass"><Image src={lensStill} alt="" fill sizes="260px" draggable={false} /></span>
        <span className="vf-text">{ui.toKadraj}</span>
      </button>
    </div>
  );
}
