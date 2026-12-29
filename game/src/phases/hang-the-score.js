// The end is over: run the tape from the button to each counting stone, hang the number, hand over hammer and scoop.
import { countHouse, gapToButton } from '../rules/count-the-house.js';
import { closeEnd } from '../rules/ends-and-score.js';
import { TEAMS } from '../view/teams.js';

const A_TAPE = 0.55;

export const hangTheScore = {
  enter(g) {
    const count = countHouse(g.world.stones);
    g.turn = { team: count.scorer ?? 0, count, wait: 0, tapes: [], stolen: count.scorer !== null && count.scorer !== g.match.hammer };
    g.stage.follow(null);
    const all = count.firstOut ? [...count.counting, count.firstOut] : count.counting;
    g.turn.measure = all.map((s, i) => ({ stone: s, cm: Math.round(gapToButton(s) * 100), counts: i < count.points }));
    g.hint = '';
  },
  step(g, dt, input) {
    const { turn } = g, was = turn.tapes.length;
    turn.wait += dt;
    turn.tapes = turn.measure.slice(0, Math.floor(turn.wait / A_TAPE));
    if (turn.tapes.length > was) g.sound.tape(turn.tapes.length);
    const measured = turn.measure.length * A_TAPE + 0.4;
    if (!turn.told && turn.wait > measured) {
      turn.told = true;
      const { scorer, points } = turn.count;
      if (scorer === null) g.shout('Blank end', 'Nobody scores. The hammer stays where it is.');
      else {
        g.shout(`${TEAMS[scorer].name} ${turn.stolen ? 'STEALS' : 'SCORES'} ${points}`, turn.stolen ? 'The scoop side beat the hammer.' : 'The hammer changes hands. So does the scoop.');
        g.boardwalk.cheer(1);
        g.sound.cheer(points);
      }
    }
    if (turn.told && (turn.wait > measured + 2.8 || (input.pressed && turn.wait > measured + 0.5))) {
      closeEnd(g.match, turn.count);
      if (g.match.over) g.finish(); else g.newEnd();
    }
  },
};
