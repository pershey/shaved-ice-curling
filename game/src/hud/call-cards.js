// The three calls priced side by side, the shot being played, and the weight gauge under it.
import { whatItScores } from '../rules/what-it-would-score.js';
import { TEAMS } from '../view/teams.js';
import { TEE } from '../rules/sheet-lines.js';
import { widthInCm } from '../stones/granite-and-coat.js';
import { WEIGHTS, drawSpeed, onTheDial, nameForSpeed, gaugeToSpeed, ZONES } from '../shot/weight-for-each-shot.js';
import { TRIES, usualMiss } from '../shot/odds-of-each-call.js';
import { drawStrip } from './whole-sheet-strip.js';

const metres = (m) => `${Math.abs(m).toFixed(1)} m`;

function whereItStops(p) {
  if (p.lost || p.out) return `<b>${p.lost || 'out of play'}</b>`;
  const { x, y } = p.rest || p;
  const gap = Math.hypot(x - TEE, y);
  if (gap < 0.35) return '<b class="home">on the button</b>';
  if (gap < 1.83) return `${metres(gap)} from button`;
  if (gap - (p.rest || p).r <= 1.83) return 'biting the house';
  return x < TEE ? `<b>${metres(TEE - x)} short</b>` : `${metres(x - TEE)} long`;
}

/** The stall's sign: the name of the game and its two jobs, for as long as there is nothing to decide down here. */
const SIGN = '<div class="sign"><h2><b>HAMMER</b> &amp; <i>SCOOP</i></h2><p>Hammer throws last. Scoop tips one heap of ice.</p><p>8 rinks, 8 rival skips, 24 last stones</p></div>';
const HOW = { sweep: 'slim', hook: 'hooks', leave: 'fat' };

/** puff is how much breath the sweepers have left, shown only on the card that spends it. */
function card(g, kind, title, p, on, puff = null, tell = true) {
  if (!p) return '';
  const s = p.rest || p, worth = whatItScores(g.match, g.turn.team, p.lies || 0, TEAMS.map((t) => t.name));
  const end = p.undone ? '<b>protected: it goes back</b>' : `${p.taken ? `takes <b>${p.taken}</b>, ` : ''}${whereItStops(p)}`;
  const breath = puff === null ? '' : `<div class="puff"><i style="width:${Math.round(puff * 100)}%"></i></div>`;
  return `<div class="call ${kind}${on ? ' on' : ''}"><h3>${title}<small>${HOW[kind]}, ${widthInCm(s)} cm</small></h3>${tell ? `<p class="${worth.good ? 'good' : 'bad'}">${p.undone ? 'no change' : worth.words}</p>` : ''}<p>${end}</p>${breath}</div>`;
}

/** One of the three calls before the throw: what it is worth, how many of ten come off, and what the others leave. */
function way(g, kind, title, p, on) {
  const worth = (lies) => whatItScores(g.match, g.turn.team, lies, TEAMS.map((t) => t.name));
  const plan = worth(p.lies), { tried = 0, good = 0 } = p.odds || {}, ready = tried >= TRIES, miss = ready ? usualMiss(p.odds) : null;
  const pips = !plan.good || p.undone ? '' : Array.from({ length: TRIES }, (_, i) => `<i class="${ready && i < good ? 'in' : ''}"></i>`).join('');
  const then = p.undone ? 'protected guard: it goes back' : miss === null ? whereItStops(p).replace(/<[^>]*>/g, '') : `if it misses: ${worth(miss).words}`;
  return `<div class="way ${kind}${on ? ' on' : ''}"><h3>${title}<small>${ready ? `${good} in ${TRIES}` : ''}</small></h3><div class="odds"><b class="${plan.good ? 'good' : 'bad'}">${p.undone ? 'no change' : plan.words}</b><span>${pips}</span></div><p>${then}</p></div>`;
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
  const dial = (v) => onTheDial(v, drawSpeed(call)) * 100;
  const needle = set !== null ? dial(set) : turn.gauge ? dial(gaugeToSpeed(turn.gauge.at)) : null;
  const r = turn.report;
  const right = r && r.set ? (r.off !== null ? `rests <b>${r.off} cm</b> from the call` : r.line || `${r.cm} cm, ${r.kg} kg`) : set !== null ? `set ${set.toFixed(2)} m/s, <b>${nameForSpeed(set, call.speed)}</b>` : turn.puff !== undefined || !mine ? '' : 'hold to throw';
  return `<div class="gauge"><div class="words"><span>${right === 'hold to throw' ? '' : name}${set === null || (r && r.set) ? ` ${call.speed.toFixed(2)} m/s` : ''}</span><span>${right}</span></div><div class="track">${ZONES.map((z) => `<s class="${z.name === name ? 'on' : ''}" style="flex:${z.wide}">${z.name}</s>`).join('')}<u style="left:${dial(call.speed)}%"></u>${needle === null ? '' : `<i style="left:${needle}%"></i>`}</div></div>`;
}

export function buildCallCards(box) {
  box.innerHTML = '<div id="calls" style="display:contents"></div><div class="strip"><canvas width="640" height="150"></canvas></div><div id="words"></div>';
  const calls = box.querySelector('#calls'), strip = box.querySelector('.strip'), words = box.querySelector('#words'), map = box.querySelector('canvas');
  let was = '', said = '';
  return (g) => {
    const { turn, phase } = g;
    strip.style.display = g.world && phase ? '' : 'none';
    box.classList.toggle('running', phase === 'run' || phase === 'rest');
    box.classList.toggle('calling', phase === 'call' || phase === 'load');
    let html = '';
    if (turn && (phase === 'call' || phase === 'load') && turn.prices) {
      const { slim, hook, fat } = turn.prices;
      const mine = !g.sides[turn.team].skip;
      html = (mine ? `<div class="ways"><h2>THREE WAYS TO PLAY IT <kbd>F</kbd></h2>${way(g, 'sweep', 'SWEEP IT', slim, turn.way === 'slim')}${way(g, 'hook', 'HOOK IT', hook, turn.way === 'hook')}${way(g, 'leave', 'LEAVE IT', fat, turn.way === 'fat')}</div>` : card(g, 'sweep', 'SWEEP IT', slim, true) + card(g, 'hook', 'HOOK IT', hook, true) + card(g, 'leave', 'LEAVE IT', fat, true)) + gauge(turn, mine) + (mine ? shots(turn) : '') + SIGN;
    } else if (turn && phase === 'run') {
      const a = turn.ahead;
      const on = turn.offset !== null;
      // The ice already says what each way is worth, so down here one card is enough: what the stone is now, and the breath left.
      html = (a ? card(g, on ? 'sweep' : 'leave', on ? 'SWEEPING' : 'BROOMS UP', on ? a.swept : a.left, true, turn.crew ? null : turn.puff, false) : '') + gauge(turn) + SIGN;
    } else if (turn && phase === 'rest') html = gauge(turn) + SIGN;
    else if (turn && phase === 'count') html = SIGN;
    if (html !== was) calls.innerHTML = was = html;
    if (phase) drawStrip(map, g);
    const talk = g.speech && performance.now() < g.speech.until ? `<div class="speech"><b>${g.speech.who}</b>${g.speech.text}</div>` : '';
    const teaching = g.match && (g.match.end <= 2 || g.problem);
    const line = (g.hint && phase && teaching ? `<div class="hint">${g.hint}</div>` : '') + talk;
    if (line !== said) words.innerHTML = said = line;
  };
}
