// Ice left on one side of a stone drags that side back, so the stone turns toward the ice you did not sweep.
const SIDE_DRAG = 0.17;

/** Sideways acceleration, positive toward the stone's right, from uneven ice under its two halves. */
export function sidePull(stone, leftPerMetre, rightPerMetre, share) {
  const uneven = (rightPerMetre - leftPerMetre) / (2 * stone.r);
  stone.pull += (Math.max(-0.6, Math.min(0.6, uneven)) - stone.pull) * share;
  return stone.pull * SIDE_DRAG;
}
