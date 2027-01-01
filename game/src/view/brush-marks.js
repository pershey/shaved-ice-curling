// The criss-cross two brushes scrub into a lane. Only for the eye: the stones read the ice depth, not this.
import * as THREE from 'three';
import { SHEET } from '../rules/sheet-lines.js';
import { BRUSH_HALF } from '../ice/sweep-cuts-a-lane.js';

const FINE = 0.02, STROKE = 0.3;
const COLS = Math.round((SHEET.x1 - SHEET.x0) / FINE), ROWS = Math.round((SHEET.half * 2) / FINE);

export function buildBrushMarks() {
  const marks = new Uint8Array(COLS * ROWS);
  const map = new THREE.DataTexture(marks, COLS, ROWS, THREE.RedFormat, THREE.UnsignedByteType);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.unpackAlignment = 1;
  let gone = 0, last = null;

  function dab(x, y, strong) {
    const c = Math.floor((x - SHEET.x0) / FINE), r = Math.floor((y + SHEET.half) / FINE);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      if (c + i < 0 || r + j < 0 || c + i >= COLS || r + j >= ROWS) continue;
      const k = (r + j) * COLS + c + i, ink = i || j ? strong * 0.45 : strong;
      if (marks[k] < ink) marks[k] = ink;
    }
  }
  const swing = (t) => 1 - 4 * Math.abs((((t / STROKE) % 1) + 1) % 1 - 0.5);

  return {
    map,
    /** One tick of brushing ahead of a running stone; offset is which half of its path is being cleared. */
    scrub(stone, offset, dt) {
      const v = Math.hypot(stone.vx, stone.vy);
      if (v < 0.05) return;
      const dx = stone.vx / v, dy = stone.vy / v, from = last === stone ? gone : gone = 0, steps = Math.max(1, Math.ceil((v * dt) / 0.004));
      last = stone;
      gone = from + v * dt;
      for (let n = 0; n < steps; n++) {
        const along = stone.r + 0.3 + (v * dt * n) / steps;
        for (const half of [0, 0.5]) {
          const across = offset + swing(from + (v * dt * n) / steps + half * STROKE) * BRUSH_HALF * 0.9;
          dab(stone.x + dx * along - dy * across, stone.y + dy * along + dx * across, 255);
        }
      }
      map.needsUpdate = true;
    },
    /** Between stones the older marks wear off. */
    wear() { for (let i = 0; i < marks.length; i++) if (marks[i]) marks[i] = Math.floor(marks[i] * 0.55); map.needsUpdate = true; },
    wipe() { marks.fill(0); last = null; map.needsUpdate = true; },
  };
}
