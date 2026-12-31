// The three calls priced side by side, the shot being played, and the weight gauge under it.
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
  if (gap < 1.83) return `${metres(gap)} from button`;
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
  const end = p.undone ? '<b>protected: it goes back</b>' : `${p.taken ? `takes <b>${p.taken}</b>, ` : ''}${whereItStops(p)}`;
  const breath = puff === null ? '' : `<div class="puff"><i style="width:${Math.round(puff * 100)}%"></i></div>`;
  return `<div class="call ${kind}${on ? ' on' : ''}"><h3>${title}<small>${p.undone ? '' : countWords(p.lies)}</small></h3><p>${widthInCm(s)} cm wide, ${weightInKg(s)} kg</p><p>${end}</p>${breath}</div>`;
}

/** A draw that dies in front of the house is a guard, whatever the weight says. */
function shotName(key, mark) {
  return key === 'draw' && mark && mark.x < TEE - 1.95 ? 'GUARD' : WEIGHTS.find((w) => w.key === key).name;
}

function shots(turn) {
  const chip = (w, i) => `<span class="${w.key === turn.weight ? 'on' : ''}"><b>${i + 1}</b>${shotName(w.key, w.key === turn.weight ? turn.mark : null)}</span>`;
  return `<div class="shots">${WEIGHTS.map(chip).join('')}</div>`;
}

function gauge(turn, mine = true) {
  const call = turn.call || (turn.prices && turn.prices[turn.way]?.call);
  if (!call) return '';
  const name = shotName(turn.weight || call.weight, call.mark);
  const set = turn.thrown ? turn.thrown.speed : null;
  const needle = set !== null ? speedToGauge(set) : turn.gauge ? turn.gauge.at : null;
  const r = turn.report;
  const right = r && r.set ? (r.off !== null ? `rests <b>${r.off} cm</b> from the call` : r.line || `${r.cm} cm, ${r.kg} kg`) : set !== null ? `weight set <b>${set.toFixed(2)}</b>` : turn.puff !== undefined || !mine ? '' : 'hold to throw';
  return `<div class="gauge"><div class="words"><span>${right === 'hold to throw' ? '' : `${name} `}${call.speed.toFixed(2)} m/s</span><span>${right}</span></div><div class="track"><u style="left:${speedToGauge(call.speed) * 100}%"></u>${needle === null ? '' : `<i style="left:${needle * 100}%"></i>`}</div></div>`;
}

export function buildCallCards(box) {
  box.innerHTML = '<div id="calls" style="display:contents"></div><div class="strip"><canvas width="640" height="150"></canvas></div><div id="words"></div>';
  const calls = box.querySelector('#calls'), strip = box.querySelector('.strip'), words = box.querySelector('#words'), map = box.querySelector('canvas');
  let was = '', said = '';
  return (g) => {
    const { turn, phase } = g;
    strip.style.display = g.world && phase ? '' : 'none';
    box.classList.toggle('calling', phase === 'call' || phase === 'load');
    let html = '';
    if (turn && (phase === 'call' || phase === 'load') && turn.prices) {
      const { slim, hook, fat } = turn.prices;
      html = card('sweep', 'SWEEP IT', slim, turn.way === 'slim') + card('hook', 'HOOK IT', hook, turn.way === 'hook') + card('leave', 'LEAVE IT', fat, turn.way === 'fat') + gauge(turn, !g.sides[turn.team].skip) + shots(turn);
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
