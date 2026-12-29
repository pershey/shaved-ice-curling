// How good does the sheet look for one side, with this many stones still to come?
import { RINGS, TEE } from '../rules/sheet-lines.js';
import { countHouse, gapToButton, inHouse } from '../rules/count-the-house.js';
import { isGuard } from '../rules/free-guard-rule.js';

export function readHouse(stones, team, stonesLeft, holdsHammer) {
  const count = countHouse(stones);
  const now = count.scorer === null ? 0 : count.scorer === team ? count.points : -count.points;
  if (stonesLeft === 0) return now * 10 + nearness(stones, team) * 0.1;

  const settled = 1 / (1 + stonesLeft * 0.35);
  let value = now * (2 + 6 * settled) + nearness(stones, team) * 1.4;
  value += cover(stones, count) * (count.scorer === team ? 1 : -1) * 1.6;
  // The hammer side wants the middle open; the scoop side wants it crowded.
  const clutter = stones.filter((s) => isGuard(s) && Math.abs(s.y) < 0.8).reduce((a, s) => a + s.r * 2, 0);
  return value + clutter * (holdsHammer ? -0.6 : 5.5) * Math.min(1, stonesLeft / 8);
}

/** Close is good, and a fat stone is worth more: it takes two knocks to shift. */
function nearness(stones, team) {
  let sum = 0;
  for (const s of stones) if (inHouse(s)) sum += (s.team === team ? 1 : -1) * (1.2 - gapToButton(s) / RINGS.twelve) * (0.8 + s.coat * 0.9);
  return sum;
}

/** How much of the way to the best counting stone is walled off by anything in front of it. */
function cover(stones, count) {
  const best = count.counting[0];
  if (!best) return 0;
  let wall = 0;
  for (const s of stones) {
    if (s === best || s.x > best.x - best.r || s.x < TEE - 5) continue;
    const lap = s.r + best.r - Math.abs(s.y - best.y * (s.x / best.x));
    if (lap > 0) wall += Math.min(1, lap / (best.r * 2));
  }
  return Math.min(1.3, wall);
}
