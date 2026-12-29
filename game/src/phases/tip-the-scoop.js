// First act of every end: the side without the hammer tips one scoop of ice wherever it wants a wall.
import { scoopSpot, tipScoop } from '../ice/scoop-of-ice.js';
import { holderOfScoop } from '../rules/hammer-or-scoop.js';
import { chooseScoopSpot } from '../rivals/place-the-scoop.js';
import { total } from '../rules/ends-and-score.js';
import { TEAMS } from '../view/teams.js';

export const tipTheScoop = {
  enter(g) {
    const team = holderOfScoop(g.match.hammer);
    g.turn = { team, scoop: null, wait: 0 };
    g.stage.follow(null);
    g.hint = g.sides[team].skip ? '' : 'You hold the scoop. Click to tip one heap of ice: stones that cross it slow down and fatten.';
  },
  step(g, dt, input) {
    const { turn } = g, side = g.sides[turn.team];
    turn.wait += dt;
    if (side.skip) {
      if (!turn.scoop) {
        turn.scoop = chooseScoopSpot(side.skip, total(g.match, turn.team) - total(g.match, 1 - turn.team), g.random);
        g.say(side.skip, 'scoop');
      }
      if (turn.wait > 1.5) this.tip(g);
      return;
    }
    turn.scoop = scoopSpot(input.spot.x, input.spot.y);
    if (input.pressed && turn.wait > 0.35) this.tip(g);
  },
  tip(g) {
    const { x, y } = g.turn.scoop;
    tipScoop(g.world.ice, x, y);
    g.surface.drizzle(TEAMS[g.turn.team].syrup);
    g.scooped = { x, y, team: g.turn.team };
    g.rise = 0;
    g.spray.burst({ x, y, shed: 0.5, speed: 0.6 });
    g.sound.crunch(0.9);
    g.nextStone();
  },
};
