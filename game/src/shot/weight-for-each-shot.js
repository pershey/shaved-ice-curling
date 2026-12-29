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
