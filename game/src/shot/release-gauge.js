// Letting go: the weight needle climbs while the button is held, and the stone leaves at whatever it shows.
import { gaugeToSpeed, speedToGauge } from './weight-for-each-shot.js';

const CLIMB = 1.55;
const FORGIVE = 0.45;

export function newGauge(call) {
  return { mark: speedToGauge(call.speed), at: 0, time: 0, held: false };
}

/** Up in a second and a half, then back down, slowest near the top. */
export function climb(gauge, dt) {
  gauge.held = true;
  gauge.time += dt;
  const t = (gauge.time / CLIMB) % 2;
  const up = t < 1 ? t : 2 - t;
  gauge.at = up * (1.35 - 0.35 * up);
  return gauge.at;
}

/** A near miss is pulled halfway back to the mark: the player's hand counts, but one frame never loses an end. */
export function letGo(gauge) {
  let off = gauge.at - gauge.mark;
  if (Math.abs(off) < 0.012) off = 0;
  else if (Math.abs(off) < 0.12) off *= FORGIVE;
  gauge.held = false;
  return gaugeToSpeed(Math.max(0, Math.min(1.02, gauge.mark + off)));
}
