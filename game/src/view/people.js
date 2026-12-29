// Everyone at the rink is seen from above: shoulders, a straw hat with a ribbon, and for the crew, a broom.
import * as THREE from 'three';

const straw = new THREE.MeshStandardMaterial({ color: '#f3d795', roughness: 0.8 });
const skin = new THREE.MeshStandardMaterial({ color: '#d99a6c', roughness: 0.7 });
const wood = new THREE.MeshStandardMaterial({ color: '#a86b3c', roughness: 0.6 });
const bristle = new THREE.MeshStandardMaterial({ color: '#fdf6e3', roughness: 0.9 });
const shoulders = new THREE.SphereGeometry(0.2, 18, 12);
const brim = new THREE.CylinderGeometry(0.19, 0.2, 0.018, 28);
const crown = new THREE.CylinderGeometry(0.085, 0.11, 0.09, 22);
const ribbon = new THREE.CylinderGeometry(0.113, 0.116, 0.03, 22);
const arm = new THREE.CapsuleGeometry(0.035, 0.2, 4, 8);

const cast = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

export function buildPerson(shirt, band, withBroom) {
  const all = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.75 });
  const body = cast(new THREE.Mesh(shoulders, cloth));
  body.scale.set(0.8, 1, 1.18);
  body.position.y = 0.32;
  const top = new THREE.Group();
  const a = cast(new THREE.Mesh(brim, straw)), b = cast(new THREE.Mesh(crown, straw)), c = new THREE.Mesh(ribbon, new THREE.MeshStandardMaterial({ color: band, roughness: 0.6 }));
  b.position.y = 0.05; c.position.y = 0.025;
  top.add(a, b, c);
  top.position.set(0.02, 0.56, 0);
  all.add(body, top);
  const person = { all, body, top };
  if (withBroom) {
    const broom = new THREE.Group();
    const stick = cast(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 8), wood));
    stick.rotation.z = Math.PI / 2;
    stick.position.x = 0.5;
    const head = cast(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.34), bristle));
    head.position.set(1, 0, 0);
    const rim = cast(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.35), cloth));
    rim.position.set(0.97, 0.03, 0);
    const left = cast(new THREE.Mesh(arm, skin)), right = cast(new THREE.Mesh(arm, skin));
    for (const [m, z] of [[left, -0.09], [right, 0.09]]) { m.rotation.z = Math.PI / 2; m.position.set(0.2, 0.36, z); m.rotation.y = -z * 3; }
    broom.add(stick, head, rim);
    all.add(broom, left, right);
    Object.assign(person, { broom, stick, head, rim });
  }
  return person;
}

/** Stand at (x, z), face the brush spot and put the broom head on it. */
export function reachWithBroom(p, x, z, toX, toZ) {
  p.all.position.set(x, 0, z);
  const dx = toX - x, dz = toZ - z, far = Math.hypot(dx, dz) || 0.01;
  p.all.rotation.y = -Math.atan2(dz, dx);
  const drop = Math.atan2(0.36, far), long = Math.hypot(0.36, far);
  p.broom.position.set(0, 0.4, 0);
  p.broom.rotation.z = -drop;
  p.stick.scale.y = long;
  p.stick.position.x = long / 2;
  p.head.position.x = long;
  p.rim.position.x = long - 0.03;
  p.head.rotation.z = p.rim.rotation.z = drop;
}
