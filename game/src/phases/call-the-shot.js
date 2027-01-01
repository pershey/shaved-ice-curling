// The skip's call: mark, weight, turn, and whether this stone is kept slim, hooked round a guard or left to fatten.
import { WEIGHTS } from '../shot/weight-for-each-shot.js';
import { priceEveryCall, foresee } from '../shot/slim-or-fat-call.js';
import { startThinking, thinkOn, throwByHand } from '../rivals/choose-the-call.js';
import { guardsUnderRule, guardWasTaken } from '../rules/free-guard-rule.js';
import { tryOnce } from '../shot/odds-of-each-call.js';
import { newGauge } from '../shot/release-gauge.js';
import { SHEET, FAR_HOG, BACK_LINE } from '../rules/sheet-lines.js';
import { throwStone } from './sweep-it-home.js';

const LOOK_AGAIN = 0.09, ODDS_MS = 4;
const WAYS = ['slim', 'hook', 'fat'];

export const callTheShot = {
  enter(g) {
    const { turn } = g;
    turn.wait = 0;
    turn.stale = true;
    g.stage.follow(null);
    if (g.sides[turn.team].skip) {
      turn.mind = startThinking(g.world, turn.stone, g.sides[turn.team].skip, g.stoneFacts());
      g.hint = `${g.sides[turn.team].skip.name} is reading the ice`;
    } else {
      turn.mark = g.lastMark ? { ...g.lastMark } : { x: 19.4, y: 0 };
      turn.weight = g.lastWeight || 'draw';
      turn.spin = g.lastSpin || 1;
      turn.way = g.lastWay || 'slim';
      g.hint = 'Point at a mark. F goes round SWEEP, HOOK and LEAVE. Wheel or 1-4 picks the shot. Q / E turns the handle. Hold to throw.';
    }
  },

  step(g, dt, input) {
    g.turn.wait += dt;
    if (g.sides[g.turn.team].skip) this.rival(g, dt); else this.player(g, dt, input);
  },

  rival(g, dt) {
    const { turn } = g;
    if (!turn.call) {
      const call = thinkOn(turn.mind, 11);
      if (!call) return;
      Object.assign(turn, { call, mark: call.mark, weight: call.weight, spin: call.spin, way: call.half ? 'hook' : call.slim ? 'slim' : 'fat', showFor: 0 });
      const seen = foresee(g.world, turn.stone, call);
      turn.prices = { [turn.way]: { call, ...seen } };
      g.say(g.sides[turn.team].skip, call.weight === 'draw' ? (call.slim ? 'slim' : 'fat') : 'hit');
      return;
    }
    turn.showFor += dt;
    if (turn.showFor > 1.35) throwStone(g, throwByHand(turn.call, g.sides[turn.team].skip, g.random, g.stoneFacts().stonesLeft));
  },

  player(g, dt, input) {
    const { turn } = g;
    const set = (key, value) => { if (turn[key] !== value) { turn[key] = value; turn.stale = true; } };
    if (input.moved) {
      turn.mark = {
        x: Math.max(FAR_HOG + 0.7, Math.min(BACK_LINE, input.spot.x)),
        y: Math.max(0.3 - SHEET.half, Math.min(SHEET.half - 0.3, input.spot.y)),
      };
      turn.stale = true;
    }
    if (input.taps.has('KeyF') || input.taps.has('Tab')) set('way', WAYS[(WAYS.indexOf(turn.way) + 1) % 3]);
    if (input.taps.has('KeyQ')) set('spin', -1);
    if (input.taps.has('KeyE')) set('spin', 1);
    if (input.taps.has('turn')) set('spin', -turn.spin);
    const at = WEIGHTS.findIndex((w) => w.key === turn.weight);
    if (input.wheel) set('weight', WEIGHTS[Math.max(0, Math.min(3, at - Math.sign(input.wheel)))].key);
    for (let i = 0; i < 4; i++) if (input.taps.has(`Digit${i + 1}`)) set('weight', WEIGHTS[i].key);

    turn.sinceLook = (turn.sinceLook || 0) + dt;
    if (turn.stale && turn.sinceLook > LOOK_AGAIN) this.price(g);
    // While the mark stands still, spend a few milliseconds a frame finding out how often each call comes off.
    const until = performance.now() + ODDS_MS;
    while (!turn.stale && turn.prices && performance.now() < until && tryOnce(g.world, turn.stone, turn.prices, turn.safe));
    if (input.pressed && turn.wait > 0.3) {
      this.price(g);
      turn.call = turn.prices[turn.way].call;
      turn.gauge = newGauge(turn.call);
      Object.assign(g, { lastMark: turn.mark, lastWeight: turn.weight, lastSpin: turn.spin, lastWay: turn.way });
      g.go('load');
    }
  },

  price(g) {
    const { turn } = g;
    turn.prices = priceEveryCall(g.world, turn.stone, turn.mark, turn.weight, turn.spin);
    turn.safe = guardsUnderRule(g.world.stones, turn.team, g.match.stoneNo);
    for (const p of Object.values(turn.prices)) p.undone = guardWasTaken(turn.safe, p.world.gone);
    turn.stale = false;
    turn.sinceLook = 0;
  },
};
