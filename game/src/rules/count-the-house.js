// Counting an end. Stones are measured from their nearest edge, so a fat stone reaches further than a slim one.
import { RINGS, toButton } from './sheet-lines.js';

/** Gap in metres from the button's middle to the stone's near edge; 0 when it covers the button. */
export function gapToButton(stone) {
  return Math.max(0, toButton(stone.x, stone.y) - stone.r);
}

export const inHouse = (stone) => gapToButton(stone) <= RINGS.twelve;

/** Closer first; when two both cover the button, the one whose middle is nearer. */
const closer = (a, b) => gapToButton(a) - gapToButton(b) || toButton(a.x, a.y) - toButton(b.x, b.y);

export function countHouse(stones) {
  const house = stones.filter((s) => !s.moving && inHouse(s)).sort(closer);
  if (!house.length) return { scorer: null, points: 0, counting: [], firstOut: null };
  const scorer = house[0].team;
  let n = 0;
  while (n < house.length && house[n].team === scorer) n++;
  return { scorer, points: n, counting: house.slice(0, n), firstOut: house[n] || null };
}

/** Points from one side's view: +2 lying two, -1 when the other side lies one. */
export function lying(stones, team) {
  const c = countHouse(stones);
  return c.scorer === null ? 0 : c.scorer === team ? c.points : -c.points;
}
