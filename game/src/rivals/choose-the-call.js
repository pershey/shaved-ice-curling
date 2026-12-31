// A rival tries every listed shot on a copy of the real sheet, a few a frame, and keeps the one that reads best.
import { solveThrow } from '../shot/aim-at-a-mark.js';
import { foresee } from '../shot/slim-or-fat-call.js';
import { guardWasTaken, guardsUnderRule } from '../rules/free-guard-rule.js';
import { countHouse } from '../rules/count-the-house.js';
import { listShots } from './list-the-shots.js';
import { readHouse } from './read-the-house.js';

const KEEP_HAMMER = 12;

export function startThinking(world, stone, skip, { throwNo, stonesLeft, holdsHammer, lead = 0, endsLeft = 0 }) {
  return {
    world, stone, skip, throwNo, stonesLeft, holdsHammer, lead, endsLeft, at: 0, best: [], tried: 0,
    shots: listShots(world, stone.team, stonesLeft),
    safe: guardsUnderRule(world.stones, stone.team, throwNo),
  };
}

/** Spend up to this many milliseconds; returns the chosen call once every shot has been tried. */
export function thinkOn(mind, budgetMs) {
  const until = performance.now() + budgetMs;
  while (mind.at < mind.shots.length) {
    const shot = mind.shots[mind.at++];
    const call = solveThrow(mind.world, mind.stone, shot.mark, shot.weight, shot.spin, shot.slim, shot.half);
    call.what = shot.what;
    mind.best.push({ call, value: worth(mind, call) + taste(mind, call) });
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
  const value = readHouse(seen.world.stones, mind.stone.team, mind.stonesLeft - 1, mind.holdsHammer);
  // With the last stone and ends to come, a blank keeps the hammer: better than one point, worse than two.
  const blank = mind.stonesLeft === 1 && mind.holdsHammer && mind.endsLeft > 0 && mind.lead >= 0 && countHouse(seen.world.stones).scorer === null;
  return blank ? KEEP_HAMMER : value;
}

/** What this skip likes. Early in an end nobody is in a hurry to clear the sheet, unless the lead is worth sitting on. */
function taste({ skip, stonesLeft, holdsHammer, lead, endsLeft }, call) {
  const hits = call.weight === 'draw' ? 0 : call.weight === 'tap' ? 0.7 : 1;
  const late = endsLeft <= 2 ? Math.max(-1.2, Math.min(1.2, lead * 0.4)) : 0;
  // A wall is a plan: worth most to the scoop side, early, and to whoever is chasing.
  const wall = call.what === 'guard' && stonesLeft > 6 ? (holdsHammer ? 0 : 1.6) + (lead < 0 ? 0.8 : 0) : 0;
  return wall + (call.slim ? skip.slim : skip.fat) + hits * (skip.hit + late - Math.min(2.6, stonesLeft * 0.26));
}

const NERVES = 2.6;

/** No hand is perfect: spread the call by the skip's own error, and by a good deal more with the last stone of an end. */
export function throwByHand(call, skip, random, stonesLeft = 9) {
  const shake = stonesLeft <= 1 ? NERVES : 1;
  const spread = () => (random() + random() + random() - 1.5) * 1.15 * shake;
  return { ...call, speed: call.speed * (1 + spread() * skip.hand), angle: call.angle + spread() * skip.aim * 1.8 };
}
