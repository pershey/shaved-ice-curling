// Prices the three ways to send the same stone to the same mark, swept, hooked or left alone, before the skip lets go.
import { copyStone, copyWorld, dropCopy, runToRest } from '../stones/run-to-rest.js';
import { widthInCm, weightInKg } from '../stones/granite-and-coat.js';
import { lying } from '../rules/count-the-house.js';
import { brushFor, hookHalf, release, solveThrow } from './aim-at-a-mark.js';

/** Play a call out on a copy of the real sheet, stones and all. */
export function foresee(world, stone, call, withLine = true) {
  const w = copyWorld(world);
  const run = release(copyStone(stone), call.speed, call.angle, call.spin);
  w.stones.push(run);
  const line = withLine ? [] : null;
  runToRest(w, run, brushFor(call), line);
  dropCopy(w);
  const gone = w.gone.find((g) => g.stone === run);
  return { line, rest: run, world: w, lost: gone ? gone.why : null, knocked: w.knocks.length, taken: w.gone.filter((g) => g.stone !== run).length };
}

/** All three calls side by side: width, weight, release speed, stones taken and what the house would count. */
export function priceEveryCall(world, stone, mark, weightKey, spin) {
  const price = (slim, half = 0) => {
    const call = solveThrow(world, stone, mark, weightKey, spin, slim, half);
    const seen = foresee(world, stone, call);
    return {
      call, ...seen,
      cm: widthInCm(seen.rest), kg: weightInKg(seen.rest),
      lies: lying(seen.world.stones, stone.team),
    };
  };
  return { slim: price(true), hook: price(true, hookHalf(spin)), fat: price(false) };
}
