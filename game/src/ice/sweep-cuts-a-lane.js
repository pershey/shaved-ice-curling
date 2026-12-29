// The brush: clears a lane just ahead of a running stone. Its offset picks the upper half, the lower half or both.
import { BARE, CELL, COLS, ROWS, addDepth, colAt, rowAt } from './shaved-ice-sheet.js';

export const BRUSH_HALF = 0.25;
export const BRUSH_REACH = 0.24;
const NEAR = 0.06, FAR = 0.62, BITE = 19;
const PACKED = 1.7, SKIM = 1.2;

/** One tick of scrubbing. offset is metres to the stone's right; returns how much ice was cleared. */
export function sweepAhead(ice, stone, offset, dt, power = 1) {
  const v = Math.hypot(stone.vx, stone.vy);
  if (v < 0.03) return 0;
  const dx = stone.vx / v, dy = stone.vy / v;
  const mid = stone.r + (NEAR + FAR) / 2;
  const cx = stone.x + dx * mid, cy = stone.y + dy * mid;
  const long = (FAR - NEAR) / 2, px = cx - dy * offset, py = cy + dx * offset;
  const reachX = Math.abs(dx) * long + Math.abs(dy) * BRUSH_HALF + CELL, reachY = Math.abs(dy) * long + Math.abs(dx) * BRUSH_HALF + CELL;
  const c0 = Math.max(0, colAt(px - reachX)), c1 = Math.min(COLS - 1, colAt(px + reachX));
  const r0 = Math.max(0, rowAt(py - reachY)), r1 = Math.min(ROWS - 1, rowAt(py + reachY));
  const keep = Math.exp(-BITE * power * dt), skim = Math.exp(-SKIM * power * dt);
  let cleared = 0;
  for (let row = r0; row <= r1; row++) {
    const y = (row + 0.5) * CELL - 2.4 - stone.y;
    for (let col = c0; col <= c1; col++) {
      const x = (col + 0.5) * CELL - 0.8 - stone.x;
      const along = x * dx + y * dy, across = dx * y - dy * x - offset;
      if (along < stone.r + NEAR || along > stone.r + FAR || Math.abs(across) > BRUSH_HALF) continue;
      const i = row * COLS + col, was = ice[i];
      if (was <= BARE) continue;
      // A heap is packed: the brush only skims it, so nobody scrubs a scoop away in one pass.
      ice[i] = was > PACKED ? PACKED + (was - PACKED) * skim : BARE + (was - BARE) * keep;
      cleared += was - ice[i];
    }
  }
  const berm = cleared * 0.05;
  for (const side of [-1, 1]) {
    const o = offset + side * (BRUSH_HALF + 0.03);
    for (let k = -2; k <= 2; k++) addDepth(ice, cx - dy * o + dx * k * CELL, cy + dx * o + dy * k * CELL, berm / 10);
  }
  return cleared;
}
