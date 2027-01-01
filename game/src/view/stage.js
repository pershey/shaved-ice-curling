// Renderer, noon sun and the camera that looks almost straight down on the sheet.
import * as THREE from 'three';
import { bakeNoonSky } from './noon-sky.js';
import { SHEET, FAR_HOG, TEE } from '../rules/sheet-lines.js';

const TILT = 0.3;
export const HOUSE_VIEW = { x: 17.72, wide: 10.1 };
const RUN_WIDE = 11;

export function buildStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d9a066');
  const sky = bakeNoonSky(renderer);
  const camera = new THREE.PerspectiveCamera(24, 1.6, 1, 80);

  scene.add(new THREE.HemisphereLight('#eaf6ff', '#ffe2bd', 1.25));
  const sun = new THREE.DirectionalLight('#fff1d6', 2.75);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 30 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.012;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  const look = { x: HOUSE_VIEW.x, wide: HOUSE_VIEW.wide, wantX: HOUSE_VIEW.x, wantWide: HOUSE_VIEW.wide, shake: 0 };

  function place() {
    // A short, wide window sees more ice to the sides, never less from board to board.
    const away = look.wide / (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.min(1.6, camera.aspect));
    const jolt = look.shake * (Math.random() - 0.5) * 0.08;
    const midZ = 0.06;
    camera.position.set(look.x + jolt, Math.cos(TILT) * away, midZ + Math.sin(TILT) * away + jolt);
    camera.lookAt(look.x + jolt, 0, midZ + jolt);
    sun.target.position.set(look.x, 0, 0);
    sun.position.set(look.x - 6.5, 9.5, -6);
  }

  return {
    renderer, scene, camera, look, sky,
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      place();
    },
    /** Keep a running stone in the left third until the whole house is in the picture. */
    follow(stone) {
      look.wantWide = stone ? RUN_WIDE : HOUSE_VIEW.wide;
      look.wantX = stone ? Math.max(SHEET.x0 + 4.4, Math.min(HOUSE_VIEW.x - 0.45, stone.x + 2.8)) : HOUSE_VIEW.x;
    },
    jump() { look.x = look.wantX; look.wide = look.wantWide; look.shake = 0; place(); },
    step(dt) {
      const k = 1 - Math.exp(-dt * 3.6);
      look.x += (look.wantX - look.x) * k;
      look.wide += (look.wantWide - look.wide) * k;
      look.shake *= Math.exp(-dt * 7);
      place();
    },
    render() { renderer.render(scene, camera); },
  };
}

/** Screen pixel of a point on the sheet, and back again. */
export function sheetToScreen(stage, x, y, up = 0) {
  const v = new THREE.Vector3(x, up, y).project(stage.camera);
  const c = stage.renderer.domElement;
  return [(v.x + 1) / 2 * c.clientWidth, (1 - v.y) / 2 * c.clientHeight];
}

const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
export function screenToSheet(stage, px, py) {
  const c = stage.renderer.domElement;
  ray.setFromCamera(new THREE.Vector2((px / c.clientWidth) * 2 - 1, 1 - (py / c.clientHeight) * 2), stage.camera);
  return ray.ray.intersectPlane(flat, hit) ? { x: hit.x, y: hit.z } : { x: TEE, y: 0 };
}

export { FAR_HOG };
