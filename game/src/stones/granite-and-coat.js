// A stone is granite plus whatever shaved ice has stuck to it. The coat sets both its width and its weight.
export const BARE_RADIUS = 0.2;
const WIDTH_PER_COAT = 3;
export const GRANITE_KG = 19;

export function radiusWithCoat(coat) {
  return BARE_RADIUS * Math.sqrt(1 + WIDTH_PER_COAT * coat);
}

/** The coat a stone of this radius must be wearing. */
export function coatForRadius(r) {
  return ((r / BARE_RADIUS) ** 2 - 1) / WIDTH_PER_COAT;
}

/** Weight in stones: 1 is bare granite. */
export function massWithCoat(coat) {
  return 1 + coat;
}

export function widthInCm(stone) {
  return Math.round(stone.r * 200);
}

export function weightInKg(stone) {
  return Math.round(GRANITE_KG * massWithCoat(stone.coat));
}

export function newStone(id, team, x = 0, y = 0, coat = 0) {
  return {
    id, team, x, y, vx: 0, vy: 0, spin: 0, angle: 0,
    coat, r: radiusWithCoat(coat), pull: 0, depth: 0,
    moving: false, crossedHog: x > 12.8, thrown: false,
  };
}

export function setCoat(stone, coat) {
  stone.coat = Math.max(0, coat);
  stone.r = radiusWithCoat(stone.coat);
}
