import type { DesignId } from "@/lib/design";
import type { Island, View } from "./globe.worker";
import { holdPage } from "./gate";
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

/** Resolves when the browser is done with the first drawing of a new page: a few frames in a row come on time. */
async function settled(ms: number, enough: () => boolean) {
  let last = performance.now(), calm = 0;
  await until(() => { const now = performance.now(); calm = now - last < 40 ? calm + 1 : 0; last = now; return calm > 5 || enough(); }, ms);
}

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

/**
 * What the shutter opens onto: the photograph of the first scene of Kadraj, already here with the home page,
 * lying exactly as it lies there (.kd-photo and .kd-horizon in kadraj.css). So the blades never wait for the page.
 * It is there from the click, too faint to see: painted already when the blades meet.
 */
function photograph(node: HTMLElement) {
  const scene = document.createElement("div");
  scene.style.cssText = "position:absolute;inset:0;overflow:hidden;background:#050d17;opacity:.005;will-change:opacity";
  const home = document.querySelector<HTMLImageElement>(".hm-hero > img");
  if (home?.complete && home.naturalWidth) {
    const img = document.createElement("img");
    img.alt = "";
    img.src = home.currentSrc;
    img.style.cssText = "position:absolute;left:-4%;top:-4%;width:108%;height:108%;max-width:none;object-fit:cover;object-position:50% 62%;transform:scale(1.02);transform-origin:50% 62%";
    const horizon = document.createElement("div");
    horizon.style.cssText = "position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,14,30,.62) 0,rgba(5,16,34,.1) 46%,rgba(3,9,18,.82) 100%)";
    scene.append(img, horizon);
  }
  node.prepend(scene);
  return scene;
}
/** On the photograph while a slow connection still brings the page: a thin ring. */
function loading(node: HTMLElement) {
  const sign = document.createElement("div");
  sign.dataset.loading = "";
  sign.style.cssText = "position:absolute;inset:0;display:grid;place-items:center";
  const ring = document.createElement("div");
  ring.style.cssText = "width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,179,92,.22);border-top-color:#ffb35c";
  ring.animate({ transform: ["rotate(0deg)", "rotate(360deg)"] }, { duration: 1100, iterations: Infinity });
  sign.append(ring);
  node.append(sign);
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
    return blade.animate({ transform: close ? [wide, shut] : [shut, wide] }, { duration, easing: close ? "cubic-bezier(.5,0,.9,.7)" : "cubic-bezier(.2,.4,.4,1)", fill: "both" }).finished;
  }));
  const scene = photograph(node);
  const time = quick ? SHUTTER.again : SHUTTER;
  const click = shutterSound();
  click("close", time.sound);
  const closed = move(true, time.close);
  // The page is made ready while the blades move and takes its place behind the photograph when they are
  // all but away: setting it up earlier would make them stutter.
  let release = () => {};
  holdPage(new Promise<void>((done) => { release = done; }));
  try {
    // First let the blades start: they then run beside the page's work.
    await pause();
    await pause();
    go();
    await closed;
    scene.style.opacity = "1";
    await wait(time.hold);
    click("open");
    const open = move(false, time.open);
    await wait(time.open * 0.6);
    release();
    await open;
  } finally { release(); }
  if (!(await until(filmThere, 700))) {
    loading(node);
    await until(filmThere, 15000);
  }
  await until(filmReady, 1000);
  await fade(node, 1, 0, 220);
  node.remove();
}

let worker: Worker | null = null;
/** Called as soon as the visitor reaches for the invitation, so that the drawing thread is awake at the click. */
export function wakeGlobe() {
  if (worker || !("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return;
  try { worker = new Worker(new URL("./globe.worker.ts", import.meta.url), { type: "module" }); } catch { worker = null; }
}

/** The islands of the map as they lie there, for the drawing thread. */
function islandsOfMap(): Island[] {
  const rgb = (node: Element | null) => (node ? getComputedStyle(node).backgroundColor.match(/[\d.]+/g)! : [0, 0, 0]).slice(0, 3).map(Number) as Island["top"];
  return [...document.querySelectorAll<HTMLElement>(".at-island")].filter((i) => i.offsetWidth).map((i) => {
    const right = i.querySelector<HTMLElement>(".at-wall.is-right");
    return { x: i.offsetLeft, y: i.offsetTop, w: i.offsetWidth, h: i.offsetHeight, d: parseFloat(i.style.getPropertyValue("--d")), top: rgb(i.querySelector(".at-top")), side: rgb(i.querySelector(".at-wall.is-front")), right: !!right?.offsetWidth };
  });
}

async function globe(go: Navigate, pace: number) {
  wakeGlobe();
  const node = cover("radial-gradient(circle at 50% 50%,#142a55 0,#0a1630 62%)");
  const dark = fade(node, 0, 1, (GLOBE.dark * 1000) / pace);
  const thread = worker;
  worker = null;
  const w = window.innerWidth, h = window.innerHeight, phone = w < 900;
  let drawn = false, done = false, skip = false;
  if (thread) {
    const canvas = document.createElement("canvas");
    const dpr = Math.min(window.devicePixelRatio, phone ? 2 : 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // In pixels: a scroll bar that goes with the old page must not stretch the picture.
    canvas.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px`;
    node.append(canvas);
    thread.onmessage = ({ data }) => { if (data === "done") done = true; else if (data === "slow") skip = true; else drawn = true; };
    // Should the drawing fail, the visitor does not wait for it.
    thread.onerror = () => { skip = true; };
    const offscreen = canvas.transferControlToOffscreen();
    thread.postMessage({ setup: { canvas: offscreen, w, h, dpr, pace, sparse: phone } }, [offscreen]);
  }
  const leave = () => { skip = true; };
  node.addEventListener("pointerdown", leave);
  window.addEventListener("keydown", leave);
  await dark;
  go();
  // The islands wait under the sea (atlas.css).
  document.documentElement.dataset.entry = "globe";
  // On a busy computer the first drawing takes a moment; the page is loading meanwhile.
  if (!drawn && !(await until(() => drawn || skip, 900))) skip = true;
  if (!skip) thread!.postMessage({ go: true });
  // The globe turns until the map is there.
  await until(() => skip || mapReady(), 8000);
  let seen = "";
  /** Tells the drawing thread where the camera stands; it follows the mouse a little. */
  const look = () => {
    const world = map(), stage = world?.parentElement;
    if (!world || !stage || world.style.transform === seen) return;
    seen = world.style.transform;
    const box = stage.getBoundingClientRect();
    const view: View = { matrix: [...new DOMMatrix(getComputedStyle(world).transform).toFloat64Array()], cx: box.left + box.width / 2 - w / 2, cy: box.top + box.height / 2 - h / 2 };
    thread?.postMessage({ view });
  };
  if (!skip && mapReady()) {
    // The islands stand already behind the cover, and the browser draws them while the globe still turns.
    document.querySelectorAll(".at-island").forEach((i) => i.getAnimations().forEach((a) => a.finish()));
    await settled(1500, () => skip);
    look();
    thread!.postMessage({ islands: islandsOfMap() });
    await until(() => { look(); return skip || done; }, ((GLOBE.turn + GLOBE.spread + GLOBE.gather + GLOBE.grow) * 1000) / pace);
  }
  await until(() => !!map(), 6000);
  await until(mapReady, 1000);
  document.documentElement.dataset.entry = "rise";
  const gone = fade(node, 1, 0, done ? (GLOBE.fade * 1000) / pace : 250);
  let fading = true;
  void gone.then(() => { fading = false; });
  await until(() => { look(); return !fading; }, 2000);
  window.removeEventListener("keydown", leave);
  thread?.terminate();
  node.remove();
  // Until the last island is up (atlas.css, "rise").
  await wait(1200);
}

let busy = false;
/**
 * The way into Atlas (a globe whose dots become the map) and Kadraj (a shutter). A visitor who comes
 * straight to the address sees neither. Coming back: the same, faster. Less movement: a fade; weak
 * devices: a fade for Atlas, the faster shutter for Kadraj.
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
    else await (calm || weak ? short(go, () => !!map(), mapReady) : globe(go, seen ? GLOBE.again : 1));
  } finally {
    document.querySelectorAll("[data-entry]:not(html)").forEach((n) => n.remove());
    delete document.documentElement.dataset.entry;
    busy = false;
  }
}
