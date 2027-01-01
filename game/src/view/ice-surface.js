// The sheet as a relief: the same grid the stones slide over, uploaded as a depth map and pushed up into heaps.
import * as THREE from 'three';
import { BACK_LINE, FAR_HOG, NEAR_HOG, SHEET, TEE } from '../rules/sheet-lines.js';
import { COLS, ROWS } from '../ice/shaved-ice-sheet.js';
import { buildBrushMarks } from './brush-marks.js';
import { ICE_COLOUR, ICE_HELPERS, ICE_NORMAL, ICE_ROUGH, ICE_SHADE, ICE_UNIFORMS, ICE_VERTEX } from './ice-shader.js';

export function buildIceSurface(stage) {
  const long = SHEET.x1 - SHEET.x0, wide = SHEET.half * 2;
  const shown = new Float32Array(COLS * ROWS);
  const depth = new THREE.DataTexture(shown, COLS, ROWS, THREE.RedFormat, THREE.FloatType);
  depth.minFilter = depth.magFilter = THREE.LinearFilter;
  stage.renderer.getContext().getExtension('OES_texture_float_linear');

  const brushed = buildBrushMarks();
  const plane = new THREE.PlaneGeometry(long, wide, 580, 120);
  plane.rotateX(-Math.PI / 2);
  plane.translate(SHEET.x0 + long / 2, 0, 0);

  const uniforms = {
    uDepth: { value: depth }, uBrushed: { value: brushed.map },
    uSheet: { value: new THREE.Vector4(SHEET.x0, -SHEET.half, long, wide) },
    uMarks: { value: new THREE.Vector4(NEAR_HOG, FAR_HOG, TEE, BACK_LINE) },
    uTwelve: { value: new THREE.Color() }, uFour: { value: new THREE.Color() }, uButton: { value: new THREE.Color() },
    uScoop: { value: new THREE.Color('#ffffff') },
  };
  const material = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>' + ICE_UNIFORMS).replace('#include <begin_vertex>', ICE_VERTEX);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>' + ICE_UNIFORMS + ICE_HELPERS)
      .replace('#include <color_fragment>', ICE_COLOUR)
      .replace('#include <roughnessmap_fragment>', ICE_ROUGH)
      .replace('#include <normal_fragment_maps>', ICE_NORMAL)
      .replace('#include <opaque_fragment>', ICE_SHADE);
  };
  const mesh = new THREE.Mesh(plane, material);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  stage.scene.add(mesh);

  return {
    brushed,
    pourSyrup([twelve, four, button]) {
      uniforms.uTwelve.value.set(twelve);
      uniforms.uFour.value.set(four);
      uniforms.uButton.value.set(button);
    },
    /** The tipped scoop is drizzled with the syrup of the side that tipped it. */
    drizzle(colour) { uniforms.uScoop.value.set(colour); },
    /** Copy the playing grid over. rise < 1 lets fresh ice sift in instead of popping up. */
    show(ice, rise = 1) {
      if (rise >= 1) shown.set(ice);
      else for (let i = 0; i < shown.length; i++) shown[i] = ice[i] < shown[i] ? ice[i] : shown[i] + (ice[i] - shown[i]) * rise;
      depth.needsUpdate = true;
    },
  };
}
