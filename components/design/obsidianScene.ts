import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { StageDevices } from "@/content/design-stage";

/** Dark product studio: modelled monitor, laptop and phones showing real product screens. */

const FLOOR = 0;
type Device = {
  group: THREE.Group;
  /** Screen centre and facing, used to frame the device straight on. */
  screen: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  width: number;
  height: number;
};

function roundedPlane(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - radius);
  shape.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(x + radius, y + height);
  shape.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
  const geometry = new THREE.ShapeGeometry(shape, 10);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  return geometry;
}

function materials() {
  return {
    metal: new THREE.MeshStandardMaterial({ color: 0x8a929f, metalness: 0.9, roughness: 0.36 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1c2027, metalness: 0.75, roughness: 0.42 }),
    bezel: new THREE.MeshPhysicalMaterial({ color: 0x050608, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }),
    key: new THREE.MeshStandardMaterial({ color: 0x0b0d11, metalness: 0.1, roughness: 0.75 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff, transparent: true, opacity: 0.05, roughness: 0.06, metalness: 0, depthWrite: false,
    }),
  };
}
type Materials = ReturnType<typeof materials>;

function solid(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
function display(width: number, height: number, radius: number, m: Materials) {
  const screen = new THREE.Mesh(
    roundedPlane(width, height, radius),
    new THREE.MeshBasicMaterial({ color: 0x10141b, toneMapped: false }),
  );
  const glass = new THREE.Mesh(screen.geometry, m.glass);
  glass.position.z = 0.004;
  screen.add(glass);
  return screen;
}

function buildMonitor(m: Materials): Device {
  const group = new THREE.Group();
  const width = 6;
  const height = 3.75;
  const head = new THREE.Group();
  head.position.y = 2.95;
  head.add(solid(new RoundedBoxGeometry(width + 0.2, height + 0.2, 0.16, 5, 0.07), m.metal));
  const bezel = new THREE.Mesh(roundedPlane(width + 0.16, height + 0.16, 0.07), m.bezel);
  bezel.position.z = 0.082;
  const screen = display(width, height, 0.03, m);
  screen.position.z = 0.088;
  head.add(bezel, screen);
  const neck = solid(new RoundedBoxGeometry(0.72, 2, 0.12, 4, 0.05), m.metal);
  neck.position.set(0, 1.2, -0.34);
  neck.rotation.x = -0.1;
  const foot = solid(new RoundedBoxGeometry(2.1, 0.07, 1.45, 4, 0.03), m.metal);
  foot.position.set(0, 0.035, -0.1);
  group.add(head, neck, foot);
  return { group, screen, width, height };
}

function buildLaptop(m: Materials): Device {
  const group = new THREE.Group();
  const width = 3.5;
  const height = 2.1875;
  const base = solid(new RoundedBoxGeometry(3.78, 0.13, 2.6, 5, 0.06), m.metal);
  base.position.y = 0.075;
  group.add(base);
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.2, 0.03, 0.18, 2, 0.012), m.key, 14 * 5 + 1);
  const matrix = new THREE.Matrix4();
  let n = 0;
  for (let row = 0; row < 5; row++)
    for (let column = 0; column < 14; column++) {
      const space = row === 4 && column > 3 && column < 10;
      matrix.makeTranslation((column - 6.5) * 0.236, 0.148, -0.86 + row * 0.215);
      if (space) matrix.makeScale(0, 0, 0);
      keys.setMatrixAt(n++, matrix);
    }
  matrix.makeScale(6.8, 1, 1).setPosition(0, 0.148, 0);
  keys.setMatrixAt(n, matrix);
  const well = new THREE.Mesh(roundedPlane(3.42, 1.16, 0.05), m.dark);
  well.rotation.x = -Math.PI / 2;
  well.position.set(0, 0.1415, -0.43);
  const pad = new THREE.Mesh(roundedPlane(1.35, 0.78, 0.05), m.dark);
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.1415, 0.72);
  group.add(keys, well, pad);
  const lid = new THREE.Group();
  lid.position.set(0, 0.13, -1.26);
  lid.rotation.x = -0.3;
  const shell = solid(new RoundedBoxGeometry(3.78, 2.5, 0.075, 5, 0.035), m.metal);
  shell.position.y = 1.25;
  const bezel = new THREE.Mesh(roundedPlane(3.7, 2.42, 0.08), m.bezel);
  bezel.position.set(0, 1.25, 0.0385);
  const screen = display(width, height, 0.035, m);
  screen.position.set(0, 1.27, 0.0425);
  lid.add(shell, bezel, screen);
  group.add(lid);
  return { group, screen, width, height };
}

function buildPhone(m: Materials): Device {
  const group = new THREE.Group();
  const width = 1.02;
  const height = 2.2;
  const body = new THREE.Group();
  const shape = roundedPlane(width + 0.1, height + 0.1, 0.17);
  const outline = new THREE.Shape(
    (shape.parameters.shapes as THREE.Shape).getPoints(10),
  );
  const frame = solid(
    new THREE.ExtrudeGeometry(outline, { depth: 0.09, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 3 }),
    m.metal,
  );
  frame.position.z = -0.09;
  const bezel = new THREE.Mesh(shape, m.bezel);
  bezel.position.z = 0.0195;
  const screen = display(width, height, 0.13, m);
  screen.position.z = 0.0235;
  body.add(frame, bezel, screen);
  body.position.y = height / 2 + 0.17;
  body.rotation.x = -0.13;
  const dock = solid(new RoundedBoxGeometry(0.8, 0.16, 0.62, 4, 0.06), m.dark);
  dock.position.set(0, 0.08, 0.08);
  group.add(body, dock);
  return { group, screen, width, height };
}

/** Softboxes for the metal to reflect: a cool strip, a small warm one and a large top light. */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x05070a);
  const box = (color: number, power: number, w: number, h: number, at: [number, number, number]) => {
    const light = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    light.position.set(...at);
    light.lookAt(0, 0, 0);
    room.add(light);
  };
  box(0xffffff, 5, 9, 3, [0, 9, 3]);
  box(0x9dbcff, 7, 1.6, 9, [-10, 2, 2]);
  box(0xf0b24a, 4, 0.7, 6, [10, 2, -1]);
  box(0xffffff, 1.2, 8, 3, [0, 3, 12]);
  const generator = new THREE.PMREMGenerator(renderer);
  const texture = generator.fromScene(room, 0.03).texture;
  generator.dispose();
  return texture;
}
function floorFade() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d")!;
  const gradient = c.createRadialGradient(128, 128, 20, 128, 128, 128);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.5, "#f4f4f4");
  gradient.addColorStop(1, "#000");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export type SceneApi = ReturnType<typeof createObsidianScene>;

export function createObsidianScene(canvas: HTMLCanvasElement, options: { still: boolean; compact: boolean }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let pixelRatio = Math.min(window.devicePixelRatio, options.compact ? 1.5 : 2);

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);
  scene.environmentIntensity = 0.75;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  const key = new THREE.SpotLight(0xdfe9ff, 1500, 40, 0.5, 0.8, 2);
  key.position.set(-5, 11, 7);
  key.target.position.set(0, 0.5, 0);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(options.compact ? 1024 : 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 7;
  const rim = new THREE.SpotLight(0x7aa7ff, 700, 30, 0.6, 1, 2);
  rim.position.set(-9, 4, -5);
  rim.target.position.set(0, 1.5, 0);
  const warm = new THREE.SpotLight(0xf0b24a, 190, 26, 0.5, 1, 2);
  warm.position.set(9, 3, -3);
  warm.target.position.set(1.5, 0.5, 0);
  scene.add(key, key.target, rim, rim.target, warm, warm.target);

  const m = materials();
  const monitor = buildMonitor(m);
  const laptop = buildLaptop(m);
  const phones = [buildPhone(m), buildPhone(m), buildPhone(m)];
  const rig = new THREE.Group();
  scene.add(rig);
  // The reflection is the same set of devices mirrored under a slightly see-through floor.
  let mirror: THREE.Object3D | null = null;
  const reflected: THREE.Material[] = [];
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(15, 64),
    new THREE.MeshStandardMaterial({
      color: 0x141922, roughness: 0.62, metalness: 0.25, transparent: true, opacity: 0.94, alphaMap: floorFade(),
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  scene.add(floor);

  const loader = new THREE.TextureLoader();
  const cache = new Map<string, Promise<THREE.Texture>>();
  const load = (src: string) => {
    if (!cache.has(src))
      cache.set(src, loader.loadAsync(src).then((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        return texture;
      }));
    return cache.get(src)!;
  };
  /** Fills the screen like object-fit: cover with the top edge kept. */
  const show = (device: Device, texture: THREE.Texture) => {
    const image = texture.image as { width: number; height: number };
    const wanted = device.width / device.height;
    const actual = image.width / image.height;
    if (actual < wanted) {
      texture.repeat.set(1, actual / wanted);
      texture.offset.set(0, 1 - actual / wanted);
    } else {
      texture.repeat.set(wanted / actual, 1);
      texture.offset.set((1 - wanted / actual) / 2, 0);
    }
    device.screen.material.map = texture;
    device.screen.material.color.set(0xf2f2f2);
    device.screen.material.needsUpdate = true;
  };

  let shown: Device[] = [];
  let request = 0;
  let spread = 10;
  let centre = 2.2;
  const state = { x: 0, y: 0, progress: 0, light: 0, focus: 0 };
  const goal = { x: 0, y: 0, progress: 0, light: 0, focus: 0 };
  let target: Device | null = null;
  let frame = 0;
  let active = true;
  let size = { width: 1, height: 1 };
  const power = [key.intensity, rim.intensity, warm.intensity];

  const place = (device: Device, x: number, z: number, turn: number, scale = 1) => {
    device.group.position.set(x, 0, z);
    device.group.rotation.y = turn;
    device.group.scale.setScalar(scale);
    rig.add(device.group);
    shown.push(device);
  };

  async function setProduct(devices: StageDevices) {
    const turn = ++request;
    goal.light = 0;
    goal.focus = 0;
    wake();
    const files = [devices.monitor, devices.laptop, ...(devices.phones ?? [])].flatMap((image) => image ? [image.src] : []);
    const [textures] = await Promise.all([
      Promise.all(files.map(load)),
      new Promise((done) => setTimeout(done, options.still || !shown.length ? 0 : 260)),
    ]);
    if (turn !== request) return;
    rig.clear();
    shown = [];
    target = null;
    let next = 0;
    const handhelds = devices.phones ?? [];
    if (devices.monitor) {
      show(monitor, textures[next++]);
      const alone = !devices.laptop && !handhelds.length;
      place(monitor, devices.laptop && !handhelds.length ? 0.9 : 0, alone ? 0 : -1.5, alone ? -0.16 : -0.04);
    }
    if (devices.laptop) {
      show(laptop, textures[next++]);
      place(laptop, options.compact ? -1.8 : -3, options.compact ? 1.9 : 1.35, 0.4);
    }
    if (handhelds.length === 1) {
      show(phones[0], textures[next]);
      place(phones[0], options.compact ? 2.35 : 3.25, options.compact ? 2 : 1.5, -0.36, 1.12);
    } else
      handhelds.forEach((_, i) => {
        show(phones[i], textures[next + i]);
        const side = [0, -1, 1][i];
        place(phones[i], side * (options.compact ? 1.75 : 2.15), side ? -0.4 : 0.9, side * -0.32, 1.75);
      });
    spread = devices.laptop ? (handhelds.length ? 12.1 : 11.2) : handhelds.length ? 7.4 : 7.6;
    if (options.compact) spread = devices.laptop || devices.monitor ? 9.1 : 6.6;
    centre = 2.25;
    rig.position.x = !options.compact && devices.laptop ? 0.3 : 0;
    if (mirror) scene.remove(mirror);
    mirror = rig.clone();
    mirror.scale.y = -1;
    // A matte floor returns only a trace of the light, so the mirrored copies are much darker.
    reflected.splice(0).forEach((material) => material.dispose());
    mirror.traverse((node) => {
      node.castShadow = false;
      if (!(node instanceof THREE.Mesh)) return;
      const material = (node.material as THREE.MeshStandardMaterial).clone();
      material.color.multiplyScalar(node.material instanceof THREE.MeshBasicMaterial ? 0.2 : 0.45);
      node.material = material;
      reflected.push(material);
    });
    scene.add(mirror);
    rig.updateMatrixWorld(true);
    renderer.shadowMap.needsUpdate = true;
    goal.light = 1;
    wake();
  }

  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const closeEye = new THREE.Vector3();
  const closeLook = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const smooth = (t: number) => t * t * (3 - 2 * t);

  function frameCamera() {
    const aspect = size.width / size.height;
    const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const narrow = aspect < 1;
    // Fit the whole set by width, and leave the upper part of a wide stage to the heading.
    const room = narrow ? 0.98 : 0.9;
    const distance = Math.max(spread / (2 * tangent * aspect * room), 4.9 / (2 * tangent * (narrow ? 0.8 : 0.55)));
    eye.set(state.x * 1.5, 2.9 - state.y * 0.7, distance);
    look.set(0, centre, 0);
    const pull = smooth(Math.max(state.progress, state.focus));
    const device = target ?? shown[0];
    if (device && pull > 0) {
      device.screen.getWorldPosition(closeLook);
      device.screen.getWorldDirection(normal);
      const scale = device.group.scale.x;
      const fit = Math.max(
        (device.width * scale) / (2 * tangent * aspect * 0.86),
        (device.height * scale) / (2 * tangent * (narrow ? 0.86 : 0.66)),
      );
      closeEye.copy(closeLook).addScaledVector(normal, fit);
      closeEye.x += state.x * 0.25 * (1 - state.focus);
      eye.lerp(closeEye, pull);
      look.lerp(closeLook, pull);
    }
    const drop = narrow ? 0 : THREE.MathUtils.lerp(0.15, 0.045, pull);
    camera.aspect = aspect;
    camera.setViewOffset(size.width, size.height, 0, -drop * size.height, size.width, size.height);
    camera.position.copy(eye);
    camera.lookAt(look);
  }

  let slow = 0;
  let last = 0;
  function tick(time: number) {
    frame = 0;
    if (!active) return;
    let moving = false;
    for (const name of ["x", "y", "progress", "light", "focus"] as const) {
      const gap = goal[name] - state[name];
      const speed = name === "light" ? 0.16 : name === "focus" ? 0.12 : 0.09;
      if (options.still || Math.abs(gap) < 0.0008) state[name] = goal[name];
      else {
        state[name] += gap * speed;
        moving = true;
      }
    }
    if (goal.focus === 0 && state.focus === 0) target = null;
    [key, rim, warm].forEach((light, i) => (light.intensity = power[i] * state.light));
    scene.environmentIntensity = 0.12 + 1.35 * state.light;
    for (const device of shown) device.screen.material.color.setScalar(0.95 * state.light);
    frameCamera();
    renderer.render(scene, camera);
    // Weak GPU: drop the resolution once instead of dropping frames.
    if (last && time - last > 45 && time - last < 400 && ++slow === 12 && pixelRatio > 1) {
      pixelRatio = 1;
      resize(size.width, size.height);
    }
    last = moving ? time : 0;
    if (moving) wake();
  }
  function wake() {
    if (!frame && active) frame = requestAnimationFrame(tick);
  }
  function resize(width: number, height: number) {
    size = { width: Math.max(1, width), height: Math.max(1, height) };
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(size.width, size.height, false);
    wake();
  }

  const ray = new THREE.Raycaster();
  return {
    setProduct,
    resize,
    setPointer(x: number, y: number) {
      if (options.still) return;
      goal.x = x;
      goal.y = y;
      wake();
    },
    setProgress(value: number) {
      goal.progress = options.still ? 0 : value;
      wake();
    },
    /** Straight-on, readable view of one device; null returns to the full set. */
    focus(index: number | null) {
      if (index !== null && shown[index]) target = shown[index];
      goal.focus = index === null ? 0 : 1;
      wake();
    },
    pick(x: number, y: number) {
      ray.setFromCamera(new THREE.Vector2(x, y), camera);
      const index = shown.findIndex((device) => ray.intersectObject(device.group, true).length > 0);
      const hits = shown
        .map((device, i) => ({ i, d: ray.intersectObject(device.group, true)[0]?.distance ?? Infinity }))
        .sort((a, b) => a.d - b.d);
      return index < 0 ? null : hits[0].i;
    },
    setActive(value: boolean) {
      active = value;
      if (value) wake();
    },
    dispose() {
      active = false;
      request++;
      cancelAnimationFrame(frame);
      cache.forEach((texture) => void texture.then((t) => t.dispose()).catch(() => {}));
      for (const object of [rig, monitor.group, laptop.group, floor, ...phones.map((p) => p.group)])
        object.traverse((node) => {
          if (node instanceof THREE.Mesh) {
            node.geometry.dispose();
            (node.material as THREE.Material).dispose();
          }
        });
      reflected.forEach((material) => material.dispose());
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
