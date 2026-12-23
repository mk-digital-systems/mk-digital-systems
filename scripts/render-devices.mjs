/**
 * Renders the Obsidian studio stills (public/design/studio-*.webp) from the same 3D devices as
 * the live hero. Run by hand after a product screenshot or a device model changes:
 *   node scripts/render-devices.mjs [name ...]
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";
import ts from "typescript";

const root = process.cwd();
/** at: x, z, turn (radians), scale. eye/look in scene units, fov in degrees. */
const shots = {
  "story-ops": { size: [1800, 1080], fov: 24, eye: [-3.6, 2.8, 12.4], look: [-0.35, 1.75, 0], devices: [["laptop", "/design/ops-project.webp", 0, 0, 0.12, 1.45]] },
  "story-adisyon": { size: [1800, 1080], fov: 24, eye: [3.2, 1.7, 13.5], look: [0.5, 2.35, 0], devices: [["monitor", "/cases/adisyon-kitchen.webp", -0.6, -0.8, 0.1, 1], ["phone", "/hero/adisyon-garson.webp", 3.1, 1.6, -0.2, 1.25]] },
  "story-farm": { size: [1800, 1080], fov: 24, eye: [-2.6, 3.2, 14], look: [0.1, 2.25, 0], devices: [["monitor", "/cases/farm-dashboard.webp", 1, -1, -0.14, 1], ["laptop", "/cases/farm-reports.webp", -3, 1.2, 0.32, 1]] },
  "product-resepsiyon": { size: [1800, 1080], fov: 24, eye: [2.8, 2.2, 16.2], look: [0, 2.5, 0], devices: [["monitor", "/work/mk-resepsiyon.webp", 0, 0, -0.16, 1.08]] },
  "product-aura": { size: [1800, 1080], fov: 24, eye: [-1.2, 1.9, 12.4], look: [0, 2.15, 0], devices: [["phone", "/hero/aura-mood.webp", -2.5, -0.5, 0.34, 1.6], ["phone", "/hero/aura-calendar.webp", 2.5, -0.5, -0.34, 1.6], ["phone", "/hero/aura-today.webp", 0, 0.8, 0, 1.65]] },
  "product-bebegim": { size: [1800, 1080], fov: 24, eye: [2.8, 1.7, 12], look: [0, 2.25, 0], devices: [["phone", "/work/bebegimin-ilk-yili.webp", 0, 0, -0.3, 1.7]] },
  "product-namehub": { size: [1800, 1080], fov: 24, eye: [-3, 2.6, 16.2], look: [0, 2.5, 0], devices: [["monitor", "/hero/namehub.webp", 0, 0, 0.16, 1.08]] },
  "product-mavi-kadraj": { size: [1800, 1080], fov: 24, eye: [0, 1.6, 16.6], look: [0, 2.55, 0], devices: [["monitor", "/hero/mavi-kadraj-arsiv.webp", 0, 0, 0, 1.12]] },
  "product-kadraj-rotam": { size: [1800, 1080], fov: 24, eye: [3.4, 2.7, 12.4], look: [0, 1.75, 0], devices: [["laptop", "/hero/kadraj-rotam.webp", 0, 0, -0.14, 1.45]] },
  "product-pati": { size: [1800, 1080], fov: 24, eye: [3.2, 1.7, 13.5], look: [0.5, 2.35, 0], devices: [["monitor", "/work/mk-pati.webp", -0.6, -0.8, 0.1, 1], ["phone", "/work/mk-pati-mobile.webp", 3.1, 1.6, -0.2, 1.25]] },
  "product-traceops": { size: [1800, 1080], fov: 24, eye: [-3.2, 1.9, 13.5], look: [0.2, 2.35, 0], devices: [["monitor", "/work/mk-traceops.webp", 0.7, -0.8, -0.1, 1], ["phone", "/work/mk-traceops-mobile.webp", -3, 1.6, 0.2, 1.25]] },
  "product-ogreniyorum": { size: [1800, 1080], fov: 24, eye: [1.2, 1.9, 12.4], look: [0, 2.15, 0], devices: [["phone", "/work/ogreniyorum-yesil.webp", -2.5, -0.5, 0.34, 1.6], ["phone", "/work/ogreniyorum-sayilar.webp", 2.5, -0.5, -0.34, 1.6], ["phone", "/work/ogreniyorum-renkler.webp", 0, 0.8, 0, 1.65]] },
  "work-web": { size: [900, 640], fov: 24, eye: [-2.2, 2.6, 13], look: [0, 2.45, 0], devices: [["monitor", "/hero/namehub.webp", 0, 0, 0.12, 1]] },
  "work-software": { size: [900, 640], fov: 24, eye: [2.2, 2.6, 13], look: [0, 2.45, 0], devices: [["monitor", "/hero/mavi-kadraj-arsiv.webp", 0, 0, -0.12, 1]] },
  "work-business": { size: [900, 640], fov: 24, eye: [-2.2, 2.3, 9], look: [0, 1.35, 0], devices: [["laptop", "/work/mk-resepsiyon.webp", 0, 0, 0.16, 1.15]] },
  "work-mobile": { size: [900, 640], fov: 24, eye: [0, 2.2, 11], look: [0, 2, 0], devices: [["phone", "/hero/aura-mood.webp", -1.95, -0.5, 0.32, 1.6], ["phone", "/hero/aura-calendar.webp", 1.95, -0.5, -0.32, 1.6], ["phone", "/hero/aura-today.webp", 0, 0.7, 0, 1.6]] },
  "app-adisyon": { size: [760, 1080], fov: 24, eye: [-1.5, 1.9, 6.9], look: [0, 1.32, 0], devices: [["phone16x9", "/design/adisyon-tables.webp", 0, 0, 0.28, 1]] },
  "app-aura": { size: [760, 1080], fov: 24, eye: [1.5, 1.9, 6.9], look: [0, 1.32, 0], devices: [["phone", "/hero/aura-today.webp", 0, 0, -0.28, 1]] },
  "app-bebegim": { size: [760, 1080], fov: 24, eye: [-1.5, 1.9, 6.9], look: [0, 1.32, 0], devices: [["phone", "/work/bebegimin-ilk-yili.webp", 0, 0, 0.28, 1]] },
};

const page = `<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/":"/node_modules/three/"}}</script>
<script type="module">
import * as THREE from "three";
import * as D from "/devices.js";
const loader = new THREE.TextureLoader();
window.render = async (shot) => {
  const [w, h] = shot.size;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(2); renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.environment = D.studioEnvironment(renderer); scene.environmentIntensity = 1.47;
  D.studioLights(scene, false);
  const m = D.materials(), rig = new THREE.Group();
  const build = { monitor: D.buildMonitor, laptop: D.buildLaptop, phone: D.buildPhone, phone16x9: (m) => D.buildPhone(m, 1.2, 2.146) };
  for (const [kind, src, x, z, turn, scale] of shot.devices) {
    const texture = await loader.loadAsync("/public" + src);
    texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 16;
    const device = build[kind](m);
    D.show(device, texture);
    device.group.position.set(x, 0, z); device.group.rotation.y = turn; device.group.scale.setScalar(scale);
    rig.add(device.group);
  }
  const mirror = rig.clone(); mirror.scale.y = -1;
  mirror.traverse((node) => {
    node.castShadow = false; if (!node.isMesh) return;
    node.material = node.material.clone(); node.material.color.multiplyScalar(node.material.isMeshBasicMaterial ? 0.2 : 0.45);
  });
  scene.add(rig, mirror, D.studioFloor());
  const camera = new THREE.PerspectiveCamera(shot.fov, w / h, 0.1, 100);
  camera.position.set(...shot.eye); camera.lookAt(...shot.look);
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL("image/png");
};
window.ready = true;
</script>`;
const types = { ".js": "text/javascript", ".webp": "image/webp" };
const server = createServer(async (request, response) => {
  const url = decodeURIComponent(new URL(request.url, "http://x").pathname);
  try {
    if (url === "/") return response.setHeader("content-type", "text/html").end(page);
    if (url === "/devices.js") {
      const source = await readFile(path.join(root, "scripts/lib/studio-devices.ts"), "utf8");
      return response.setHeader("content-type", "text/javascript").end(
        ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText,
      );
    }
    const file = path.join(root, url);
    if (!/^\/(node_modules\/three|public)\//.test(url) || !file.startsWith(root)) throw new Error("not served");
    response.setHeader("content-type", types[path.extname(file)] ?? "application/octet-stream").end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
}).listen(0, "127.0.0.1");
await new Promise((done) => server.once("listening", done));
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"],
});
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(shots);
for (const name of names) {
  const tab = await browser.newPage();
  tab.on("pageerror", (error) => console.error(name, error.message));
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  await tab.waitForFunction("window.ready");
  const data = await tab.evaluate((shot) => window.render(shot), shots[name]);
  const file = path.join(root, `public/design/studio-${name}.webp`);
  const { size } = await sharp(Buffer.from(data.split(",")[1], "base64")).resize(...shots[name].size).webp({ quality: 84, alphaQuality: 90 }).toFile(file);
  console.log(`studio-${name}.webp`, `${Math.round(size / 1024)} KB`);
  await tab.close();
}
await browser.close();
server.close();
