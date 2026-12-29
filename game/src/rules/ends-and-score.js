// The match card: ends, both score lines, who holds the hammer and who has won.
import { STONES_A_SIDE } from './sheet-lines.js';
import { hammerAfter } from './hammer-or-scoop.js';

export function newMatch({ ends = 6, hammer = 1, stonesASide = STONES_A_SIDE } = {}) {
  return { ends, end: 1, stoneNo: 0, stonesAnEnd: stonesASide * 2, hammer, card: [[], []], over: false, winner: null };
}

export const total = (match, team) => match.card[team].reduce((a, b) => a + b, 0);

export const isExtraEnd = (match) => match.end > match.ends;

/** Hang the end's number on the board and move on. Level after the last end means an extra end. */
export function closeEnd(match, count) {
  const { scorer, points } = count;
  for (const t of [0, 1]) match.card[t].push(scorer === t ? points : 0);
  match.hammer = hammerAfter(match.hammer, scorer);
  match.stoneNo = 0;
  const lead = total(match, 0) - total(match, 1);
  if (match.end >= match.ends && lead !== 0) {
    match.over = true;
    match.winner = lead > 0 ? 0 : 1;
  } else match.end++;
  return match;
}

export function concede(match, team) {
  match.over = true;
  match.winner = 1 - team;
}
