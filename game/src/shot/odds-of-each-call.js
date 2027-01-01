// How often does a call come off? Throws it ten times with ten honest slips of the hand and counts the house each time.
import { lying } from '../rules/count-the-house.js';
import { guardWasTaken } from '../rules/free-guard-rule.js';
import { foresee } from './slim-or-fat-call.js';

/** What a practised hand does to the release, in metres a second either side of the weight. */
const SLIPS = [-0.01, 0.01, -0.03, 0.03, -0.05, 0.05, -0.075, 0.075, -0.11, 0.11];
export const TRIES = SLIPS.length;

/** Only a call that counts is worth the odds. Plays one more slip of one of those, and returns false once they have all had their ten. */
export function tryOnce(world, stone, prices, protectedIds) {
  const due = Object.values(prices).filter((p) => p.lies > 0 && !p.undone).map((p) => (p.odds ||= { tried: 0, good: 0, misses: {} }, p)).sort((a, b) => a.odds.tried - b.odds.tried)[0];
  if (!due || due.odds.tried >= TRIES) return false;
  const { odds, call } = due;
  const seen = foresee(world, stone, { ...call, speed: call.speed + SLIPS[odds.tried] }, false).world;
  const lies = lying(seen.stones, stone.team);
  odds.tried++;
  if (lies >= due.lies && !guardWasTaken(protectedIds, seen.gone)) odds.good++;
  else odds.misses[lies] = (odds.misses[lies] || 0) + 1;
  return true;
}

/** The likeliest thing a miss leaves behind, as points for the side that threw. */
export function usualMiss(odds) {
  const [lies] = Object.entries(odds.misses).sort((a, b) => b[1] - a[1])[0] || [null];
  return lies === null ? null : Number(lies);
}
