// Runs a match from first scoop to handshake: owns the world, the card and whichever phase is in play.
import { newSheet, shaveFreshSheet } from '../ice/shaved-ice-sheet.js';
import { newWorld } from '../stones/run-to-rest.js';
import { newStone } from '../stones/granite-and-coat.js';
import { newMatch, total } from '../rules/ends-and-score.js';
import { isLastStone, throwerOf } from '../rules/hammer-or-scoop.js';
import { lying } from '../rules/count-the-house.js';
import { TEAMS } from '../view/teams.js';
import { tipTheScoop } from '../phases/tip-the-scoop.js';
import { callTheShot } from '../phases/call-the-shot.js';
import { loadAndLetGo } from '../phases/load-and-let-go.js';
import { sweepItHome } from '../phases/sweep-it-home.js';
import { stonesAtRest } from '../phases/stones-at-rest.js';
import { hangTheScore } from '../phases/hang-the-score.js';

const PHASES = { scoop: tipTheScoop, call: callTheShot, load: loadAndLetGo, run: sweepItHome, rest: stonesAtRest, count: hangTheScore };

export function buildMatchDay(parts) {
  const g = {
    ...parts, world: null, match: null, stall: null, sides: [{}, {}], phase: null, turn: null, problem: null,
    hint: '', rise: 1, scooped: null, random: Math.random, onOver: null, speech: null, held: false,

    /** sides: [{ name }, { name, skip }]; a side with a skip plays itself. */
    start({ stall, sides, ends = 6, stonesASide = 8, onOver }) {
      Object.assign(g, { stall, sides, onOver, problem: null, lastMark: null });
      g.match = newMatch({ ends, stonesASide, hammer: Math.random() < 0.5 ? 0 : 1 });
      g.dress(stall);
      g.freshWorld();
      g.newEnd();
    },

    freshWorld() {
      g.world = newWorld(newSheet(), g.stall);
      g.models.clear();
      g.surface.brushed.wipe();
    },

    dress(stall) {
      g.surface.pourSyrup(stall.syrup);
      g.boardwalk.dress(stall);
      g.shaver.fill(stall.syrup);
    },

    newEnd() {
      g.freshWorld();
      shaveFreshSheet(g.world.ice, g.stall, g.match.end * 17 + Math.floor(g.random() * 900));
      g.rise = 0;
      g.shaver.crank(1);
      g.sound.crank();
      g.scooped = null;
      const last = g.match.end >= g.match.ends;
      g.shout(g.match.end > g.match.ends ? 'EXTRA END' : last ? 'LAST END' : `END ${g.match.end}`, `${TEAMS[g.match.hammer].name} holds the hammer. ${TEAMS[1 - g.match.hammer].name} holds the scoop.`);
      g.go('scoop');
    },

    nextStone() {
      const team = throwerOf(g.match.stoneNo, g.match.hammer);
      g.turn = { team, stone: newStone(g.match.end * 100 + g.match.stoneNo, team, 0, 0) };
      if (isLastStone(g.match.stoneNo, g.match.stonesAnEnd)) g.shout('LAST STONE', `${TEAMS[team].name} throws the hammer.`);
      else if (!g.problem && !g.sides[1].skip) g.shout(`${TEAMS[team].name} TO THROW`, g.sides[team].name);
      g.go('call');
    },

    stoneFacts: () => ({
      throwNo: g.match.stoneNo, stonesLeft: g.match.stonesAnEnd - g.match.stoneNo, holdsHammer: g.turn.team === g.match.hammer,
      lead: total(g.match, g.turn.team) - total(g.match, 1 - g.turn.team), endsLeft: g.match.ends - g.match.end,
    }),
    lying: (team) => lying(g.world.stones, team),

    go(name) { g.phase = name; PHASES[name].enter(g); },
    say(skip, what) { g.speech = { who: skip.name, hat: skip.hat, text: skip.says[what], until: performance.now() + 2600 }; },
    shout(big, small) { g.banner.show(big, small); },

    finish() {
      g.phase = null;
      g.turn = null;
      const { winner } = g.match;
      g.sound.cheer(4);
      g.onOver?.({ winner, score: [total(g.match, 0), total(g.match, 1)] });
    },

    leave() { g.phase = null; g.turn = null; g.match = null; g.problem = null; g.hint = ''; g.speech = null; g.sound.slideOff(); },

    step(dt, input) {
      if (g.phase && !g.held) PHASES[g.phase].step(g, dt, input);
      if (!g.world) return;
      g.rise = Math.min(1, g.rise + dt * 0.9);
      g.surface.show(g.world.ice, g.rise >= 1 ? 1 : Math.min(1, dt * 7));
      g.models.show(g.world, dt);
      const running = g.phase === 'run' ? g.turn.stone : null;
      const calling = g.turn && (g.phase === 'call' || g.phase === 'load') ? g.turn.mark : null;
      g.sweepers.show(g.turn ? g.turn.team : 0, running, running ? g.turn.offset : null, calling, dt);
    },
  };
  return g;
}
