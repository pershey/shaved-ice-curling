// One tick of a sliding stone: friction, the ice it gathers, the late break of the curl, the pull of uneven ice.
import { gatherIce } from './unswept-stone-grows.js';
import { massWithCoat } from './granite-and-coat.js';
import { sidePull } from '../ice/sweep-bends-the-line.js';

const ICE_FRICTION = 0.33;
const PLOUGH = 0.075;
const PACKED = 2.2, WALL = 3.2;
const CURL = 0.082;
export const REST_SPEED = 0.035;

export function slide(world, stone, dt) {
  const { ice, stall } = world;
  let v = Math.hypot(stone.vx, stone.vy);
  if (v < REST_SPEED) return settle(stone);
  const dx = stone.vx / v, dy = stone.vy / v;
  const step = v * dt;
  stone.x += stone.vx * dt;
  stone.y += stone.vy * dt;

  const before = massWithCoat(stone.coat);
  const got = gatherIce(ice, stone, dx, dy, stall);
  const after = massWithCoat(stone.coat);
  const perMetre = (got.left + got.right) / step / (2 * stone.r);
  stone.depth += (Math.min(2.5, perMetre) - stone.depth) * 0.25;

  // Ice picked up was standing still, so the stone shares its speed with it.
  v *= before / after;
  v -= (ICE_FRICTION * stall.slow + PLOUGH * stone.depth * (stone.r / 0.2) / after) * dt;
  // A heap is a wall: it eats speed for as long as the stone is ploughing through. A draw dies in it, a hit limps out.
  if (perMetre > PACKED) v -= WALL * Math.min(1, perMetre - PACKED) * dt;
  if (v < REST_SPEED) return settle(stone);

  const grip = 0.4 + 0.6 * Math.min(1, stone.depth);
  const late = 0.4 + 1.5 / (1 + (v / 0.9) ** 2);
  const across = stone.spin * CURL * stall.curl * grip * late + sidePull(stone, got.left / step, got.right / step, 0.3);
  const nx = dx - dy * across * dt / v, ny = dy + dx * across * dt / v;
  const n = Math.hypot(nx, ny);
  stone.vx = (nx / n) * v;
  stone.vy = (ny / n) * v;
  stone.angle += stone.spin * (0.5 + 0.25 * v) * dt;
}

function settle(stone) {
  stone.vx = stone.vy = 0;
  stone.pull = 0;
  stone.moving = false;
}
