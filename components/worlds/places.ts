/** One place on the map, in world pixels. x and y are its centre. */
export type Island = { id: string; x: number; y: number; w: number; h: number; d: number; top: string; side: string; ink: string };
const place = (id: string, x: number, y: number, w: number, h: number, d: number, top: string, side: string, ink = "#fff"): Island => ({ id, x, y, w, h, d, top, side, ink });

/**
 * The islands in travel order. The tour runs once around the map, right, over the top, down the
 * left and along the bottom, so that neighbours in the order are also neighbours on the map.
 * After the last island comes the opening again.
 */
export const islands: Island[] = [
  place("mk-ops", 0, -170, 1040, 800, 130, "#ff6b2c", "#c8430c", "#2b0d00"),
  place("mk-adisyon", 1260, -430, 900, 680, 100, "#2450e6", "#1433a6"),
  place("mk-farm", 1190, 430, 860, 660, 100, "#23965a", "#12673b"),
  place("mk-resepsiyon", 2240, 420, 860, 640, 90, "#0d6f86", "#07495a"),
  place("aura-gunluk", 3260, 640, 940, 760, 90, "#6a48e0", "#4427ae"),
  place("mavi-kadraj-ile-ogreniyorum", 3240, -180, 620, 460, 70, "#ffc928", "#cf9500", "#2e2000"),
  place("bebegimin-ilk-yili", 2320, -480, 560, 760, 80, "#ff9c86", "#d96650", "#3c0d04"),
  place("namehub", 2700, -1330, 860, 620, 80, "#c5ee4a", "#8fb51a", "#1d2900"),
  place("mavi-kadraj", 1640, -1330, 900, 640, 90, "#123f8c", "#08265c"),
  place("kadraj-rotam", 580, -1290, 900, 640, 80, "#a8431d", "#762a0d"),
  place("mk-pati", -370, -1140, 660, 480, 70, "#ec4a78", "#ae2350", "#36000f"),
  place("mk-traceops", -1180, -1130, 620, 440, 60, "#46536a", "#2b3547"),
  place("calismalar", -1190, -460, 780, 520, 60, "#ffd9a0", "#d9a45c", "#3a1f00"),
  place("cozumler", -1330, 340, 1180, 880, 70, "#0fb5a6", "#0a7d73", "#00231f"),
  place("surec", -640, 2120, 2160, 560, 40, "#effaf4", "#a5cdb9", "#0c2340"),
  place("fiyatlar", 1640, 2010, 1980, 560, 40, "#ffffff", "#a9c7d3", "#0c2340"),
  place("kaynaklar", 3240, 1690, 1000, 640, 80, "#d6452f", "#9c2a18"),
  place("kurucu", 3060, 2620, 1080, 600, 80, "#7b2d8b", "#561c63"),
  place("sorular", 1900, 2830, 900, 600, 70, "#ffc928", "#cf9500", "#2e2000"),
  place("iletisim", 700, 2830, 1080, 520, 60, "#0c2340", "#051427"),
];
export const islandOf = new Map(islands.map((i) => [i.id, i]));
/** Every stop of the tour. "start" is the opening view and has no island. */
export const tour = ["start", ...islands.map((i) => i.id)];
/** Phones carry a smaller map: what sells and what answers questions. The other works stand under "calismalar". */
export const phoneMap = new Set(["start", "mk-ops", "mk-resepsiyon", "bebegimin-ilk-yili", "mavi-kadraj", "calismalar", "cozumler", "surec", "fiyatlar", "kaynaklar", "sorular", "iletisim"]);
/** Islands that are not products. */
export const sections = new Set(["calismalar", "cozumler", "surec", "fiyatlar", "kaynaklar", "kurucu", "sorular", "iletisim"]);
/** The piece of world the small map shows. */
export const mapArea = { x: -2050, y: -1780, w: 5900, h: 5080 };

/** Where the coast of all islands together ends. */
export const coast = {
  left: Math.min(...islands.map((i) => i.x - i.w / 2)),
  right: Math.max(...islands.map((i) => i.x + i.w / 2)),
  top: Math.min(...islands.map((i) => i.y - i.h / 2)),
  bottom: Math.max(...islands.map((i) => i.y + i.h / 2)),
};
/** Distance from a point to an island, 0 on the island itself. */
export const distance = (i: Island, x: number, y: number) => Math.hypot(Math.max(0, Math.abs(x - i.x) - i.w / 2), Math.max(0, Math.abs(y - i.y) - i.h / 2));
export const nearestIsland = (list: Island[], x: number, y: number) => list.reduce((best, i) => (distance(i, x, y) < distance(best, x, y) ? i : best));
