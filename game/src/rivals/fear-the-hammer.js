// The scoop side's last stone: before choosing, try the hammer's best answers to it and count what would be left.
import { TEE } from '../rules/sheet-lines.js';
import { countHouse } from '../rules/count-the-house.js';
import { hookHalf, solveThrow } from '../shot/aim-at-a-mark.js';
import { foresee } from '../shot/slim-or-fat-call.js';

const ANSWERS = 0.7;

/** What the hammer would look at first: the button, round either side of it, and our nearest stones. */
function answers(stones, team) {
  const at = { x: TEE - 0.05, y: 0 }, list = [];
  for (const spin of [1, -1]) list.push({ mark: at, weight: 'draw', spin, half: 0 }, { mark: at, weight: 'draw', spin, half: hookHalf(spin) });
  const { scorer, counting } = countHouse(stones);
  if (scorer === team) for (const s of counting.slice(0, 2)) list.push({ mark: { x: s.x, y: s.y }, weight: 'hit', spin: s.y > 0 ? -1 : 1, half: 0 }, { mark: { x: s.x, y: s.y }, weight: 'tap', spin: s.y > 0 ? -1 : 1, half: 0 });
  return list;
}

const pointsFor = (stones, team) => {
  const { scorer, points } = countHouse(stones);
  return scorer === null ? 0 : scorer === team ? points : -points;
};

/** Points the scoop side can expect from this call, one answer at a time so the picture never stutters. */
export function* afterTheHammer(world, stone, call) {
  const left = foresee(world, stone, call, false).world.stones;
  const now = pointsFor(left, stone.team), next = { ...world, stones: left, gone: [], knocks: [] };
  const last = { ...stone, id: stone.id + 1, team: 1 - stone.team };
  let worst = now;
  for (const a of answers(left, stone.team)) {
    const reply = solveThrow(next, last, a.mark, a.weight, a.spin, true, a.half);
    worst = Math.min(worst, pointsFor(foresee(next, last, reply, false).world.stones, stone.team));
    yield null;
  }
  // The hammer misses now and then, so what lies there now still counts for something.
  return worst * ANSWERS + now * (1 - ANSWERS);
}
