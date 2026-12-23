import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** The modelled devices, lights and floor of the Obsidian studio, shared by the live hero and the still renderer. */

export type Device = {
  group: THREE.Group;
  /** Screen centre and facing, used to frame the device straight on. */
  screen: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  width: number;
  height: number;
};

export function roundedPlane(width: number, height: number, radius: number) {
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

export function materials() {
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
export type Materials = ReturnType<typeof materials>;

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

export function buildMonitor(m: Materials): Device {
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

export function buildLaptop(m: Materials): Device {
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

/** width and height are the screen; 16:9 screenshots get a slightly wider phone instead of a crop. */
export function buildPhone(m: Materials, width = 1.02, height = 2.2): Device {
  const group = new THREE.Group();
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
export function studioEnvironment(renderer: THREE.WebGLRenderer) {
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
export function floorFade() {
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

export function studioLights(scene: THREE.Scene, compact: boolean) {
  const key = new THREE.SpotLight(0xdfe9ff, 1500, 40, 0.5, 0.8, 2);
  key.position.set(-5, 11, 7);
  key.target.position.set(0, 0.5, 0);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(compact ? 1024 : 2048);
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
  return [key, rim, warm];
}
export function studioFloor() {
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(15, 64),
    new THREE.MeshStandardMaterial({
      color: 0x141922, roughness: 0.62, metalness: 0.25, transparent: true, opacity: 0.94, alphaMap: floorFade(),
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  return floor;
}
/** Fills the screen like object-fit: cover with the top edge kept. */
export function show(device: Device, texture: THREE.Texture) {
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
}
