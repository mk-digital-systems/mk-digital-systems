import * as THREE from "three";
import type { StageDevices } from "@/content/design-stage";
import {
  buildLaptop, buildMonitor, buildPhone, materials, show, studioEnvironment, studioFloor, studioLights, type Device,
} from "./obsidianDevices";

/** Dark product studio: modelled monitor, laptop and phones showing real product screens. */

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

  const lights = studioLights(scene, options.compact);

  const m = materials();
  const monitor = buildMonitor(m);
  const laptop = buildLaptop(m);
  const phones = [buildPhone(m), buildPhone(m), buildPhone(m)];
  const rig = new THREE.Group();
  scene.add(rig);
  // The reflection is the same set of devices mirrored under a slightly see-through floor.
  let mirror: THREE.Object3D | null = null;
  const reflected: THREE.Material[] = [];
  const floor = studioFloor();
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
  let shown: Device[] = [];
  let request = 0;
  let spread = 10;
  let centre = 2.2;
  const state = { x: 0, y: 0, progress: 0, light: 0, focus: 0 };
  const goal = { x: 0, y: 0, progress: 0, light: 0, focus: 0 };
  let target: Device | null = null;
  let frame = 0;
  let active = true;
  /** False until the first product is in place: there is nothing to draw before that. */
  let ready = false;
  let size = { width: 1, height: 1 };
  const power = lights.map((light) => light.intensity);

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
    if (!ready) {
      // Shaders compile in the background where the browser can, so the page stays responsive.
      frameCamera();
      await renderer.compileAsync(scene, camera);
      if (turn !== request) return;
      ready = true;
    }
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
    lights.forEach((light, i) => (light.intensity = power[i] * state.light));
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
    if (!frame && active && ready) frame = requestAnimationFrame(tick);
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
