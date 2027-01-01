// Curling stones: speckled granite, a bright cap and gooseneck handle, and the coat that grows round them.
import * as THREE from 'three';
import { TEAMS } from './teams.js';
import { buildCoat, fitCoat } from './coat-model.js';

let granite, bodyShape, capShape, handleShape, postShape, seatShape, seatShade;

function graniteTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#4d5965';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = ['#3b4651', '#6b7783', '#8d99a5', '#56616d'][i % 4];
    g.fillRect((i * 47.3) % 128, (i * 83.7 + (i % 7) * 13) % 128, 1.6, 1.6);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The soft dark ring where a stone meets the ice: light from the sky cannot get in under its belly. */
function seatTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'), fade = g.createRadialGradient(64, 64, 44, 64, 64, 64);
  fade.addColorStop(0, 'rgba(14,34,66,.78)');
  fade.addColorStop(0.35, 'rgba(14,34,66,.5)');
  fade.addColorStop(1, 'rgba(18,44,80,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Drawn a third taller than they play: from almost straight above, height is what tells a stone from a button.
const TALL = 1.35;

const turned = (side, around) => new THREE.LatheGeometry(side.map(([x, y]) => new THREE.Vector2(x, y)), around);

function shapes(sky) {
  granite = new THREE.MeshPhysicalMaterial({ map: graniteTexture(), roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.16, envMap: sky, envMapIntensity: 0.28 });
  const side = [[0.02, 0], [0.13, 0], [0.18, 0.02], [0.2, 0.05], [0.2, 0.085], [0.185, 0.115], [0.15, 0.132], [0, 0.135]];
  bodyShape = turned(side, 48);
  // The cap is a shallow dome with a rolled lip, so it has a lit side and a shaded side even from straight above.
  capShape = turned([[0.168, -0.012], [0.171, 0], [0.168, 0.01], [0.158, 0.02], [0.144, 0.025], [0.132, 0.022], [0.122, 0.015], [0.112, 0.016], [0.085, 0.032], [0.045, 0.044], [0, 0.047]], 48);
  seatShape = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  seatShade = new THREE.MeshBasicMaterial({ map: seatTexture(), transparent: true, depthWrite: false });
  handleShape = new THREE.CapsuleGeometry(0.03, 0.15, 4, 10);
  handleShape.rotateZ(Math.PI / 2);
  postShape = new THREE.CylinderGeometry(0.02, 0.026, 0.05, 10);
}

export function buildStoneModel(stone, sky) {
  if (!granite) shapes(sky);
  const team = TEAMS[stone.team];
  const all = new THREE.Group(), turning = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(team.colour).multiplyScalar(stone.team ? 0.93 : 0.82), roughness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.1, envMap: sky, envMapIntensity: 0.22 });
  const grip = new THREE.MeshStandardMaterial({ color: stone.team ? '#fffbe8' : '#ffffff', roughness: 0.3, envMap: sky, envMapIntensity: 0.25 });
  const body = new THREE.Mesh(bodyShape, granite);
  const cap = new THREE.Mesh(capShape, paint);
  cap.position.y = 0.138;
  const post = new THREE.Mesh(postShape, grip);
  post.position.set(-0.055, 0.175, 0);
  const handle = new THREE.Mesh(handleShape, grip);
  handle.position.set(0.01, 0.205, 0);
  for (const m of [body, cap, post, handle]) { m.castShadow = true; m.receiveShadow = true; turning.add(m); }
  const coat = buildCoat(team, stone.id % 17);
  turning.scale.y = TALL;
  turning.add(coat);
  const seat = new THREE.Mesh(seatShape, seatShade);
  seat.position.y = 0.064;
  all.add(turning, seat);
  return { all, turning, coat, seat };
}

export function poseStone(model, stone, showR) {
  model.all.position.set(stone.x, 0, stone.y);
  model.turning.rotation.y = -stone.angle + stone.id * 0.9;
  fitCoat(model.coat, showR);
  // The seat leans the way the noon sun throws every other shadow.
  const r = Math.max(0.2, showR), lean = 0.055 + (r - 0.2) * 0.1;
  model.seat.scale.setScalar(r * 1.22);
  model.seat.position.set(lean * 1.08, 0.064, lean);
}
