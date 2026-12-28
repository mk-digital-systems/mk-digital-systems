import { LAND } from "./land";
import { GLOBE } from "./times";

/**
 * Draws the dotted world that opens Atlas, away from the page's own thread: setting up the map
 * must not make it stutter. Its clock starts at "go", when the page is dark.
 */
const { dark: TURN, turn: OPEN, flat: FLAT, end: END } = GLOBE;
/** The globe faces Türkiye when it opens. */
const FACE = 35;
type Setup = { canvas: OffscreenCanvas; w: number; h: number; dpr: number; sparse: boolean };
type Scope = { onmessage: ((e: MessageEvent<Setup | "go">) => void) | null; postMessage: (m: string) => void; requestAnimationFrame?: (f: () => void) => number; setTimeout: typeof setTimeout };
const scope = self as unknown as Scope;

const rad = Math.PI / 180;
function points(sparse: boolean) {
  const bytes = atob(LAND), list: number[] = [];
  let bit = 0;
  for (let r = 0; r < 60; r++) {
    const lat = 88.75 - 2.5 * r, count = Math.max(3, Math.round(144 * Math.cos(lat * rad)));
    for (let c = 0; c < count; c++, bit++) {
      if (!((bytes.charCodeAt(bit >> 3) >> (bit & 7)) & 1) || (sparse && (r + c) % 2)) continue;
      const lon = -180 + (360 * (c + 0.5)) / count - FACE;
      list.push(lat * rad, (lon < -180 ? lon + 360 : lon) * rad);
    }
  }
  return new Float32Array(list);
}
const ease = (from: number, to: number, t: number) => { const u = Math.min(1, Math.max(0, (t - from) / (to - from))); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2; };

let setup: Setup, ink: OffscreenCanvasRenderingContext2D, dots: Float32Array;
function draw(t: number) {
  const { w, h, dpr, sparse } = setup;
  ink.setTransform(dpr, 0, 0, dpr, (w * dpr) / 2, (h * dpr) / 2);
  ink.clearRect(-w / 2, -h / 2, w, h);
  const open = ease(OPEN, FLAT, t), lie = ease(FLAT - 0.35, END, t);
  // Grows, then spreads until the map is wider than the screen.
  const ball = Math.min(w, h) * 0.36 * (0.55 + 0.45 * (1 - Math.pow(1 - Math.min(1, t / OPEN), 3)));
  const flat = Math.max((w * 1.12) / (2 * Math.PI), (h * 0.62) / Math.PI);
  const size = ball + (flat - ball) * open;
  // The turn slows down and stops where the map opens.
  const left = 1 - Math.min(1, t / OPEN), turn = -3.4 * left * left;
  const bend = Math.max(1 - open, 0.0001);
  const lean = 0.32 * (1 - open), cosLean = Math.cos(lean), sinLean = Math.sin(lean);
  // At the end it lies down like the sea of Atlas (view "start" in Atlas.tsx).
  const rx = lie * 46 * rad, rz = lie * -9 * rad, cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
  const dot = (sparse ? 1.35 : 1.5) * (1 + open * 0.35);
  const near = new Path2D(), far = new Path2D();
  for (let i = 0; i < dots.length; i += 2) {
    const lat = dots[i];
    let lon = dots[i + 1] + turn;
    if (lon < -Math.PI) lon += 2 * Math.PI;
    // A sheet that is less and less bent: a globe at 1, a flat map at 0.
    const wide = Math.cos(lat) * (1 - open) + open;
    const x0 = (Math.sin(lon * bend) / bend) * wide;
    const z0 = ((Math.cos(lon * bend) - 1) / bend + 1) * wide * (1 - open);
    const y0 = -(Math.sin(lat) * (1 - open) + lat * open);
    let x = x0 * size, y = (y0 * cosLean + z0 * sinLean) * size;
    const z = z0 * cosLean - y0 * sinLean;
    if (lie > 0) {
      const a = x * cz - y * sz, b = x * sz + y * cz, k = 2400 / (2400 - b * sx);
      x = a * k; y = b * cx * k;
    }
    const path = z > -0.05 || open > 0.5 ? near : far;
    path.moveTo(x + dot, y);
    path.arc(x, y, dot, 0, 2 * Math.PI);
  }
  ink.fillStyle = "#bfe3ea";
  ink.globalAlpha = 0.16;
  ink.fill(far);
  ink.globalAlpha = 0.92;
  ink.fill(near);
}

scope.onmessage = ({ data }) => {
  if (data !== "go") {
    setup = data;
    ink = data.canvas.getContext("2d")!;
    dots = points(data.sparse);
    draw(0);
    scope.postMessage("ready");
    return;
  }
  const start = performance.now();
  const next = () => {
    const t = TURN + (performance.now() - start) / 1000;
    draw(Math.min(t, END));
    if (t < END) (scope.requestAnimationFrame ?? ((f: () => void) => scope.setTimeout(f, 16)))(next);
  };
  next();
};
