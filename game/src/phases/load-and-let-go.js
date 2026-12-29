// Hold and the needle climbs; let go on the mark and the weight set is the weight called.
import { climb, letGo } from '../shot/release-gauge.js';
import { throwStone } from './sweep-it-home.js';

const SLIP = 0.16;

export const loadAndLetGo = {
  enter(g) { g.hint = 'Let go when the needle meets the mark.'; },
  step(g, dt, input) {
    const { turn } = g;
    if (input.taps.has('Escape')) { turn.call = null; g.go('call'); return; }
    if (input.hold) {
      climb(turn.gauge, dt);
      g.sound.strain(turn.gauge.at);
      return;
    }
    // A tap is a slip of the finger, not a throw.
    if (turn.gauge.time < SLIP) { turn.call = null; g.go('call'); g.hint = 'Keep holding: the needle has to climb to the mark.'; return; }
    throwStone(g, { ...turn.call, speed: letGo(turn.gauge) });
  },
};
