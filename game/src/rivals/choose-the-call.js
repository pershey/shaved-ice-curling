// A rival tries every listed shot on a copy of the real sheet, a few a frame, and keeps the one that reads best.
import { solveThrow } from '../shot/aim-at-a-mark.js';
import { foresee } from '../shot/slim-or-fat-call.js';
import { guardWasTaken, guardsUnderRule } from '../rules/free-guard-rule.js';
import { listShots } from './list-the-shots.js';
import { readHouse } from './read-the-house.js';

export function startThinking(world, stone, skip, { throwNo, stonesLeft, holdsHammer }) {
  return {
    world, stone, skip, throwNo, stonesLeft, holdsHammer, at: 0, best: [], tried: 0,
    shots: listShots(world, stone.team, stonesLeft),
    safe: guardsUnderRule(world.stones, stone.team, throwNo),
  };
}

/** Spend up to this many milliseconds; returns the chosen call once every shot has been tried. */
export function thinkOn(mind, budgetMs) {
  const until = performance.now() + budgetMs;
  while (mind.at < mind.shots.length) {
    const shot = mind.shots[mind.at++];
    const call = solveThrow(mind.world, mind.stone, shot.mark, shot.weight, shot.spin, shot.slim);
    call.what = shot.what;
    mind.best.push({ call, value: worth(mind, call) + taste(mind.skip, call, mind.stonesLeft) });
    mind.tried++;
    if (performance.now() > until) return null;
  }
  // The five best are played again a shade heavy and a shade light: a shot that only works perfectly is no plan.
  const last = mind.best.sort((a, b) => b.value - a.value).slice(0, 5);
  for (const pick of last) {
    for (const slip of [-1, 1]) {
      const shaky = { ...pick.call, speed: pick.call.speed * (1 + slip * mind.skip.hand), angle: pick.call.angle + slip * mind.skip.aim * 1.2 };
      pick.value += worth(mind, shaky) * 0.6;
    }
  }
  return last.sort((a, b) => b.value - a.value)[0].call;
}

function worth(mind, call) {
  const seen = foresee(mind.world, mind.stone, call, false);
  if (guardWasTaken(mind.safe, seen.world.gone)) return -30;
  return readHouse(seen.world.stones, mind.stone.team, mind.stonesLeft - 1, mind.holdsHammer);
}

/** What this skip likes. Early in an end nobody is in a hurry to clear the sheet. */
function taste(skip, call, stonesLeft) {
  const hits = call.weight === 'draw' ? 0 : call.weight === 'tap' ? 0.7 : 1;
  return (call.slim ? skip.slim : skip.fat) + hits * (skip.hit - Math.min(2.6, stonesLeft * 0.26));
}

const NERVES = 2.6;

/** No hand is perfect: spread the call by the skip's own error, and by a good deal more with the last stone of an end. */
export function throwByHand(call, skip, random, stonesLeft = 9) {
  const shake = stonesLeft <= 1 ? NERVES : 1;
  const spread = () => (random() + random() + random() - 1.5) * 1.15 * shake;
  return { ...call, speed: call.speed * (1 + spread() * skip.hand), angle: call.angle + spread() * skip.aim * 1.8 };
}
