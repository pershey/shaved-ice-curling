// Everything has stopped where friction left it. Apply the five-rock rule, say how the throw went, call the next stone.
import { guardWasTaken } from '../rules/free-guard-rule.js';
import { widthInCm, weightInKg } from '../stones/granite-and-coat.js';
import { nameForSpeed } from '../shot/weight-for-each-shot.js';
import { sprinkle } from '../ice/shaved-ice-sheet.js';

export const stonesAtRest = {
  enter(g) {
    const { turn, world } = g, { stone, call, thrown } = turn;
    turn.wait = 0;
    const gone = world.gone.find((k) => k.stone === stone);
    if (guardWasTaken(turn.safe, world.gone)) {
      world.stones = turn.before;
      g.shout('Five-rock rule', 'That guard was protected. Everything goes back.');
      turn.report = { line: 'guard put back', off: null };
    } else {
      const off = Math.round(Math.hypot(stone.x - call.mark.x, stone.y - call.mark.y) * 100);
      turn.report = {
        weight: nameForSpeed(thrown.speed, call.speed), set: thrown.speed, called: call.speed,
        cm: widthInCm(stone), kg: weightInKg(stone), off: gone || call.weight !== 'draw' ? null : off,
        line: gone ? gone.why : null, taken: world.gone.filter((k) => k.stone !== stone).length,
      };
      if (gone && !turn.report.taken) g.shout(gone.why, '');
    }
    const side = g.sides[turn.team];
    const lies = g.lying(turn.team);
    if (side.skip) g.say(side.skip, lies > 0 ? 'good' : 'bad');
    if (lies > 0) g.boardwalk.cheer(0.35);
  },
  step(g, dt) {
    g.turn.wait += dt;
    if (g.turn.wait < 1.5) return;
    sprinkle(g.world.ice, g.stall.top, g.stall.depth);
    g.rise = 0;
    if (g.problem) { g.problemOver(); return; }
    g.match.stoneNo++;
    if (g.match.stoneNo >= g.match.stonesAnEnd) g.go('count'); else g.nextStone();
  },
};
