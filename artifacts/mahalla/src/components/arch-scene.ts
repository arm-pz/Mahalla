/**
 * The Radar's 3D scene: a stone mihrab arch with a jali (pierced lattice) of
 * eight-point stars. The sun or moon of the current salah phase shines through
 * the jali and lays its star pattern on the courtyard floor. Loaded lazily;
 * the caller keeps a flat SVG arch in place until this mounts, and keeps it if
 * WebGL is missing.
 */
import * as THREE from "three";
import { gsap } from "gsap";
import type { Sky } from "@/lib/sky";

const R_IN = 1; // inner arch radius (half width)
const R_OUT = 1.32;
const SPRING = 2.1; // height where the semicircle starts

function archPath(target: THREE.Path, r: number, spring: number, reverse = false) {
  if (!reverse) {
    target.moveTo(-r, 0);
    target.lineTo(r, 0);
    target.lineTo(r, spring);
    target.absarc(0, spring, r, 0, Math.PI, false);
    target.lineTo(-r, 0);
  } else {
    target.moveTo(-r, 0);
    target.lineTo(-r, spring);
    target.absarc(0, spring, r, Math.PI, 0, true);
    target.lineTo(r, 0);
    target.lineTo(-r, 0);
  }
}

function insideArch(x: number, y: number, r: number, spring: number, margin: number) {
  if (y < margin) return false;
  if (y <= spring) return Math.abs(x) <= r - margin;
  return Math.hypot(x, y - spring) <= r - margin;
}

/** Eight-point star (two overlapping squares), as a hole path. */
function starPath(cx: number, cy: number, r: number): THREE.Path {
  const p = new THREE.Path();
  const inner = r * 0.62;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.PI / 8;
    const rr = i % 2 === 0 ? r : inner;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}

export interface ArchScene {
  setSky(sky: Sky, animate?: boolean): void;
  dispose(): void;
}

export function mountArchScene(canvas: HTMLCanvasElement, sky: Sky, opts: { reducedMotion: boolean; onReady?: () => void }): ArchScene | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  // Arch frame: outer arch with the inner arch cut out.
  const frameShape = new THREE.Shape();
  archPath(frameShape, R_OUT, SPRING);
  const opening = new THREE.Path();
  archPath(opening, R_IN, SPRING, true);
  frameShape.holes.push(opening);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 48 });
  frameGeo.translate(0, 0, -0.21);

  // Jali: the opening filled with a thin screen of star holes on a staggered grid.
  const jaliShape = new THREE.Shape();
  archPath(jaliShape, R_IN, SPRING);
  const step = 0.25;
  const starR = 0.1;
  for (let row = 0, y = step * 0.7; y < SPRING + R_IN; row++, y += step * 0.866) {
    const offset = row % 2 ? step / 2 : 0;
    for (let x = -R_IN + offset; x <= R_IN; x += step) {
      if (insideArch(x, y, R_IN, SPRING, starR + 0.04)) jaliShape.holes.push(starPath(x, y, starR));
    }
  }
  const jaliGeo = new THREE.ExtrudeGeometry(jaliShape, { depth: 0.06, bevelEnabled: false, curveSegments: 48 });
  jaliGeo.translate(0, 0, -0.03);

  const stone = new THREE.MeshStandardMaterial({ color: sky.stone, roughness: 0.82, metalness: 0.0 });
  const jaliMat = new THREE.MeshStandardMaterial({ color: sky.stone, roughness: 0.7, metalness: 0.0 });
  const arch = new THREE.Group();
  const frame = new THREE.Mesh(frameGeo, stone);
  const jali = new THREE.Mesh(jaliGeo, jaliMat);
  for (const m of [frame, jali]) {
    m.castShadow = true;
    m.receiveShadow = true;
    arch.add(m);
  }
  // Plinth step the arch stands on.
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(R_OUT * 2 + 0.5, 0.14, 0.8), stone);
  plinth.position.y = 0.07;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  arch.add(plinth);
  frame.position.y = 0.14;
  jali.position.y = 0.14;
  scene.add(arch);

  // The floor only shows shadow, so the flat CSS ground field shows through
  // everywhere else and the jali's lit stars read as gaps in the shadow.
  const floorMat = new THREE.ShadowMaterial({ opacity: sky.shadow });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8577, 1.6);
  scene.add(hemi);
  // Soft fill from the viewer's side so the carved face reads as stone, not silhouette.
  const fill = new THREE.DirectionalLight(0xffffff, 1.3);
  fill.position.set(-3, 4, 9);
  scene.add(fill);
  const sun = new THREE.DirectionalLight(sky.light, sky.intensity);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -6;
  sun.shadow.camera.right = 6;
  sun.shadow.camera.top = 6;
  sun.shadow.camera.bottom = -6;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 30;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 3;
  scene.add(sun);
  scene.add(sun.target);

  const light = { elevation: sky.elevation, azimuth: sky.azimuth };
  const placeSun = () => {
    // Light comes from behind the arch so the jali pattern falls toward the viewer.
    const d = 12;
    sun.position.set(Math.sin(light.azimuth) * d, Math.sin(light.elevation) * d + 0.5, -Math.cos(light.azimuth) * Math.cos(light.elevation) * d);
    sun.target.position.set(0, 0, 1.2);
  };
  placeSun();

  const view = { yaw: -0.32, dolly: 0, lift: 0 };
  const placeCamera = () => {
    const aspect = camera.aspect;
    // Pull back on narrow screens so the whole arch and its shadow fit.
    const dist = (aspect < 1.2 ? 10.5 : aspect < 1.8 ? 9.6 : 10.2) + view.dolly;
    camera.position.set(Math.sin(view.yaw) * dist, 2.4 + view.lift, Math.cos(view.yaw) * dist);
    camera.lookAt(0, 1.55, 0.6);
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    placeCamera();
    render();
  };
  const render = () => renderer.render(scene, camera);

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; });
  io.observe(canvas);

  const tweens: gsap.core.Animation[] = [];
  const tick = () => {
    if (visible && !document.hidden) {
      placeCamera();
      placeSun();
      render();
    }
  };
  if (opts.reducedMotion) {
    placeCamera();
    render();
  } else {
    // Arrival: the camera settles in, then a slow walk around the arch keeps
    // the jali shadow moving very slightly, like light over an afternoon.
    view.dolly = 2.2;
    view.lift = 0.6;
    tweens.push(gsap.to(view, { dolly: 0, lift: 0, duration: 2.4, ease: "power3.out" }));
    tweens.push(gsap.to(view, { yaw: 0.32, duration: 22, ease: "sine.inOut", repeat: -1, yoyo: true }));
    gsap.ticker.add(tick);
  }
  opts.onReady?.();

  return {
    setSky(next, animate = true) {
      const to = (obj: object, vars: gsap.TweenVars) => (animate && !opts.reducedMotion ? gsap.to(obj, { duration: 1.6, ease: "sine.inOut", ...vars }) : gsap.set(obj, vars));
      to(light, { elevation: next.elevation, azimuth: next.azimuth });
      to(sun, { intensity: next.intensity });
      to(floorMat, { opacity: next.shadow });
      const c = new THREE.Color(next.light);
      to(sun.color, { r: c.r, g: c.g, b: c.b });
      const s = new THREE.Color(next.stone);
      to(stone.color, { r: s.r, g: s.g, b: s.b });
      to(jaliMat.color, { r: s.r, g: s.g, b: s.b, onUpdate: render, onComplete: render });
    },
    dispose() {
      gsap.ticker.remove(tick);
      tweens.forEach((t) => t.kill());
      ro.disconnect();
      io.disconnect();
      frameGeo.dispose();
      jaliGeo.dispose();
      plinth.geometry.dispose();
      floor.geometry.dispose();
      stone.dispose();
      jaliMat.dispose();
      floorMat.dispose();
      renderer.dispose();
    },
  };
}
