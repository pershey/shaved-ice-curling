// The skip's call: mark, weight, turn, and whether this stone is to be kept slim or left to fatten.
import { WEIGHTS } from '../shot/weight-for-each-shot.js';
import { priceBothCalls, foresee } from '../shot/slim-or-fat-call.js';
import { startThinking, thinkOn, throwByHand } from '../rivals/choose-the-call.js';
import { guardsUnderRule, guardWasTaken } from '../rules/free-guard-rule.js';
import { newGauge } from '../shot/release-gauge.js';
import { SHEET, FAR_HOG, BACK_LINE } from '../rules/sheet-lines.js';
import { throwStone } from './sweep-it-home.js';

const LOOK_AGAIN = 0.09;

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
      turn.slim = g.lastSlim ?? true;
      g.hint = 'Point at a mark. F swaps SWEEP and LEAVE. Wheel or 1-4 sets weight. Q / E turns the handle. Hold to throw.';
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
      Object.assign(turn, { call, mark: call.mark, weight: call.weight, spin: call.spin, slim: call.slim, showFor: 0 });
      const seen = foresee(g.world, turn.stone, call);
      turn.prices = { [call.slim ? 'slim' : 'fat']: { call, ...seen } };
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
    if (input.taps.has('KeyF') || input.taps.has('Tab')) set('slim', !turn.slim);
    if (input.taps.has('KeyQ')) set('spin', -1);
    if (input.taps.has('KeyE')) set('spin', 1);
    if (input.taps.has('turn')) set('spin', -turn.spin);
    const at = WEIGHTS.findIndex((w) => w.key === turn.weight);
    if (input.wheel) set('weight', WEIGHTS[Math.max(0, Math.min(3, at - Math.sign(input.wheel)))].key);
    for (let i = 0; i < 4; i++) if (input.taps.has(`Digit${i + 1}`)) set('weight', WEIGHTS[i].key);

    turn.sinceLook = (turn.sinceLook || 0) + dt;
    if (turn.stale && turn.sinceLook > LOOK_AGAIN) this.price(g);
    if (input.pressed && turn.wait > 0.3) {
      this.price(g);
      turn.call = turn.prices[turn.slim ? 'slim' : 'fat'].call;
      turn.gauge = newGauge(turn.call);
      Object.assign(g, { lastMark: turn.mark, lastWeight: turn.weight, lastSpin: turn.spin, lastSlim: turn.slim });
      g.go('load');
    }
  },

  price(g) {
    const { turn } = g;
    turn.prices = priceBothCalls(g.world, turn.stone, turn.mark, turn.weight, turn.spin);
    turn.safe = guardsUnderRule(g.world.stones, turn.team, g.match.stoneNo);
    for (const p of Object.values(turn.prices)) p.undone = guardWasTaken(turn.safe, p.world.gone);
    turn.stale = false;
    turn.sinceLook = 0;
  },
};
