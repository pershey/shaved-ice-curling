// Behind the back boards stands the machine that makes the rink: an ice block under a hand wheel, syrup bottles beside it.
import * as THREE from 'three';
import { SHEET } from '../rules/sheet-lines.js';

export function buildGreatShaver(stage) {
  const all = new THREE.Group();
  all.position.set(SHEET.x1 + 1.35, 0, 0);
  stage.scene.add(all);
  const add = (shape, colour, x, y, z, rough = 0.5, more = {}) => {
    const m = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color: colour, roughness: rough, ...more }));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    all.add(m);
    return m;
  };
  add(new THREE.BoxGeometry(1.7, 0.3, 2.1), '#2f6f8f', 0, 0.15, 0);
  add(new THREE.BoxGeometry(1.15, 0.7, 1.15), '#bfe9fb', 0, 0.65, 0, 0.1, { transparent: true, opacity: 0.86 });
  const wheel = new THREE.Group();
  wheel.position.set(0, 1.25, 0);
  const iron = new THREE.MeshStandardMaterial({ color: '#e5262f', roughness: 0.4 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.06, 10, 40), iron);
  rim.rotation.x = Math.PI / 2;
  wheel.add(rim);
  for (let i = 0; i < 3; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.08), iron);
    spoke.rotation.y = (i * Math.PI) / 3;
    wheel.add(spoke);
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#ffd34d' }));
  knob.position.set(0.8, 0.1, 0);
  wheel.add(knob);
  wheel.traverse((m) => { m.castShadow = true; });
  all.add(wheel);

  const bottles = [];
  for (const [i, z] of [[0, -1.65], [1, 1.6], [2, 2.15]]) {
    const glass = add(new THREE.CapsuleGeometry(0.19, 0.55, 6, 16), '#ffffff', -0.1, 0.2, z, 0.15);
    glass.rotation.z = Math.PI / 2;
    const neck = add(new THREE.CylinderGeometry(0.06, 0.09, 0.3, 12), '#ffffff', -0.62, 0.2, z, 0.3);
    neck.rotation.z = Math.PI / 2;
    bottles[i] = glass;
  }
  let turn = 0;
  return {
    fill(syrup) { syrup.forEach((c, i) => bottles[i].material.color.set(c)); },
    crank(amount) { turn = Math.max(turn, amount); },
    step(dt) { wheel.rotation.y -= (0.15 + turn * 6) * dt; turn *= Math.exp(-dt * 1.4); },
  };
}
