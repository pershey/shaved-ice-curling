// Moves the whole sheet one tick, or runs a copy of it until every stone stands still.
import { slide } from './slide-and-curl.js';
import { knockStones } from './take-out-cracks-coats.js';
import { takeOffDeadStones } from '../rules/out-of-play.js';
import { sweepAhead } from '../ice/sweep-cuts-a-lane.js';

export const TICK = 1 / 60;

export function newWorld(ice, stall) {
  return { ice, stall, stones: [], knocks: [], gone: [] };
}

const spare = [];
export function copyWorld(world, onlyStone = null) {
  const ice = spare.pop() || new Float32Array(world.ice.length);
  ice.set(world.ice);
  const stones = onlyStone ? [copyStone(onlyStone)] : world.stones.map(copyStone);
  return { ice, stall: world.stall, stones, knocks: [], gone: [] };
}
export function dropCopy(world) { spare.push(world.ice); }
export function copyStone(s) { return { ...s }; }

/** brush is null, or a function (stone) => offset in metres, or null for hands off. */
export function tick(world, thrown, brush) {
  const swept = brush && thrown && thrown.moving ? brush(thrown) : null;
  const cleared = swept === null || swept === undefined ? 0 : sweepAhead(world.ice, thrown, swept, TICK);
  for (const s of world.stones) if (s.moving) slide(world, s, TICK);
  knockStones(world);
  takeOffDeadStones(world);
  return cleared;
}

export function allAtRest(world) {
  return world.stones.every((s) => !s.moving);
}

/** Play a throw out on a copy. Returns the finished world and, if asked, the line the stone ran. */
export function runToRest(world, thrown, brush, line = null) {
  for (let n = 0; n < 2400; n++) {
    tick(world, thrown, brush);
    if (line && n % 3 === 0) line.push(thrown.x, thrown.y, thrown.r);
    if (allAtRest(world)) break;
  }
  if (line) line.push(thrown.x, thrown.y, thrown.r);
  return world;
}
