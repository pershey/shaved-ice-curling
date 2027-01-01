// What a polished stone reflects: a noon sky, one hard sun, a white awning and the warm boards below. Made here, not loaded.
import * as THREE from 'three';

const DOME = /* glsl */ `
varying vec3 vWay;
float patchOf(vec3 way, vec3 at, float wide, float soft) { return smoothstep(wide - soft, wide, dot(way, normalize(at))); }
void main() {
  vec3 w = normalize(vWay);
  vec3 c = mix(vec3(0.60, 0.72, 0.84), vec3(0.16, 0.36, 0.66), smoothstep(0.0, 0.9, w.y));
  c = mix(vec3(0.42, 0.25, 0.13), c, smoothstep(-0.12, 0.06, w.y));
  c += vec3(1.0, 0.93, 0.8) * 16.0 * patchOf(w, vec3(-0.55, 0.72, -0.5), 0.975, 0.02);
  c += vec3(0.9, 0.96, 1.0) * 1.9 * patchOf(w, vec3(-0.75, 0.45, 0.3), 0.86, 0.1);
  gl_FragColor = vec4(c, 1.0);
}`;

/** Bakes the sky once into the blurred levels a rough or shiny material picks from. */
export function bakeNoonSky(renderer) {
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fragmentShader: DOME,
    vertexShader: 'varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  }));
  const sky = new THREE.Scene();
  sky.add(dome);
  const oven = new THREE.PMREMGenerator(renderer);
  const baked = oven.fromScene(sky, 0.01).texture;
  oven.dispose();
  return baked;
}
