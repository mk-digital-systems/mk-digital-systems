import type { DesignId } from "@/lib/design";

/** Four screen points, clockwise from the top left. */
export type Quad = [number, number][];

/** The plane transform that lays the whole screen onto the four points. */
function onto(q: Quad, w: number, h: number) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  return new DOMMatrix([
    (x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w,
    (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h,
    0, 0, 1, 0,
    x0, y0, 0, 1,
  ]);
}
const step = (from: number, to: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const FRAMES = 20;
export const LENS_MS = 520;
/**
 * One camera move between the two worlds, played on finished pictures of both pages, so it costs
 * the same on every device. The film lies on the island like a print; the camera goes down until
 * the island fills the screen and is no longer tilted, while the lens ring opens the film.
 * The way back is the same move in reverse.
 * Returns a clean-up: a finished move that stays would lie over the pictures of the next one.
 */
export function playLens(to: DesignId, island: Quad | null, simple: boolean) {
  const w = window.innerWidth, h = window.innerHeight;
  const full: Quad = [[0, 0], [w, 0], [w, h], [0, h]];
  const from = island ?? full.map(([x, y]) => [w / 2 + (x - w / 2) * 0.55, h / 2 + (y - h / 2) * 0.55] as [number, number]);
  const start = onto(from, w, h).inverse();
  const map: Keyframe[] = [], film: Keyframe[] = [], ring: Keyframe[] = [];
  const reach = Math.hypot(w, h) / 2;
  for (let i = 0; i <= FRAMES; i++) {
    const t = i / FRAMES;
    const u = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2;
    const now = from.map(([x, y], n) => [x + (full[n][0] - x) * u, y + (full[n][1] - y) * u] as [number, number]);
    const lay = onto(now, w, h);
    const open = 0.16 + 0.9 * step(0.12, 0.96, u);
    map.push({ transform: lay.multiply(start).toString() });
    film.push({ transform: lay.toString(), opacity: step(0.06, 0.42, u), ...(simple ? {} : { clipPath: `circle(${(reach * open).toFixed(1)}px at 50% 50%)` }) });
    const cx = now.reduce((sum, p) => sum + p[0], 0) / 4, cy = now.reduce((sum, p) => sum + p[1], 0) / 4;
    const scale = (Math.hypot(now[1][0] - now[0][0], now[1][1] - now[0][1]) / w) * reach * open;
    ring.push({ transform: `translate(${(cx - 300).toFixed(1)}px,${(cy - 300).toFixed(1)}px) scale(${(scale / 268).toFixed(4)}) rotate(${(u * 70).toFixed(1)}deg)`, opacity: step(0.02, 0.2, u) * (1 - step(0.8, 1, u)) });
  }
  const zoomIn = to === "obsidian";
  const play = (frames: Keyframe[], pseudoElement: string) =>
    document.documentElement.animate(zoomIn ? frames : frames.reverse(), { duration: simple ? 300 : LENS_MS, fill: "both", pseudoElement });
  const moves = [play(map, `::view-transition-${zoomIn ? "old" : "new"}(root)`), play(film, `::view-transition-${zoomIn ? "new" : "old"}(root)`)];
  if (!simple) moves.push(play(ring, "::view-transition-group(lens)"));
  // The first picture of a page can take a moment to draw. Hold the move until it is there, or its beginning is lost.
  const held = document.getAnimations().filter((a) => (a.effect as KeyframeEffect | null)?.pseudoElement?.startsWith("::view-transition"));
  held.forEach((a) => a.pause());
  let over = false;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!over) held.forEach((a) => a.play()); }));
  return () => { over = true; moves.forEach((move) => move.cancel()); };
}

/** Weak devices get the short version without the ring. A slow camera flight counts as a sign too. */
let slow = false;
export const reportFlight = (frames: number, ms: number) => { slow = frames / ms < 0.02; };
export const simpleLens = () => {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return slow || (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2;
};
