// Prices the two ways to send the same stone to the same mark, so the skip can compare them before letting go.
import { copyStone, copyWorld, dropCopy, runToRest } from '../stones/run-to-rest.js';
import { widthInCm, weightInKg } from '../stones/granite-and-coat.js';
import { lying } from '../rules/count-the-house.js';
import { leaveIt, release, solveThrow, sweepAll } from './aim-at-a-mark.js';

/** Play a call out on a copy of the real sheet, stones and all. */
export function foresee(world, stone, call, withLine = true) {
  const w = copyWorld(world);
  const run = release(copyStone(stone), call.speed, call.angle, call.spin);
  w.stones.push(run);
  const line = withLine ? [] : null;
  runToRest(w, run, call.slim ? sweepAll : leaveIt, line);
  dropCopy(w);
  const gone = w.gone.find((g) => g.stone === run);
  return { line, rest: run, world: w, lost: gone ? gone.why : null, knocked: w.knocks.length, taken: w.gone.filter((g) => g.stone !== run).length };
}

/** Both calls side by side: width, weight, release speed, stones taken and what the house would count. */
export function priceBothCalls(world, stone, mark, weightKey, spin) {
  const price = (slim) => {
    const call = solveThrow(world, stone, mark, weightKey, spin, slim);
    const seen = foresee(world, stone, call);
    return {
      call, ...seen,
      cm: widthInCm(seen.rest), kg: weightInKg(seen.rest),
      lies: lying(seen.world.stones, stone.team),
    };
  };
  return { slim: price(true), fat: price(false) };
}
