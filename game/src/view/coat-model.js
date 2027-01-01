// The coat of shaved ice on a stone: a lumpy dome that widens with it, team syrup soaking out from the handle.
import * as THREE from 'three';

const RINGS = 12, SPOKES = 56;

export function buildCoat(team, seed) {
  const at = [], tint = [], faces = [];
  const white = new THREE.Color('#ffffff'), syrup = new THREE.Color(team.colour), pale = new THREE.Color(team.pale);
  const wave = (a, k) => Math.sin(a * k + seed * 1.7) * 0.5 + Math.sin(a * (k + 3) + seed * 4.1) * 0.5;
  for (let i = 0; i <= RINGS; i++) {
    const t = i / RINGS;
    for (let j = 0; j < SPOKES; j++) {
      const a = (j / SPOKES) * Math.PI * 2;
      const lump = Math.sin(i * 2.3 + j * 1.9 + seed) * Math.sin(i * 1.1 - j * 0.83 + seed * 3);
      const edge = t * (1 + wave(a, 5) * 0.035 * t + lump * 0.018);
      const high = 0.92 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.6)), 0.62) + lump * 0.09 * (1 - t * 0.6) + 0.04;
      at.push(Math.cos(a) * edge, i === RINGS ? 0 : high, Math.sin(a) * edge);
      const soak = 0.6 + wave(a, 4) * 0.03;
      const c = t < soak ? syrup.clone() : t < soak + 0.12 ? pale.clone().lerp(white, 0.35) : t > 0.97 ? white.clone().multiplyScalar(0.72) : white.clone().multiplyScalar(0.985 + lump * 0.015);
      tint.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SPOKES; j++) {
    const n = (j + 1) % SPOKES, p = i * SPOKES;
    faces.push(p + j, p + n, p + SPOKES + j, p + n, p + SPOKES + n, p + SPOKES + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function fitCoat(mesh, r) {
  mesh.visible = r > 0.207;
  const tall = 0.1 + (r - 0.2) * 0.22;
  mesh.scale.set(r * 1.02, tall, r * 1.02);
}
