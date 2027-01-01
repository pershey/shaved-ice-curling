// The weights a skip can call, and the gauge that turns a weight into release speed.
export const SLOWEST = 2.4, FASTEST = 7.2;

export const WEIGHTS = [
  { key: 'draw', name: 'DRAW', past: 0, say: 'stops on the mark' },
  { key: 'tap', name: 'TAP', past: 1.3, say: 'arrives with a nudge left' },
  { key: 'hit', name: 'TAKE-OUT', past: 4.2, say: 'clears a stone and may stay' },
  { key: 'peel', name: 'PEEL', past: 8, say: 'clears a slim stone, itself too' },
];

export const gaugeToSpeed = (g) => SLOWEST + (FASTEST - SLOWEST) * g;
export const speedToGauge = (v) => (v - SLOWEST) / (FASTEST - SLOWEST);

/** The gauge's own words for a speed, whatever was called. */
export function nameForSpeed(speed, called) {
  const off = speed - called;
  if (Math.abs(off) < 0.03) return 'dead on';
  if (Math.abs(off) < 0.09) return off > 0 ? 'a touch heavy' : 'a touch light';
  return off > 0 ? 'heavy' : 'light';
}

/** The dial under the cards, one band a shot. Draw weight gets the most room, because that is where centimetres are won. */
export const ZONES = [
  { name: 'GUARD', to: -0.15, wide: 19 }, { name: 'DRAW', to: 0.13, wide: 22 }, { name: 'TAP', to: 0.52, wide: 14 },
  { name: 'TAKE-OUT', to: 1.25, wide: 26 }, { name: 'PEEL', to: null, wide: 19 },
];

/** What a draw to the button would take on this ice, worked back from whatever was called. */
export function drawSpeed(call) {
  const { past } = WEIGHTS.find((w) => w.key === call.weight);
  return call.speed - past * (call.slim ? 0.2 : 0.24) + (19.4 - call.mark.x) * (call.slim ? 0.095 : 0.13);
}

/** Where a speed sits on the dial, 0 to 1. */
export function onTheDial(speed, draw) {
  let from = SLOWEST, at = 0;
  for (const z of ZONES) {
    const to = z.to === null ? FASTEST : draw + z.to;
    if (speed <= to || z.to === null) return Math.min(1, Math.max(0, (at + z.wide * Math.max(0, speed - from) / (to - from)) / 100));
    from = to; at += z.wide;
  }
  return 1;
}
