// What a lie is worth if the end stopped now. On the last stone it is the end itself, and in the last end it is the match.
import { isLastStone } from './hammer-or-scoop.js';
import { total } from './ends-and-score.js';

/** lies: points this team would count, or minus the points the other side would. Returns short words and who they favour. */
export function whatItScores(match, team, lies, names) {
  if (!isLastStone(match.stoneNo, match.stonesAnEnd)) return { words: lies > 0 ? `counts ${lies}` : lies < 0 ? `they count ${-lies}` : 'nobody counts', good: lies > 0 };
  if (match.need) return { words: lies >= match.need ? `scores ${lies}: SOLVED` : lies > 0 ? `scores ${lies}, needs ${match.need}` : lies < 0 ? `they score ${-lies}` : 'nobody scores', good: lies >= match.need };
  if (match.end < match.ends) return { words: lies > 0 ? `scores ${lies}` : lies < 0 ? `they steal ${-lies}` : 'blank, keeps hammer', good: lies > 0 };
  const mine = total(match, team) + Math.max(0, lies), theirs = total(match, 1 - team) + Math.max(0, -lies);
  if (mine === theirs) return { words: `level ${mine}–${theirs}, extra end`, good: false };
  return { words: mine > theirs ? `${names[team]} WINS ${mine}–${theirs}` : `${names[1 - team]} WINS ${theirs}–${mine}`, good: mine > theirs, final: true };
}
