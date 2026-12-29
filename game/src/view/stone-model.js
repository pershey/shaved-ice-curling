// Curling stones: speckled granite, a bright cap and gooseneck handle, and the coat that grows round them.
import * as THREE from 'three';
import { TEAMS } from './teams.js';
import { buildCoat, fitCoat } from './coat-model.js';

let granite, bodyShape, capShape, handleShape, postShape;

function graniteTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#8f9aa6';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = ['#5e6873', '#b9c2cb', '#dfe5ea', '#747f8a'][i % 4];
    g.fillRect((i * 47.3) % 128, (i * 83.7 + (i % 7) * 13) % 128, 1.6, 1.6);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function shapes() {
  granite = new THREE.MeshStandardMaterial({ map: graniteTexture(), roughness: 0.32 });
  const side = [[0.02, 0], [0.13, 0], [0.18, 0.02], [0.2, 0.05], [0.2, 0.085], [0.185, 0.115], [0.15, 0.132], [0, 0.135]];
  bodyShape = new THREE.LatheGeometry(side.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  capShape = new THREE.CylinderGeometry(0.128, 0.14, 0.022, 36);
  handleShape = new THREE.CapsuleGeometry(0.025, 0.13, 4, 10);
  handleShape.rotateZ(Math.PI / 2);
  postShape = new THREE.CylinderGeometry(0.02, 0.026, 0.05, 10);
}

export function buildStoneModel(stone) {
  if (!granite) shapes();
  const team = TEAMS[stone.team];
  const all = new THREE.Group(), turning = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: team.colour, roughness: 0.28 });
  const grip = new THREE.MeshStandardMaterial({ color: stone.team ? '#fffbe8' : '#ffffff', roughness: 0.3 });
  const body = new THREE.Mesh(bodyShape, granite);
  const cap = new THREE.Mesh(capShape, paint);
  cap.position.y = 0.144;
  const post = new THREE.Mesh(postShape, grip);
  post.position.set(-0.055, 0.175, 0);
  const handle = new THREE.Mesh(handleShape, grip);
  handle.position.set(0.01, 0.205, 0);
  for (const m of [body, cap, post, handle]) { m.castShadow = true; m.receiveShadow = true; turning.add(m); }
  const coat = buildCoat(team, stone.id % 17);
  turning.add(coat);
  all.add(turning);
  return { all, turning, coat };
}

export function poseStone(model, stone, showR) {
  model.all.position.set(stone.x, 0, stone.y);
  model.turning.rotation.y = -stone.angle + stone.id * 0.9;
  fitCoat(model.coat, showR);
}
