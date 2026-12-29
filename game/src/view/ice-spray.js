// Flakes in the air: a burst when a coat cracks, a fine spray off the brush, a sift when the shaver turns.
import * as THREE from 'three';

const MANY = 900;

export function buildIceSpray(stage) {
  const flakes = Array.from({ length: MANY }, () => ({ life: 0 }));
  const mesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.7, color: '#ffffff' }), MANY);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const plain = new THREE.Color('#ffffff');
  for (let i = 0; i < MANY; i++) mesh.setColorAt(i, plain);
  stage.scene.add(mesh);
  const pose = new THREE.Object3D(), tint = new THREE.Color();
  let next = 0;

  function throwFlake(x, y, z, vx, vy, vz, size, life, colour) {
    const i = next++ % MANY;
    Object.assign(flakes[i], { x, y, z, vx, vy, vz, size, life, full: life });
    mesh.setColorAt(i, colour ? tint.set(colour) : plain);
    mesh.instanceColor.needsUpdate = true;
  }
  const r = () => Math.random() - 0.5;

  return {
    burst(knock, colour) {
      const n = Math.round(12 + knock.shed * 190 + knock.speed * 12);
      for (let i = 0; i < Math.min(190, n); i++) {
        const a = Math.random() * 6.283, v = (0.4 + Math.random() * 1.6) * (0.5 + knock.speed * 0.55);
        throwFlake(knock.x + r() * 0.2, 0.08 + Math.random() * 0.1, knock.y + r() * 0.2, Math.cos(a) * v, 0.8 + Math.random() * 1.9, Math.sin(a) * v, 0.012 + Math.random() * 0.034, 0.5 + Math.random() * 0.5, i % 5 === 0 ? colour : null);
      }
    },
    brushOff(x, z, amount) {
      for (let i = 0; i < Math.min(5, amount * 0.3); i++) throwFlake(x + r() * 0.3, 0.04, z + r() * 0.5, r() * 0.8 + 0.5, 0.5 + Math.random() * 0.7, r() * 2.2, 0.007 + Math.random() * 0.014, 0.35 + Math.random() * 0.25, null);
    },
    siftOver(x, wide) {
      for (let i = 0; i < 9; i++) throwFlake(x + r() * wide, 1.4 + Math.random(), r() * 4.6, 0, -0.6, 0, 0.008 + Math.random() * 0.012, 1.5, null);
    },
    step(dt) {
      flakes.forEach((f, i) => {
        if (f.life > 0) {
          f.life -= dt;
          f.vy -= 5.5 * dt;
          f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
          if (f.y < 0.03) { f.y = 0.03; f.vx *= 0.8; f.vz *= 0.8; f.vy = 0; }
          pose.position.set(f.x, f.y, f.z);
          pose.rotation.set(i, f.life * 5, i * 2);
          pose.scale.setScalar(f.size * Math.min(1, f.life * 5));
        } else pose.scale.setScalar(0);
        pose.updateMatrix();
        mesh.setMatrixAt(i, pose.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
