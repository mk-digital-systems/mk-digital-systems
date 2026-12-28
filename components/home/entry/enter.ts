import type { DesignId } from "@/lib/design";
import { shutterSound } from "./sound";
import { GLOBE, SHUTTER } from "./times";

type Navigate = () => void;
const seenKey = (to: DesignId) => `mk-entered-${to}`;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const pause = () => new Promise((done) => requestAnimationFrame(done));
/** Resolves when `test` holds, or after `ms`. */
async function until(test: () => boolean, ms: number) {
  const end = performance.now() + ms;
  while (!test() && performance.now() < end) await pause();
  return test();
}

const film = () => document.querySelector(".world.kd");
const filmReady = () => { const img = film()?.querySelector<HTMLImageElement>(".kd-shot img"); return !!img && img.complete && img.naturalWidth > 0; };
const filmThere = () => !!film();
const map = () => document.querySelector<HTMLElement>(".at-world");
const mapReady = () => !!map()?.style.transform;

/** A cover over the whole page that outlives the change of page: it belongs to no component. */
function cover(background: string) {
  const node = document.createElement("div");
  node.setAttribute("aria-hidden", "true");
  node.dataset.entry = "";
  node.style.cssText = `position:fixed;inset:0;z-index:999;overflow:hidden;contain:strict;background:${background}`;
  document.body.append(node);
  return node;
}
const fade = (node: HTMLElement, from: number, to: number, duration: number) => node.animate({ opacity: [from, to] }, { duration, easing: "ease-in-out", fill: "both" }).finished;

async function short(go: Navigate, here: () => boolean, ready: () => boolean) {
  const node = cover("#0a1630");
  await fade(node, 0, 1, 200);
  go();
  await until(here, 6000);
  await until(ready, 700);
  await fade(node, 1, 0, 300);
  node.remove();
}

/** Behind the open shutter while a slow connection still brings the page: the night of the film and a thin ring. */
function loading(node: HTMLElement) {
  const sign = document.createElement("div");
  sign.dataset.loading = "";
  sign.style.cssText = "position:absolute;inset:0;display:grid;place-items:center;background:#050d17";
  const ring = document.createElement("div");
  ring.style.cssText = "width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,179,92,.22);border-top-color:#ffb35c";
  ring.animate({ transform: ["rotate(0deg)", "rotate(360deg)"] }, { duration: 1100, iterations: Infinity });
  sign.append(ring);
  node.prepend(sign);
  return sign;
}

/** Eight blades of a lens shutter. Each is a wedge whose tip runs along a corner of the opening. */
async function shutter(go: Navigate, quick: boolean) {
  const node = cover("none");
  const reach = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 12, corner = Math.tan(Math.PI / 8);
  const size = Math.ceil(reach * 1.12);
  const place = (k: number, r: number, turn: number) => `translate(${window.innerWidth / 2}px,${window.innerHeight / 2}px) rotate(${k * 45 + turn}deg) translate(${r}px,${r * corner}px) rotate(-90deg)`;
  const blades = [0, 1, 2, 3, 4, 5, 6, 7].map(() => {
    const blade = document.createElement("i");
    blade.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;transform-origin:0 0;will-change:transform;clip-path:polygon(-2px -1px,100% -1px,100% 100%);background:linear-gradient(180deg,rgba(214,228,244,.34) 0,rgba(214,228,244,.1) 1.5px,transparent 3px),linear-gradient(200deg,#202b39 0,#121a25 38%,#080d14 100%)`;
    node.append(blade);
    return blade;
  });
  const move = (close: boolean, duration: number) => Promise.all(blades.map((blade, k) => {
    const wide = place(k, reach, -38), shut = place(k, 0, 0);
    return blade.animate({ transform: close ? [wide, shut] : [shut, wide] }, { duration, easing: close ? "cubic-bezier(.5,0,.3,1)" : "cubic-bezier(.6,0,.4,1)", fill: "both" }).finished;
  }));
  const time = quick ? SHUTTER.again : SHUTTER;
  const click = shutterSound();
  click("close", time.sound);
  await move(true, time.close);
  go();
  const held = wait(time.hold);
  // After a second the shutter opens in any case: on the page, or on a quiet sign that it is on its way.
  const there = (await until(filmReady, 1000)) || filmThere();
  await held;
  const sign = there ? null : loading(node);
  // The blades start slowly: the click falls where they are seen to move.
  click("open", time.open * 0.12);
  await move(false, time.open);
  if (sign) {
    await until(filmThere, 15000);
    await until(filmReady, 1000);
    await fade(node, 1, 0, 250);
  }
  node.remove();
}

let worker: Worker | null = null;
/** Called as soon as the visitor reaches for the invitation, so that the drawing thread is awake at the click. */
export function wakeGlobe() {
  if (worker || !("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return;
  try { worker = new Worker(new URL("./globe.worker.ts", import.meta.url), { type: "module" }); } catch { worker = null; }
}

async function globe(go: Navigate) {
  wakeGlobe();
  const node = cover("radial-gradient(circle at 50% 50%,#142a55 0,#0a1630 62%)");
  const dark = fade(node, 0, 1, GLOBE.dark * 1000);
  const thread = worker;
  worker = null;
  const w = window.innerWidth, h = window.innerHeight, phone = w < 900;
  let drawn = false;
  if (thread) {
    const canvas = document.createElement("canvas");
    const dpr = Math.min(window.devicePixelRatio, phone ? 2 : 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    node.append(canvas);
    thread.onmessage = () => { drawn = true; };
    const offscreen = canvas.transferControlToOffscreen();
    thread.postMessage({ canvas: offscreen, w, h, dpr, sparse: phone }, [offscreen]);
  }
  let skip = false;
  const leave = () => { skip = true; };
  node.addEventListener("pointerdown", leave);
  window.addEventListener("keydown", leave);
  await dark;
  go();
  // The islands come up when the dots go down (atlas.css).
  document.documentElement.dataset.entry = "globe";
  if (!drawn && !(await until(() => drawn, 250))) skip = true;
  if (!skip) {
    thread!.postMessage("go");
    const start = performance.now();
    await until(() => skip || performance.now() - start > (GLOBE.flat - GLOBE.dark) * 1000, GLOBE.end * 1000);
  }
  await until(() => !!map(), 6000);
  await until(mapReady, 1000);
  document.documentElement.dataset.entry = "rise";
  await fade(node, 1, 0, skip ? 250 : (GLOBE.end - GLOBE.flat) * 1000);
  window.removeEventListener("keydown", leave);
  thread?.terminate();
  node.remove();
  // Until the last island is up (atlas.css, "rise").
  await wait(1200);
}

let busy = false;
/**
 * The way into Atlas (a globe that opens into the map) and Kadraj (a shutter). A visitor who comes
 * straight to the address sees neither. Coming back, less movement and weak devices: short.
 */
export async function enterWorld(to: DesignId, go: Navigate) {
  if (busy) return;
  busy = true;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const weak = (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try { seen = sessionStorage.getItem(seenKey(to)) !== null; sessionStorage.setItem(seenKey(to), "1"); } catch { /* storage off: always the first time */ }
  try {
    if (to === "obsidian") await (calm ? short(go, filmThere, filmReady) : shutter(go, seen || weak));
    else await (calm || seen || weak ? short(go, () => !!map(), mapReady) : globe(go));
  } finally {
    document.querySelectorAll("[data-entry]:not(html)").forEach((n) => n.remove());
    delete document.documentElement.dataset.entry;
    busy = false;
  }
}
