// The two calls priced side by side: how wide and heavy the stone ends up, where it stops and what it counts.
import { TEE } from '../rules/sheet-lines.js';
import { widthInCm, weightInKg } from '../stones/granite-and-coat.js';
import { WEIGHTS, speedToGauge } from '../shot/weight-for-each-shot.js';
import { drawStrip } from './whole-sheet-strip.js';

const metres = (m) => `${Math.abs(m).toFixed(1)} m`;

function whereItStops(p) {
  if (p.lost || p.out) return `<b>${p.lost || 'out of play'}</b>`;
  const { x, y } = p.rest || p;
  const gap = Math.hypot(x - TEE, y);
  if (gap < 0.35) return '<b>on the button</b>';
  if (gap < 1.83) return `${metres(gap)} from the button`;
  if (gap - (p.rest || p).r <= 1.83) return 'biting the house';
  return x < TEE ? `<b>${metres(TEE - x)} short</b>` : `${metres(x - TEE)} long`;
}

function countWords(lies) {
  if (!lies) return '';
  return lies > 0 ? `counts ${lies}` : `they count ${-lies}`;
}

/** puff is how much breath the sweepers have left, shown only on the card that spends it. */
function card(kind, title, p, on, puff = null) {
  if (!p) return '';
  const s = p.rest || p;
  const end = p.undone ? '<b>protected guard: it goes back</b>' : `${p.taken ? `takes <b>${p.taken}</b>, ` : ''}${whereItStops(p)}`;
  const breath = puff === null ? '' : `<div class="puff"><i style="width:${Math.round(puff * 100)}%"></i></div>`;
  return `<div class="call ${kind}${on ? ' on' : ''}"><h3>${title}<small>${p.undone ? '' : countWords(p.lies)}</small></h3><p>${widthInCm(s)} cm wide, ${weightInKg(s)} kg</p><p>${end}</p>${breath}</div>`;
}

function gauge(turn, mine = true) {
  const call = turn.call || (turn.prices && (turn.slim ? turn.prices.slim : turn.prices.fat)?.call);
  if (!call) return '';
  const name = WEIGHTS.find((w) => w.key === (turn.weight || call.weight)).name;
  const set = turn.thrown ? turn.thrown.speed : null;
  const needle = set !== null ? speedToGauge(set) : turn.gauge ? turn.gauge.at : null;
  const r = turn.report;
  const right = r && r.set ? (r.off !== null ? `rests <b>${r.off} cm</b> from the call` : r.line || `${r.cm} cm, ${r.kg} kg`) : set !== null ? `weight set <b>${set.toFixed(2)}</b>` : turn.puff !== undefined || !mine ? '' : 'hold to throw';
  return `<div class="gauge"><div class="words"><span>${name} ${call.speed.toFixed(2)} m/s</span><span>${right}</span></div><div class="track"><u style="left:${speedToGauge(call.speed) * 100}%"></u>${needle === null ? '' : `<i style="left:${needle * 100}%"></i>`}</div></div>`;
}

export function buildCallCards(box) {
  box.innerHTML = '<div id="calls" style="display:contents"></div><div class="strip"><canvas width="640" height="150"></canvas></div><div id="words"></div>';
  const calls = box.querySelector('#calls'), strip = box.querySelector('.strip'), words = box.querySelector('#words'), map = box.querySelector('canvas');
  let was = '', said = '';
  return (g) => {
    const { turn, phase } = g;
    strip.style.display = g.world && phase ? '' : 'none';
    let html = '';
    if (turn && (phase === 'call' || phase === 'load') && turn.prices) {
      html = card('sweep', 'SWEEP IT', turn.prices.slim, turn.slim) + card('leave', 'LEAVE IT', turn.prices.fat, !turn.slim) + gauge(turn, !g.sides[turn.team].skip);
    } else if (turn && phase === 'run') {
      const a = turn.ahead;
      html = (a ? card('sweep', 'SWEEP ON', a.swept, turn.offset !== null, turn.crew ? null : turn.puff) + card('leave', 'BROOMS UP', a.left, turn.offset === null) : '') + gauge(turn);
    } else if (turn && phase === 'rest') html = gauge(turn);
    if (html !== was) calls.innerHTML = was = html;
    if (phase) drawStrip(map, g);
    const talk = g.speech && performance.now() < g.speech.until ? `<div class="speech"><b>${g.speech.who}</b>${g.speech.text}</div>` : '';
    const teaching = g.match && (g.match.end <= 2 || g.problem);
    const line = (g.hint && phase && teaching ? `<div class="hint">${g.hint}</div>` : '') + talk;
    if (line !== said) words.innerHTML = said = line;
  };
}
