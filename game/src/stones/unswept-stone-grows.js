// The one rule of the rink: a stone wears the ice it runs over, so an unswept stone grows wide and heavy.
import { SHEET } from '../rules/sheet-lines.js';
import { BARE, CELL, COLS, ROWS, addDepth } from '../ice/shaved-ice-sheet.js';
import { setCoat } from './granite-and-coat.js';

const STICKS = 0.0185;
const RIDGE_SHARE = 0.2;
const got = { left: 0, right: 0 };

/** Take every flake under the stone off the sheet; report how much came from each side of its line. */
export function gatherIce(ice, stone, dirX, dirY, stall) {
  const { x, y, r } = stone;
  const c0 = Math.max(0, Math.floor((x - r - SHEET.x0) / CELL)), c1 = Math.min(COLS - 1, Math.floor((x + r - SHEET.x0) / CELL));
  const r0 = Math.max(0, Math.floor((y - r + SHEET.half) / CELL)), r1 = Math.min(ROWS - 1, Math.floor((y + r + SHEET.half) / CELL));
  let left = 0, right = 0;
  const rr = r * r;
  for (let row = r0; row <= r1; row++) {
    const dy = (row + 0.5) * CELL - SHEET.half - y;
    for (let col = c0; col <= c1; col++) {
      const dx = (col + 0.5) * CELL + SHEET.x0 - x;
      if (dx * dx + dy * dy > rr) continue;
      const i = row * COLS + col;
      const take = ice[i] - BARE;
      if (take <= 0) continue;
      ice[i] = BARE;
      if (dirX * dy - dirY * dx > 0) right += take; else left += take;
    }
  }
  const area = CELL * CELL;
  got.left = left * area;
  got.right = right * area;
  const eaten = got.left + got.right;
  if (eaten > 0) {
    setCoat(stone, stone.coat + eaten * STICKS * stall.sticky * (1 / 0.2));
    pushRidge(ice, stone, dirX, dirY, 1, right * RIDGE_SHARE);
    pushRidge(ice, stone, dirX, dirY, -1, left * RIDGE_SHARE);
  }
  return got;
}

/** What does not stick is shouldered aside and stands as a little ridge along the track. */
function pushRidge(ice, stone, dirX, dirY, side, amount) {
  const out = stone.r + CELL * 0.8;
  for (let k = -1; k <= 1; k++) {
    addDepth(ice, stone.x - dirY * out * side + dirX * k * CELL, stone.y + dirX * out * side + dirY * k * CELL, amount / 6);
  }
}
