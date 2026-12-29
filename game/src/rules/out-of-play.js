// Stones that fall short of the far hog line, run past the back line or touch a side board come off the sheet.
import { SHEET, FAR_HOG, BACK_LINE } from './sheet-lines.js';

export function whyOut(stone) {
  if (stone.x - stone.r > BACK_LINE) return 'through the back';
  if (Math.abs(stone.y) + stone.r > SHEET.half) return 'off the side';
  if (stone.x > FAR_HOG + stone.r * 0.2) stone.crossedHog = true;
  if (!stone.moving && !stone.crossedHog) return 'short of the hog line';
  return null;
}

export function takeOffDeadStones(world) {
  for (let i = world.stones.length - 1; i >= 0; i--) {
    const s = world.stones[i], why = whyOut(s);
    if (!why) continue;
    s.moving = false;
    s.vx = s.vy = 0;
    world.gone.push({ stone: s, why });
    world.stones.splice(i, 1);
  }
}
