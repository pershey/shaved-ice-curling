// The rink's own place: a sunny boardwalk of planks, painted rails, striped parasols and a crowd in straw hats.
import * as THREE from 'three';
import { SHEET } from '../rules/sheet-lines.js';

const HATS = ['#f3d795', '#ff7a6b', '#58b7f0', '#ffffff', '#ffd34d', '#7fd38a', '#f7a8c8', '#e9c07a'];
const SHIRTS = ['#ff6f61', '#3f8fd2', '#fff1d0', '#52b788', '#f4a63a', '#b48ae0', '#2f4b7c', '#ff9fbf'];

function planks(colour) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d'), base = new THREE.Color(colour);
  for (let i = 0; i < 16; i++) {
    const k = base.clone().multiplyScalar(0.88 + ((i * 37) % 11) / 50);
    g.fillStyle = `#${k.getHexString()}`;
    g.fillRect(i * 32, 0, 32, 256);
    g.fillStyle = 'rgba(60,30,10,.35)';
    g.fillRect(i * 32, 0, 2.5, 256);
    g.fillStyle = 'rgba(60,30,10,.10)';
    for (let q = 0; q < 5; q++) g.fillRect(i * 32 + 6 + ((q * 7 + i * 5) % 22), 0, 1, 256);
    g.fillStyle = 'rgba(40,20,8,.45)';
    for (const y of [18, 238]) { g.fillRect(i * 32 + 9, y, 3, 3); g.fillRect(i * 32 + 22, y, 3, 3); }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(9, 5);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function parasolTop(cloth) {
  const g = new THREE.ConeGeometry(0.95, 0.34, 16, 1).toNonIndexed(), tint = [];
  const a = new THREE.Color(cloth[0]), b = new THREE.Color(cloth[1]), p = g.attributes.position;
  for (let i = 0; i < p.count; i += 3) {
    const mx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, mz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const c = Math.floor((Math.atan2(mz, mx) / Math.PI + 1) * 8) % 2 ? a : b;
    for (let k = 0; k < 3; k++) tint.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  return g;
}

export function buildBoardwalk(stage) {
  const all = new THREE.Group();
  stage.scene.add(all);
  const deckMat = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(46, 26), deckMat);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(11, -0.02, 0);
  deck.receiveShadow = true;
  all.add(deck);

  const railMat = new THREE.MeshStandardMaterial({ roughness: 0.5 }), capMat = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.5 });
  const long = SHEET.x1 - SHEET.x0 + 0.3;
  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(long, 0.2, 0.14), railMat), cap = new THREE.Mesh(new THREE.BoxGeometry(long, 0.03, 0.06), capMat);
    rail.position.set(10.8, 0.08, s * (SHEET.half + 0.08));
    cap.position.set(10.8, 0.195, s * (SHEET.half + 0.08));
    rail.castShadow = rail.receiveShadow = true;
    all.add(rail, cap);
  }
  const end = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, SHEET.half * 2 + 0.32), railMat);
  end.position.set(SHEET.x1 + 0.08, 0.1, 0);
  end.castShadow = true;
  all.add(end);

  // Three rows of holidaymakers down each side.
  const spots = [];
  for (let i = 0; i < 40; i++) for (let row = 0; row < 2; row++) for (const s of [-1, 1]) {
    const k = i * 7 + row * 31 + (s > 0 ? 13 : 0);
    if (k % 5 === 0) continue;
    spots.push({ x: 0.4 + i * 0.6 + (row ? 0.3 : 0) + ((k * 13) % 10) / 45, z: s * (2.86 + row * 0.52 + ((k * 17) % 10) / 60), k });
  }
  const bodies = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshStandardMaterial({ roughness: 0.8 }), spots.length);
  const brims = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.19, 0.02, 20), new THREE.MeshStandardMaterial({ roughness: 0.8 }), spots.length);
  const crowns = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.105, 0.09, 16), new THREE.MeshStandardMaterial({ roughness: 0.8 }), spots.length);
  spots.forEach((s, i) => {
    bodies.setColorAt(i, new THREE.Color(SHIRTS[s.k % 8]));
    const hat = new THREE.Color(HATS[(s.k * 3) % 8]);
    brims.setColorAt(i, hat);
    crowns.setColorAt(i, hat.clone().multiplyScalar(0.86));
  });
  for (const m of [bodies, brims, crowns]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; all.add(m); }

  const shades = new THREE.Group(), shadeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true });
  all.add(shades);
  const pose = new THREE.Object3D();
  let mood = 0, time = 0;

  return {
    dress(stall) {
      deckMat.map = planks(stall.deck);
      deckMat.needsUpdate = true;
      railMat.color.set(stall.cloth[0]);
      shades.clear();
      const top = parasolTop(stall.cloth);
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
        const p = new THREE.Mesh(top, shadeMat);
        p.position.set(1.6 + i * 2.75 + (s > 0 ? 1.1 : 0), 1.25, s * (s > 0 ? 3.75 : 4.15));
        p.rotation.y = i * 0.7;
        p.castShadow = true;
        shades.add(p);
      }
    },
    cheer(amount) { mood = Math.max(mood, amount); },
    step(dt) {
      time += dt;
      mood *= Math.exp(-dt * 1.1);
      spots.forEach((s, i) => {
        const hop = Math.max(0, Math.sin(time * 9 + s.k)) * mood * 0.2, lean = Math.sin(time * 1.3 + s.k) * 0.02;
        pose.position.set(s.x + lean, 0.28 + hop, s.z); pose.scale.set(1.12, 1, 0.8); pose.updateMatrix(); bodies.setMatrixAt(i, pose.matrix);
        pose.scale.setScalar(1);
        pose.position.y = 0.5 + hop; pose.updateMatrix(); brims.setMatrixAt(i, pose.matrix);
        pose.position.y = 0.55 + hop; pose.updateMatrix(); crowns.setMatrixAt(i, pose.matrix);
      });
      for (const m of [bodies, brims, crowns]) m.instanceMatrix.needsUpdate = true;
    },
  };
}
