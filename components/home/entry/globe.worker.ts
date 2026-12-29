import { LAND } from "./land";
import { GLOBE } from "./times";

/**
 * Draws the dotted world that becomes Atlas, away from the page's own thread: setting up the map must not
 * make it stutter. The globe turns until the page tells where the islands of the map lie; then its dots
 * rise from it, gather where each island will stand, take its colour, and the island grows out of them.
 * The last picture is the map itself, so the page can take over without a cut.
 */
const { dark: START, turn: TURN, gather: GATHER, spread: SPREAD, grow: GROW } = GLOBE;
/** The globe faces Türkiye when it slows down. */
const FACE = 35;
/** The perspective of .at-stage in atlas.css. */
const EYE = 2400;
type Rgb = [number, number, number];
/** An island as the page draws it: its place on the map, its height, its colours. */
export type Island = { x: number; y: number; w: number; h: number; d: number; top: Rgb; side: Rgb; right: boolean };
/** Where the camera of Atlas stands: the matrix of .at-world and the middle of its stage, seen from the middle of the canvas. */
export type View = { matrix: number[]; cx: number; cy: number };
type Setup = { canvas: OffscreenCanvas; w: number; h: number; dpr: number; pace: number; sparse: boolean };
type Order = { setup?: Setup; go?: true; view?: View; islands?: Island[] };
type Scope = { onmessage: ((e: MessageEvent<Order>) => void) | null; postMessage: (m: string) => void; requestAnimationFrame?: (f: () => void) => number; setTimeout: typeof setTimeout };
const scope = self as unknown as Scope;

const rad = Math.PI / 180;
const DOT: Rgb = [191, 227, 234];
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
const clamp = (u: number) => Math.min(1, Math.max(0, u));
const smooth = (u: number) => u * u * (3 - 2 * u);
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const colour = (a: Rgb, b: Rgb, u: number) => `rgb(${a.map((v, k) => Math.round(mix(v, b[k], u))).join(",")})`;
const bright = (c: Rgb, by: number) => c.map((v) => Math.min(255, v * by)) as Rgb;

let setup: Setup, ink: OffscreenCanvasRenderingContext2D, dots: Float32Array;
let view: View | null = null, islands: Island[] | null = null;
/** The dots of each island, with the place each of them goes to and how long it waits. */
let teams: { island: Island; depth: number; land: number; reach: number; dots: { i: number; x: number; y: number; wait: number }[] }[] | null = null;
let since = 0;

/** A dot of the globe on the screen: x, y from the middle, z towards the viewer (1 is the nearest point). */
const LEAN = 0.32, cosLean = Math.cos(LEAN), sinLean = Math.sin(LEAN);
function onGlobe(i: number, t: number): [number, number, number] {
  const u = clamp(t / TURN), left = 1 - u, size = Math.min(setup.w, setup.h) * 0.36 * (0.55 + 0.45 * (1 - left * left * left));
  // It slows down, but never stands still.
  const lon = dots[i + 1] - 3.2 * left * left + 0.09 * (t - TURN), lat = dots[i];
  const x = Math.sin(lon) * Math.cos(lat), z = Math.cos(lon) * Math.cos(lat), y = -Math.sin(lat);
  return [x * size, (y * cosLean + z * sinLean) * size, z * cosLean - y * sinLean];
}
/** A place of the map on the screen, exactly as the browser puts it there. The last number is how large things are there. */
function onMap(x: number, y: number, z: number): [number, number, number, number] {
  const m = view!.matrix, depth = m[2] * x + m[6] * y + m[10] * z + m[14], k = EYE / (EYE - depth);
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) * k + view!.cx, (m[1] * x + m[5] * y + m[9] * z + m[13]) * k + view!.cy, depth, Math.hypot(m[0], m[1], m[2]) * k];
}

/** Gives every dot a place on an island in sight, so that dots and places keep their order on the screen. */
function share(t: number) {
  const { w, h } = setup, all = islands!.map((island) => {
    const [x, y, depth, k] = onMap(island.x + island.w / 2, island.y + island.h / 2, island.d);
    const seen = Math.abs(x) < w / 2 + (island.w * k) / 3 && Math.abs(y) < h / 2 + (island.h * k) / 3;
    return { island, depth, seen, size: island.w * island.h };
  }).sort((a, b) => a.depth - b.depth);
  const count = dots.length / 2, area = all.reduce((sum, a) => sum + (a.seen ? a.size : 0), 0) || 1;
  const places: { team: number; x: number; y: number; sx: number; sy: number }[] = [];
  teams = all.map(({ island, depth, seen, size }, team) => {
    const share = seen ? (count * size) / area : 0, cell = Math.sqrt(size / Math.max(share, 1));
    const cols = Math.max(1, Math.round(island.w / cell)), rows = Math.max(1, Math.round(island.h / cell));
    if (seen) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = island.x + ((c + 0.5) * island.w) / cols, y = island.y + ((r + 0.5) * island.h) / rows, [sx, sy] = onMap(x, y, 0);
      places.push({ team, x, y, sx, sy });
    }
    return { island, depth, land: 0, reach: cell, dots: [] };
  });
  if (!places.length) return;
  const from = Array.from({ length: count }, (_, k) => { const [sx, sy] = onGlobe(k * 2, t); return { i: k * 2, sx, sy }; });
  const to = from.map((_, k) => places[Math.floor((k * places.length) / count)]);
  const order = <T extends { sx: number; sy: number }>(list: T[]) => {
    const across = [...list].sort((a, b) => a.sx - b.sx), column = Math.ceil(list.length / 24), done: T[] = [];
    for (let k = 0; k < across.length; k += column) done.push(...across.slice(k, k + column).sort((a, b) => a.sy - b.sy));
    return done;
  };
  const target = order(to), radius = Math.min(w, h) * 0.36;
  order(from).forEach((dot, k) => {
    // The top of the globe lets go first.
    const wait = SPREAD * (0.86 * clamp((dot.sy + radius) / (2 * radius)) + 0.14 * ((k * 0.618) % 1));
    teams![target[k].team].dots.push({ i: dot.i, x: target[k].x, y: target[k].y, wait });
  });
  for (const team of teams) team.land = team.dots.length ? team.dots.reduce((sum, d) => sum + d.wait, 0) / team.dots.length + GATHER * 0.86 : SPREAD;
}

function circle(path: Path2D, x: number, y: number, r: number) {
  path.moveTo(x + r, y);
  path.arc(x, y, r, 0, 2 * Math.PI);
}
function globe(t: number) {
  const near = new Path2D(), far = new Path2D(), r = setup.sparse ? 1.35 : 1.5;
  for (let i = 0; i < dots.length; i += 2) {
    const [x, y, z] = onGlobe(i, t);
    circle(z > -0.05 ? near : far, x, y, r);
  }
  ink.fillStyle = colour(DOT, DOT, 0);
  ink.globalAlpha = 0.16;
  ink.fill(far);
  ink.globalAlpha = 0.92;
  ink.fill(near);
}
function side(points: number[][], fill: string) {
  // Only a side that faces the viewer.
  let turn = 0;
  points.forEach(([x, y], k) => { const [nx, ny] = points[(k + 1) % points.length]; turn += x * ny - nx * y; });
  if (turn <= 0) return;
  ink.fillStyle = fill;
  ink.beginPath();
  for (const [x, y] of points) ink.lineTo(x, y);
  ink.closePath();
  ink.fill();
}
/** True when the last island stands. */
function gather(t: number) {
  const time = t - since;
  let done = true;
  for (const { island, land, reach, dots: list } of teams!) {
    const { x, y, w, h, d, top, side: wall, right } = island, grown = clamp((time - land) / GROW), high = d * (1 - Math.pow(1 - grown, 3)), solid = smooth(clamp(grown * 2.2));
    if (grown < 1) done = false;
    if (grown > 0) {
      const at = (px: number, py: number, z: number) => onMap(px, py, z);
      ink.globalAlpha = solid;
      side([at(x, y, high), at(x, y + h, high), at(x, y + h, 0), at(x, y, 0)].reverse(), colour(bright(wall, 1.12), DOT, 0));
      if (right) side([at(x + w, y + h, high), at(x + w, y, high), at(x + w, y, 0), at(x + w, y + h, 0)].reverse(), colour(bright(wall, 0.82), DOT, 0));
      side([at(x, y + h, high), at(x + w, y + h, high), at(x + w, y + h, 0), at(x, y + h, 0)], colour(wall, DOT, 0));
      side([at(x, y, high), at(x + w, y, high), at(x + w, y + h, high), at(x, y + h, high)], colour(top, DOT, 0));
    }
    if (grown >= 1) continue;
    const near = new Path2D(), far = new Path2D();
    let tint = 0;
    for (const dot of list) {
      const u = clamp((time - dot.wait) / GATHER), go = smooth(clamp((u - 0.16) / 0.84));
      const [gx, gy, gz] = onGlobe(dot.i, t), [mx, my, , k] = onMap(dot.x, dot.y, high);
      // First straight up from the globe, then over to the island.
      const lift = 1 + 0.42 * smooth(clamp(u * 2.4));
      const rise = Math.sin(Math.PI * go) * setup.h * 0.07;
      circle(gz > -0.05 || go > 0.25 ? near : far, mix(gx * lift, mx, go), mix(gy * lift, my, go) - rise, mix(setup.sparse ? 1.35 : 1.5, Math.min(4.2, Math.max(1.4, reach * k * 0.3)), go));
      tint += go;
    }
    ink.fillStyle = colour(DOT, top, smooth(clamp(tint / Math.max(1, list.length))));
    ink.globalAlpha = 0.16 * (1 - solid);
    ink.fill(far);
    ink.globalAlpha = 0.92 * (1 - solid);
    ink.fill(near);
  }
  return done;
}
function draw(t: number) {
  const { w, h, dpr } = setup;
  ink.setTransform(dpr, 0, 0, dpr, (w * dpr) / 2, (h * dpr) / 2);
  ink.globalAlpha = 1;
  ink.clearRect(-w / 2, -h / 2, w, h);
  if (!teams && islands && view && t >= TURN) { since = t; share(t); }
  if (teams) return gather(t);
  globe(t);
  return false;
}

scope.onmessage = ({ data }) => {
  if (data.view) view = data.view;
  if (data.islands) islands = data.islands;
  if (data.setup) {
    setup = data.setup;
    ink = setup.canvas.getContext("2d")!;
    dots = points(setup.sparse);
    draw(0);
    scope.postMessage("ready");
  }
  if (data.go) {
    const start = performance.now();
    let told = false, frames = 0;
    const next = () => {
      frames++;
      // A device that cannot draw the globe smoothly gets the short way in instead of a slow one.
      if (!teams && islands && frames / ((performance.now() - start) / 1000) < 15 && performance.now() - start > 500) { scope.postMessage("slow"); return; }
      // Goes on after the last island stands: the camera may still follow the mouse until the page takes over.
      if (draw(START + ((performance.now() - start) / 1000) * setup.pace) && !told) { told = true; scope.postMessage("done"); }
      (scope.requestAnimationFrame ?? ((f: () => void) => scope.setTimeout(f, 16)))(next);
    };
    next();
  }
};
