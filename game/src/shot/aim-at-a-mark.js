// Works a call backwards: which speed and angle put this stone on that mark, swept or left alone?
import { HACK, NEAR_HOG, TEE } from '../rules/sheet-lines.js';
import { copyStone, copyWorld, dropCopy, tick, TICK } from '../stones/run-to-rest.js';
import { BRUSH_REACH } from '../ice/sweep-cuts-a-lane.js';
import { WEIGHTS, SLOWEST, FASTEST } from './weight-for-each-shot.js';

/** Three calls every skip has: keep it slim the whole way, sweep one half so it hooks, or leave it to fatten. */
export const sweepAll = (s) => (s.x > NEAR_HOG - 0.8 ? 0 : null);
export const leaveIt = () => null;
const sweepHalf = (half) => (s) => (s.x > NEAR_HOG - 0.8 ? half : null);
/** The half of the path to clear so that uneven ice and the handle pull the same way. */
export const hookHalf = (spin) => -Math.sign(spin) * BRUSH_REACH;
export const brushFor = (call) => (!call.slim ? leaveIt : call.half ? sweepHalf(call.half) : sweepAll);

export function release(stone, speed, angle, spin) {
  stone.x = HACK; stone.y = 0;
  stone.vx = Math.cos(angle) * speed; stone.vy = Math.sin(angle) * speed;
  stone.spin = spin; stone.moving = true; stone.thrown = true;
  return stone;
}

/** Run one stone alone on a copy of the ice: where does it rest, and how wide of the mark did it pass? */
function tryAlone(world, stone, speed, angle, spin, brush, markX) {
  const s = release(copyStone(stone), speed, angle, spin);
  const w = copyWorld(world, s);
  const run = w.stones[0];
  let passY = 0;
  for (let n = 0; n < 1500 && run.moving; n++) {
    const px = run.x, py = run.y;
    if (w.stones.length === 0) break;
    const off = brush(run);
    tickAlone(w, run, off);
    if (px < markX && run.x >= markX) passY = py + (run.y - py) * (markX - px) / (run.x - px || 1);
    if (run.x > markX + 3) break;
  }
  dropCopy(w);
  return { x: run.x, y: run.y, passY: run.x >= markX ? passY : run.y };
}
function tickAlone(w, run, off) { tick(w, run, off === null ? null : () => off); }

export function solveThrow(world, stone, mark, weightKey, spin, slim, half = 0) {
  const brush = brushFor({ slim, half });
  const past = WEIGHTS.find((w) => w.key === weightKey).past;
  const stopAt = mark.x;
  let speed = half ? 3.9 : slim ? 3.0 : 3.7, angle = Math.atan2(mark.y, mark.x - HACK), lo = SLOWEST, hi = FASTEST;
  let got = null;
  for (let k = 0; k < 9; k++) {
    got = tryAlone(world, stone, speed, angle, spin, brush, mark.x);
    const missX = stopAt - got.x, missY = mark.y - got.y;
    if (Math.abs(missX) < 0.03 && Math.abs(missY) < 0.02) break;
    if (missX > 0) lo = Math.max(lo, speed); else hi = Math.min(hi, speed);
    let next = speed + missX * (slim ? 0.095 : 0.13);
    if (next <= lo || next >= hi) next = (lo + hi) / 2;
    speed = next;
    angle += missY / (mark.x - HACK) * 0.95;
  }
  if (past > 0) {
    speed = Math.min(FASTEST, speed + past * (slim ? 0.2 : 0.24));
    for (let k = 0; k < 4; k++) {
      got = tryAlone(world, stone, speed, angle, spin, brush, mark.x);
      const missY = mark.y - got.passY;
      if (Math.abs(missY) < 0.01) break;
      angle += missY / (mark.x - HACK);
    }
  }
  return { speed, angle, spin, slim, half, weight: weightKey, mark: { ...mark } };
}

export { TICK, TEE };
