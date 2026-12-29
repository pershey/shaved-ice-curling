// Lays a last-stone problem out on a fresh sheet, and says afterwards whether it was solved.
import { FAR_HOG, SHEET, TEE } from '../rules/sheet-lines.js';
import { BARE, CELL, COLS, ROWS, shaveFreshSheet } from '../ice/shaved-ice-sheet.js';
import { tipScoop } from '../ice/scoop-of-ice.js';
import { newStone } from '../stones/granite-and-coat.js';
import { lying } from '../rules/count-the-house.js';

export function setProblem(world, problem, number) {
  shaveFreshSheet(world.ice, world.stall, 40 + number);
  for (const lane of problem.lanes || []) clearLane(world.ice, lane);
  for (const [short, across] of problem.heaps || []) tipScoop(world.ice, TEE - short, across);
  world.stones = problem.stones.map(([side, short, across, coat], i) => newStone(900 + i, side, TEE - short, across, coat));
  for (const s of world.stones) clearUnder(world.ice, s);
}

function clearLane(ice, [from, to]) {
  for (let c = 0; c < COLS; c++) {
    const x = (c + 0.5) * CELL + SHEET.x0, y = from + (to - from) * Math.max(0, Math.min(1, (x - FAR_HOG) / (TEE - FAR_HOG)));
    for (let r = 0; r < ROWS; r++) if (Math.abs((r + 0.5) * CELL - SHEET.half - y) < 0.26 && x < TEE) ice[r * COLS + c] = BARE;
  }
}

function clearUnder(ice, s) {
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (Math.hypot((c + 0.5) * CELL + SHEET.x0 - s.x, (r + 0.5) * CELL - SHEET.half - s.y) < s.r) ice[r * COLS + c] = BARE;
  }
}

export const isSolved = (world, problem) => lying(world.stones, 0) >= problem.need;
