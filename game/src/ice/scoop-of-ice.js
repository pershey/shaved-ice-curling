// One heaped scoop of shaved ice, tipped onto the sheet by the side that does not hold the hammer.
import { CELL, COLS, ROWS, colAt, rowAt } from './shaved-ice-sheet.js';
import { FAR_HOG, TEE, SHEET } from '../rules/sheet-lines.js';

export const SCOOP_RADIUS = 0.6;
const HEAP = 3;

/** The scoop may land anywhere between the far hog line and the button. */
export function scoopSpot(x, y) {
  const edge = SHEET.half - 0.55;
  return { x: Math.max(FAR_HOG + 0.6, Math.min(TEE, x)), y: Math.max(-edge, Math.min(edge, y)) };
}

export function tipScoop(ice, x, y, amount = 1) {
  const reach = SCOOP_RADIUS * 1.25;
  for (let r = Math.max(0, rowAt(y - reach)); r <= Math.min(ROWS - 1, rowAt(y + reach)); r++) {
    for (let c = Math.max(0, colAt(x - reach)); c <= Math.min(COLS - 1, colAt(x + reach)); c++) {
      const dx = (c + 0.5) * CELL + SHEET.x0 - x, dy = (r + 0.5) * CELL - SHEET.half - y;
      const q = Math.hypot(dx, dy) / reach;
      if (q >= 1) continue;
      const i = r * COLS + c;
      ice[i] = Math.min(4, ice[i] + amount * HEAP * (1 - q * q) ** 1.4);
    }
  }
}
