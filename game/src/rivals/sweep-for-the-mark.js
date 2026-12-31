// Rival sweepers look ahead twice a second and brush whichever way brings the stone nearest the called mark.
import { lookAhead } from '../shot/where-it-will-stop.js';
import { NEAR_HOG } from '../rules/sheet-lines.js';

const AGAIN = 0.45;

export function newRivalSweepers(call) {
  return { call, wait: 0, offset: call.slim ? call.half || 0 : null };
}

export function rivalBrush(crew, world, stone, dt) {
  if (stone.x < NEAR_HOG - 0.8 || stone.x > crew.call.mark.x + 1) return stone.x < NEAR_HOG ? null : crew.offset;
  crew.wait -= dt;
  if (crew.wait > 0 || crew.call.weight !== 'draw') return crew.offset;
  crew.wait = AGAIN;
  const miss = (p) => (p.out ? 9 : Math.hypot(p.x - crew.call.mark.x, (p.y - crew.call.mark.y) * 1.4));
  let best = [Infinity, null];
  for (const off of [0, -0.24, 0.24]) {
    const seen = lookAhead(world, stone, off);
    if (!seen) return crew.offset;
    if (miss(seen.swept) < best[0]) best = [miss(seen.swept), off];
    if (off === 0 && miss(seen.left) < best[0]) best = [miss(seen.left), null];
  }
  crew.offset = best[1];
  return crew.offset;
}
