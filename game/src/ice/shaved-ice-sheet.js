// The sheet is a grid of shaved-ice depth, 4 cm to a cell. 1 is a freshly shaved sheet, 0 is bare slick ice.
import { SHEET, NEAR_HOG, BACK_LINE } from '../rules/sheet-lines.js';

export const CELL = 0.04;
export const COLS = Math.round((SHEET.x1 - SHEET.x0) / CELL);
export const ROWS = Math.round((SHEET.half * 2) / CELL);
export const BARE = 0.05;

export function newSheet() {
  return new Float32Array(COLS * ROWS);
}

export const colAt = (x) => Math.floor((x - SHEET.x0) / CELL);
export const rowAt = (y) => Math.floor((y + SHEET.half) / CELL);

export function depthAt(ice, x, y) {
  const c = colAt(x), r = rowAt(y);
  return c < 0 || r < 0 || c >= COLS || r >= ROWS ? 0 : ice[r * COLS + c];
}

export function addDepth(ice, x, y, amount) {
  const c = colAt(x), r = rowAt(y);
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
  const i = r * COLS + c;
  ice[i] = Math.max(BARE, Math.min(4, ice[i] + amount));
}

/** The shaver lays a fresh sheet between ends. The runway up to the near hog line is always kept bare. */
export function shaveFreshSheet(ice, stall, seed = 1) {
  let n = seed * 7919 + 13;
  const noise = () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff; };
  const lumps = Array.from({ length: 26 }, () => [NEAR_HOG + noise() * 19, (noise() - 0.5) * 4.6, 0.25 + noise() * 0.5, (noise() - 0.45) * stall.lumpy]);
  for (let r = 0; r < ROWS; r++) {
    const y = (r + 0.5) * CELL - SHEET.half;
    for (let c = 0; c < COLS; c++) {
      const x = (c + 0.5) * CELL + SHEET.x0;
      let d = stall.depth;
      for (const [lx, ly, size, up] of lumps) {
        const q = ((x - lx) ** 2 + (y - ly) ** 2) / (size * size);
        if (q < 6) d += up * Math.exp(-q);
      }
      if (x < NEAR_HOG) d *= Math.max(0, 1 - (NEAR_HOG - x) * 6);
      if (x > BACK_LINE + 0.35) d *= 0.8;
      ice[r * COLS + c] = Math.max(BARE, d);
    }
  }
}

/** A light top-up some stalls sprinkle after every stone. */
export function sprinkle(ice, amount, cap) {
  if (!amount) return;
  const from = colAt(NEAR_HOG);
  for (let r = 0; r < ROWS; r++) for (let c = from; c < COLS; c++) {
    const i = r * COLS + c;
    if (ice[i] < cap) ice[i] = Math.min(cap, ice[i] + amount);
  }
}
