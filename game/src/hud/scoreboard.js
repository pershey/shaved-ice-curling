// The club board: number cards hung end by end, who holds the hammer and the scoop, and the stones still to come.
import { TEAMS } from '../view/teams.js';
import { total } from '../rules/ends-and-score.js';
import { throwerOf } from '../rules/hammer-or-scoop.js';
import { PROBLEMS } from '../problems/last-stone-table.js';

const HAMMER = '<svg viewBox="0 0 32 32"><rect x="4" y="4" width="21" height="11" rx="3" fill="#c9d3dd"/><rect x="12" y="13" width="6" height="17" rx="3" fill="#e0a765"/></svg>';
const SCOOP = '<svg viewBox="0 0 32 32"><circle cx="13" cy="12" r="10" fill="#fff" stroke="#1f9be6" stroke-width="3"/><rect x="17" y="17" width="6" height="15" rx="3" transform="rotate(-45 20 20)" fill="#1f9be6"/></svg>';

/** Which stall this is, painted at the end of the board where there is room. */
function plaque(g, team) {
  if (g.match.ends > 8) return '';
  if (g.problem) return `<em>${team ? `${PROBLEMS.indexOf(g.problem) + 1} of ${PROBLEMS.length}` : 'Last stone'}</em>`;
  if (team === g.match.hammer && g.match.stoneNo === g.match.stonesAnEnd - 1 && g.turn && g.turn.stone) return '<em class="last">LAST STONE</em>';
  return team === g.match.hammer ? '' : `<em>${g.stall.name}</em>`;
}

function row(g, team) {
  const { match, sides } = g;
  let hung = '', heads = '';
  const measured = g.phase === 'count' && g.turn.told ? (g.turn.count.scorer === team ? g.turn.count.points : 0) : undefined;
  for (let e = 1; e <= Math.max(match.ends, match.end); e++) {
    const n = e === match.end && measured !== undefined ? measured : match.card[team][e - 1];
    if (team === 0) heads += `<b class="${e === match.end ? 'now' : ''}">${e}</b>`;
    hung += n === undefined ? `<span class="bare${e === match.end ? ' now' : ''}">${e}</span>` : `<span class="${n ? '' : 'zero'}">${n}</span>`;
  }
  let thrown = 0;
  for (let k = 0; k < match.stoneNo + (g.phase === 'run' || g.phase === 'rest' ? 1 : 0); k++) if (throwerOf(k, match.hammer) === team) thrown++;
  if (g.phase === 'count') thrown = match.stonesAnEnd / 2;
  let left = '';
  for (let k = 0; k < match.stonesAnEnd / 2; k++) left += `<i class="${k < thrown ? 'gone' : ''}"></i>`;
  const holds = match.hammer === team ? `<div class="holds">${HAMMER}HAMMER</div>` : `<div class="holds scoop">${SCOOP}SCOOP</div>`;
  return `${team ? '' : `<div class="heads"><div>${heads}</div><em>TOTAL</em><em>STONES</em></div>`}<div class="row t${team}${g.turn && g.turn.team === team ? ' on' : ''}"><div class="side"><i></i>${TEAMS[team].name}<em>${sides[team].name || ''}</em></div>${holds}<div class="hung">${hung}${plaque(g, team)}</div><div class="total">${total(match, team) + (measured || 0)}</div><div class="left">${left}</div></div>`;
}

export function buildScoreboard(box) {
  let was = '';
  return (g) => {
    const html = g.match ? `<div class="board"><div class="end"><small>END</small><b>${g.match.end > g.match.ends ? '+1' : g.match.end}</b><small>of ${g.match.ends}</small></div><div class="rows">${row(g, 0)}${row(g, 1)}</div></div>` : '';
    if (html !== was) box.innerHTML = was = html;
  };
}
