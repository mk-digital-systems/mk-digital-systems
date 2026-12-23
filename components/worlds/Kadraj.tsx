"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "@/config/navigation";
import { Arrow } from "@/components/brand/Arrow";
import type { WorldProduct } from "./data";
import { CtaText, FaqList, FounderText, SiteInfo, SolutionText, WorksText } from "./Sections";
import { calm, menuOpen, type WorldProps } from "./Worlds";

type FeatureId = "mk-ops" | "mk-adisyon" | "mk-farm";
/** The part of a real screen the camera focuses on, in fractions of that screen. */
type Focus = { plate: number; x: number; y: number; w: number; h: number; zoom: number };
const features: Record<FeatureId, { origin: string; mood: string; focus: Focus[] }> = {
  "mk-ops": { origin: "46% 38%", mood: "#ff7a3d", focus: [
    { plate: 0, x: 0.66, y: 0.145, w: 0.17, h: 0.13, zoom: 1.5 }, { plate: 1, x: 0.01, y: 0.235, w: 0.98, h: 0.075, zoom: 1.08 }, { plate: 2, x: 0.27, y: 0.12, w: 0.72, h: 0.86, zoom: 1.05 } ] },
  "mk-adisyon": { origin: "42% 40%", mood: "#5f8dff", focus: [
    { plate: 0, x: 0.01, y: 0.14, w: 0.24, h: 0.66, zoom: 1.35 }, { plate: 0, x: 0.01, y: 0.02, w: 0.62, h: 0.12, zoom: 1.2 }, { plate: 1, x: 0.05, y: 0.08, w: 0.9, h: 0.3, zoom: 1 } ] },
  "mk-farm": { origin: "56% 38%", mood: "#4cc987", focus: [
    { plate: 0, x: 0.17, y: 0.23, w: 0.8, h: 0.155, zoom: 1.12 }, { plate: 0, x: 0.695, y: 0.43, w: 0.28, h: 0.36, zoom: 1.45 }, { plate: 1, x: 0.03, y: 0.03, w: 0.94, h: 0.24, zoom: 1 } ] },
};
const featureIds = Object.keys(features) as FeatureId[];

type Scene = { id: string; at: number; len: number };
/** Lengths in screens of scrolling. Scenes overlap by one lens opening. */
const lengths: [string, number][] = [["start", 1.1], ["mk-ops", 2.8], ["mk-adisyon", 2.8], ["mk-farm", 2.8], ["seckin", 1], ["calismalar", 1.2], ["cozumler", 2.2], ["surec", 1.8], ["fiyatlar", 2.4], ["kaynaklar", 1.6], ["kurucu", 0.9], ["sorular", 1], ["iletisim", 0.8]];
const OPEN = 0.75;
const scenes: Scene[] = lengths.map(([id, len], i) => ({ id, len, at: lengths.slice(0, i).reduce((sum, [, l]) => sum + l + OPEN, 0) }));
const indexOf = (id: string) => scenes.findIndex((s) => s.id === id);
const at = (id: string) => scenes[indexOf(id)];
const total = scenes.at(-1)!.at + scenes.at(-1)!.len;
/** Where a jump to a scene comes to rest: just after its opening. */
const settleAt = (i: number) => scenes[i].at + (i === 0 ? 0 : 0.02);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Eight aperture blades around a point, r = 0 closed … 1 covers the screen. */
function iris(r: number, w: number, h: number, cx: number, cy: number) {
  const R = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.1 * r;
  const turn = (1 - r) * 1.1;
  return `polygon(${Array.from({ length: 8 }, (_, i) => {
    const a = turn + (i * Math.PI) / 4;
    return `${(cx + Math.cos(a) * R).toFixed(1)}px ${(cy + Math.sin(a) * R).toFixed(1)}px`;
  }).join(",")})`;
}
/** Text taller (or wider) than the screen moves with the film instead of scrolling on its own. */
const rollRoom = (roll: HTMLElement) => {
  const box = roll.parentElement!;
  return roll.dataset.roll === "x" ? Math.max(0, roll.scrollWidth - box.clientWidth) : Math.max(0, roll.offsetHeight - box.clientHeight);
};
const crop = (src: string) => src.includes("adisyon-kitchen"); // hides the old product name in the header bar

function Words({ text }: { text: string }) {
  return <>{text.split(" ").map((word, i) => <span key={i} className="kd-word" style={{ "--i": i } as CSSProperties}>{word}{" "}</span>)}</>;
}

export function Kadraj({ data, start, onTravel, onStop }: WorldProps) {
  const { ui } = data;
  const byProduct = useMemo(() => new Map<string, WorldProduct>(data.products.map((p) => [p.id, p])), [data]);
  const others = useMemo(() => data.products.filter((p) => !(p.id in features)), [data]);
  const [scene, setScene] = useState(0);
  const [beat, setBeat] = useState(0);
  const [pick, setPick] = useState(() => (others.some((p) => p.id === start) ? start : others[0].id));
  const [level, setLevel] = useState(0);
  const [axis, setAxis] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const shots = useRef<(HTMLElement | null)[]>([]);
  const head = useRef<HTMLSpanElement>(null);
  const ring = useRef<SVGGElement>(null);
  const items = data.pricing.items;

  const goTo = useCallback((position: number, smooth = true) => {
    window.scrollTo({ top: position * window.innerHeight, behavior: smooth && !calm() ? "smooth" : "instant" });
  }, []);

  useEffect(() => {
    let frame = 0, eased = -1;
    const still = calm();
    const draw = () => {
      frame = 0;
      const w = window.innerWidth, h = window.innerHeight;
      const target = window.scrollY / h;
      eased = eased < 0 || still ? target : eased + (target - eased) * 0.16;
      if (Math.abs(target - eased) < 0.0008) eased = target;
      let top = 0;
      scenes.forEach((s, i) => {
        const node = shots.current[i]!;
        const open = i === 0 ? 1 : clamp((eased - s.at + OPEN) / OPEN);
        const next = scenes[i + 1];
        const covered = next ? eased >= next.at : false;
        const visible = open > 0 && !covered;
        node.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        if (open > 0.5) top = i;
        const e = 1 - Math.pow(1 - open, 2);
        node.style.clipPath = open >= 1 ? "none" : still ? (open > 0.5 ? "none" : "circle(0)") : iris(e, w, h, w * 0.5, h * 0.46);
        const p = clamp((eased - s.at) / s.len);
        node.style.setProperty("--p", p.toFixed(4));
        node.style.setProperty("--in", e.toFixed(4));
        node.style.setProperty("--out", next ? clamp((eased - next.at + OPEN) / OPEN).toFixed(4) : "0");
        if (s.id in features) {
          const b = p < 0.26 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
          if (i === top) setBeat(b);
          node.style.setProperty("--push", clamp(p / 0.3).toFixed(4));
        }
        const roll = node.querySelector<HTMLElement>("[data-roll]");
        if (roll) {
          const by = (-p * rollRoom(roll)).toFixed(1);
          roll.style.transform = roll.dataset.roll === "x" ? `translateX(${by}px)` : `translateY(${by}px)`;
        }
        if (s.id === "cozumler") setAxis(Math.min(3, Math.floor(p * 4)));
        if (s.id === "fiyatlar") {
          const f = p * (items.length - 1);
          setLevel(Math.round(f));
          ring.current?.setAttribute("transform", `rotate(${(-f * 15).toFixed(2)})`);
        }
      });
      setScene(top);
      head.current!.style.left = `${clamp(eased / total) * 100}%`;
      if (eased !== target) frame = requestAnimationFrame(draw);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const first = Math.max(0, indexOf(others.some((p) => p.id === start) ? "seckin" : start));
    window.scrollTo({ top: (first === 0 ? 0 : settleAt(first)) * window.innerHeight, behavior: "instant" });
    draw();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    // Opening an answer changes the height of the text.
    const node = root.current!;
    node.addEventListener("toggle", wake, true);
    // Keyboard focus on something outside the picture moves the film to it.
    const focus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!el.matches(":focus-visible")) return;
      const scene = scenes[shots.current.findIndex((shot) => shot?.contains(el))];
      const axisNode = el.closest<HTMLElement>("[data-axis]");
      const roll = el.closest<HTMLElement>("[data-roll]");
      if (!scene) return;
      if (axisNode) return goTo(scene.at + ((Number(axisNode.dataset.axis) + 0.5) / 4) * scene.len, false);
      const room = roll ? rollRoom(roll) : 0;
      if (!roll || !room) return;
      const a = el.getBoundingClientRect(), b = roll.getBoundingClientRect(), box = roll.parentElement!;
      const offset = roll.dataset.roll === "x" ? a.left - b.left - box.clientWidth * 0.3 : a.top - b.top - box.clientHeight * 0.3;
      goTo(scene.at + clamp(offset / room) * scene.len, false);
    };
    node.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      node.removeEventListener("toggle", wake, true);
      node.removeEventListener("focusin", focus);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
  }, [items.length, others, start, goTo]);

  const place = scenes[scene].id === "seckin" ? pick : scenes[scene].id;
  useEffect(() => onStop(place), [place, onStop]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (menuOpen() || e.altKey || e.ctrlKey || e.metaKey || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      const by = e.key === "ArrowRight" ? 1 : -1;
      const next = Math.min(scenes.length - 1, Math.max(0, scene + by));
      e.preventDefault();
      goTo(settleAt(next));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [scene, goTo]);

  const back = () => {
    const w = window.innerWidth, h = window.innerHeight;
    const small = w < 900;
    const width = small ? w * 0.5 : 300, height = small ? h * 0.18 : 190;
    onTravel(place, { left: small ? w * 0.25 : (w - 460) / 2 - width / 2, top: (small ? h * 0.28 : h / 2) - height / 2, width, height });
  };
  const names: Record<string, string> = { start: "MK Kadraj", seckin: ui.others, calismalar: ui.works, cozumler: data.nav.solutions, kurucu: ui.founder, surec: ui.process, fiyatlar: ui.prices, kaynaklar: data.resources.label, sorular: ui.questions, iletisim: data.nav.contact };
  const thumbs: Record<string, string | undefined> = { start: "/hero/mavi-kadraj-photo.webp", seckin: byProduct.get("aura-gunluk")?.still?.src, calismalar: byProduct.get("mavi-kadraj")?.still?.src, cozumler: byProduct.get("namehub")?.still?.src, kaynaklar: data.resources.items[0].image };
  const isOn = (id: string) => scenes[scene].id === id;
  /** Shared attributes of a scene. */
  const shot = (id: string, look: string) => ({
    ref: (n: HTMLElement | null) => { shots.current[indexOf(id)] = n; },
    className: `kd-shot ${look}`,
    inert: !isOn(id),
  });
  const chosen = byProduct.get(pick)!;
  const item = items[level];

  return (
    <div className="world kd" ref={root}>
      <div className="kd-length" style={{ height: `${(total + 1) * 100}vh` }} aria-hidden="true" />
      <div className="kd-stage">
        <section {...shot("start", "kd-open")} aria-labelledby="world-title">
          <div className="kd-photo"><Image src="/hero/mavi-kadraj-photo.webp" alt="" fill sizes="100vw" priority /></div>
          <div className="kd-horizon" aria-hidden="true" />
          <h1 id="world-title" tabIndex={-1}>
            <span className="kd-row"><Words text={data.hero.title} /></span>
            <span className="kd-row is-second"><Words text={data.hero.accent} /></span>
          </h1>
          <div className="kd-lead">
            <p>{data.hero.description}</p>
            <div className="kd-actions">
              <a className="kd-button" href={data.contact.whatsapp} target="_blank" rel="noopener noreferrer">{data.hero.primary}<Arrow diagonal /></a>
              <button type="button" className="kd-link" onClick={() => goTo(settleAt(1))}>{data.hero.secondary}<Arrow /></button>
            </div>
          </div>
        </section>

        {featureIds.map((id) => {
          const product = byProduct.get(id)!;
          const story = product.story!;
          const feature = features[id];
          const live = isOn(id);
          const focus = feature.focus[Math.max(0, beat - 1)];
          return (
            <section key={id} {...shot(id, `kd-film is-beat-${live ? beat : 0}`)} aria-labelledby={`kd-${id}`} style={{ "--mood": feature.mood, "--origin": feature.origin } as CSSProperties}>
              <div className="kd-still"><Image src={product.still!.src} alt="" fill sizes="100vw" loading="eager" /></div>
              <div className="kd-poster">
                <h2 id={`kd-${id}`}><span>{product.name}</span></h2>
                <p>{story.headline}</p>
              </div>
              <div className="kd-screen" aria-hidden="true">
                {product.plates.map((plate, n) => {
                  const on = focus.plate === n;
                  const mine = on ? focus : feature.focus.find((f) => f.plate === n);
                  if (!mine) return null;
                  const ratio = crop(plate.src) ? 1600 / 890 : plate.width / plate.height;
                  return (
                    <div key={plate.src} className={`kd-plate ${on ? "is-on" : ""}`} style={{ "--ratio": ratio, transformOrigin: `${(mine.x + mine.w / 2) * 100}% ${(mine.y + mine.h / 2) * 100}%`, "--zoom": live && beat > 0 ? mine.zoom : 1 } as CSSProperties}>
                      <Image src={plate.src} alt="" fill sizes="(max-width: 899px) 92vw, 60vw" />
                      <i className="kd-af" style={{ left: `${mine.x * 100}%`, top: `${mine.y * 100}%`, width: `${mine.w * 100}%`, height: `${mine.h * 100}%` }} />
                    </div>
                  );
                })}
              </div>
              <div className="kd-script">
                <div className={beat === 1 && live ? "is-on" : ""}><p>{story.problem}</p></div>
                <div className={beat === 2 && live ? "is-on" : ""}><p>{story.solution}</p></div>
                <div className={beat === 3 && live ? "is-on" : ""}>
                  <ul>{story.modules.map((m) => <li key={m}>{m}</li>)}</ul>
                  <div className="kd-actions">
                    {product.link && <a className="kd-button" href={product.link.url} target="_blank" rel="noopener noreferrer">{product.link.label}<Arrow diagonal /></a>}
                    <Link className="kd-link" href={product.href} prefetch={false}>{ui.details}<Arrow /></Link>
                    <Link className="kd-link kd-story" href={story.href}>{story.label}<Arrow /></Link>
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        <section {...shot("seckin", "kd-sheet")} aria-labelledby="kd-pick">
          <div className="kd-loupe">
            <div className="kd-loupe-glass" key={chosen.id}>
              {chosen.still ? <Image src={chosen.still.src} alt="" fill sizes="(max-width: 899px) 100vw, 50vw" loading="eager" /> : <span>{chosen.name}</span>}
            </div>
            <div aria-live="polite">
              <h2 id="kd-pick" style={{ "--len": chosen.name.length } as CSSProperties}>{chosen.name}</h2>
              <p className="kd-kind">{[chosen.category, chosen.status].filter(Boolean).join(" · ")}</p>
              <p>{chosen.summary}</p>
            </div>
            <div className="kd-actions">
              {chosen.link && <a className="kd-button" href={chosen.link.url} target="_blank" rel="noopener noreferrer">{chosen.link.label}<Arrow diagonal /></a>}
              <Link className="kd-link" href={chosen.href} prefetch={false}>{ui.details}<Arrow /></Link>
            </div>
          </div>
          <div className="kd-strips">
            {[0, 1, 2].map((row) => (
              <div key={row} className="kd-strip" style={{ "--dir": row % 2 ? 1 : -1 } as CSSProperties}>
                {others.slice(row * 3, row * 3 + 3).map((p) => (
                  <button key={p.id} type="button" aria-pressed={pick === p.id} onClick={() => setPick(p.id)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setPick(p.id); }}>
                    {p.still ? <Image src={p.still.src} alt="" fill sizes="280px" loading="eager" /> : null}
                    <span>{p.name}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section {...shot("calismalar", "kd-credits")} aria-labelledby="kd-works">
          <div className="kd-photo"><Image src={byProduct.get("mavi-kadraj")!.still!.src} alt="" fill sizes="100vw" /></div>
          <h2 id="kd-works">{data.works.title}</h2>
          <div className="kd-window"><div className="kd-roll" data-roll="y"><WorksText data={data} /></div></div>
        </section>

        <section {...shot("cozumler", "kd-axes")} aria-labelledby="kd-solutions">
          <div className="kd-axes-head">
            <h2 id="kd-solutions">{data.solutions.title}</h2>
            <p>{data.solutions.description}</p>
            <Link className="ws-link" href="/solutions">{data.solutions.all}<Arrow /></Link>
          </div>
          <div className="kd-axis-row">
            {data.solutions.items.map((item, i) => (
              <div key={item.id} data-axis={i} className={`kd-axis ${axis === i ? "is-on" : ""}`} onClick={() => axis !== i && goTo(at("cozumler").at + ((i + 0.5) / 4) * at("cozumler").len)}>
                <Image src={item.image} alt="" fill sizes="(max-width: 899px) 100vw, 60vw" />
                <div className="kd-axis-text"><SolutionText data={data} item={item} /></div>
              </div>
            ))}
          </div>
        </section>

        <section {...shot("surec", "kd-process")} aria-labelledby="kd-process">
          <div className="kd-process-head"><h2 id="kd-process">{data.process.title}</h2><p>{data.process.description}</p></div>
          <div className="kd-lane">
            <ol className="kd-track" data-roll="x">
              {data.process.steps.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.description}</p></li>)}
            </ol>
          </div>
        </section>

        <section {...shot("fiyatlar", "kd-lens")} aria-labelledby="kd-price">
          <svg className="kd-ring" viewBox="-500 -500 1000 1000" aria-hidden="true">
            <defs>
              <radialGradient id="kd-glass" cx=".38" cy=".3" r=".8"><stop offset="0" stopColor="#3d7fb8" /><stop offset=".34" stopColor="#123a63" /><stop offset=".7" stopColor="#071a30" /><stop offset="1" stopColor="#030a14" /></radialGradient>
              <linearGradient id="kd-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b4c61" /><stop offset=".45" stopColor="#101b29" /><stop offset="1" stopColor="#2a394c" /></linearGradient>
            </defs>
            <circle r="496" fill="url(#kd-metal)" /><circle r="352" fill="#02070e" /><circle r="318" fill="url(#kd-glass)" />
            <ellipse cx="-96" cy="-128" rx="92" ry="52" fill="#bfe0ff" opacity=".2" transform="rotate(-38 -96 -128)" />
            <circle r="236" fill="none" stroke="#6fb2ea" strokeOpacity=".22" strokeWidth="2" /><circle r="150" fill="#02070e" opacity=".55" />
            <g ref={ring}>
              {Array.from({ length: 120 }, (_, i) => <line key={i} x1="-492" x2={i % 5 ? "-478" : "-466"} y1="0" y2="0" stroke="#dbe9f6" strokeOpacity={i % 5 ? 0.35 : 0.8} strokeWidth="2" transform={`rotate(${i * 3})`} />)}
              {items.map((it, i) => (
                <text key={it.id} transform={`rotate(${i * 15}) translate(-455 0)`} dominantBaseline="middle" fontSize="33" fill={i === level ? "#ffb35c" : "#dbe9f6"}>{it.price?.replace(" TL", "") ?? i + 1}</text>
              ))}
            </g>
          </svg>
          <div className="kd-price">
            <h2 id="kd-price">{data.pricing.title}</h2>
            <div aria-live="polite">
              {item.price ? <><p className="kd-amount">{item.price}</p><p className="kd-service">{item.title}</p></> : <><p className="kd-amount is-words">{item.title}</p><p className="kd-service">{data.pricing.quote}</p></>}
              <p>{item.description}</p>
            </div>
            <div className="kd-actions">
              <a className="kd-button" href={item.href} target="_blank" rel="noopener noreferrer">{data.pricing.cta}<Arrow diagonal /></a>
              <span className="kd-turn">
                <button type="button" aria-label={ui.prev} disabled={level === 0} onClick={() => goTo(at("fiyatlar").at + ((level - 1) / (items.length - 1)) * at("fiyatlar").len)}><Arrow className="is-back" /></button>
                <button type="button" aria-label={ui.next} disabled={level === items.length - 1} onClick={() => goTo(at("fiyatlar").at + ((level + 1) / (items.length - 1)) * at("fiyatlar").len)}><Arrow /></button>
              </span>
            </div>
            <p className="kd-note">{data.pricing.disclaimer}</p>
            <Link className="ws-link" href={{ pathname: "/solutions", hash: "pricing" }}>{data.pricing.all}<Arrow /></Link>
          </div>
        </section>

        <section {...shot("kaynaklar", "kd-tools")} aria-labelledby="kd-tools">
          <div className="kd-tools-head">
            <h2 id="kd-tools">{data.resources.title}</h2>
            <p>{data.resources.description}</p>
            <Link className="kd-button" href="/free-resources">{data.resources.label}<Arrow /></Link>
          </div>
          <div className="kd-lane">
            <ul className="kd-frames" data-roll="x">
              {data.resources.items.map((item) => (
                <li key={item.id}>
                  <Link href={item.href}><span><Image src={item.image} alt="" fill sizes="(max-width: 899px) 78vw, 40vw" /></span><b>{item.name}<Arrow /></b></Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section {...shot("kurucu", "kd-founder")} aria-labelledby="kd-founder">
          <h2 id="kd-founder">{data.founder.title}</h2>
          <div className="kd-window"><div className="kd-roll" data-roll="y"><FounderText data={data} /></div></div>
        </section>

        <section {...shot("sorular", "kd-questions")} aria-labelledby="kd-faq">
          <h2 id="kd-faq">{data.faq.title}</h2>
          <div className="kd-window"><div className="kd-roll" data-roll="y"><FaqList data={data} /></div></div>
        </section>

        <section {...shot("iletisim", "kd-end")} aria-labelledby="kd-end">
          <h2 id="kd-end">{data.cta.title}</h2>
          <div className="kd-window"><div className="kd-roll" data-roll="y"><CtaText data={data} button="kd-button" /><SiteInfo data={data} /></div></div>
        </section>

        <div className="kd-frame" aria-hidden="true" />
      </div>

      <nav className="kd-reel" aria-label={ui.scenes}>
        <span ref={head} className="kd-head" aria-hidden="true" />
        {scenes.map((s, i) => (
          <button key={s.id} type="button" aria-current={scene === i ? "true" : undefined} style={{ flexGrow: s.len + 1.6 }} onClick={() => goTo(settleAt(i))}>
            {(thumbs[s.id] ?? byProduct.get(s.id)?.still?.src) && <Image src={(thumbs[s.id] ?? byProduct.get(s.id)?.still?.src)!} alt="" fill sizes="220px" />}
            <span>{names[s.id] ?? byProduct.get(s.id)?.name}</span>
          </button>
        ))}
      </nav>

      <button type="button" className="mp" onClick={back}>
        <span className="mp-map" aria-hidden="true">
          {[["38%", "36%", "22%", "26%", "#ff6b2c"], ["66%", "24%", "18%", "20%", "#2450e6"], ["64%", "54%", "18%", "20%", "#23965a"], ["10%", "28%", "20%", "20%", "#0d6f86"], ["20%", "62%", "24%", "16%", "#0c2340"], ["48%", "10%", "14%", "15%", "#c5ee4a"], ["84%", "60%", "11%", "26%", "#6a48e0"]].map(([left, topp, width, height, background]) => (
            <i key={left + topp} style={{ left, top: topp, width, height, background }} />
          ))}
        </span>
        <span className="vf-text">{ui.toAtlas}</span>
      </button>
    </div>
  );
}
