// Plays one last-stone problem on the same sheet, with the same phases, as a match.
import { PROBLEMS } from '../problems/last-stone-table.js';
import { isSolved, setProblem } from '../problems/set-the-problem.js';
import { stallById } from '../places/stalls-table.js';
import { newMatch } from '../rules/ends-and-score.js';
import { TEAMS } from '../view/teams.js';
import { mark, saveProgress } from '../save/keep-progress.js';

export function startLastStone(g, number, progress, after) {
  const problem = PROBLEMS[number], stall = stallById(problem.stall);
  Object.assign(g, { stall, problem, lastMark: null, sides: [{ name: 'you' }, { name: 'last stone' }] });
  g.match = newMatch({ ends: 1, hammer: 0 });
  g.match.need = problem.need;
  g.scooped = null;
  g.match.stoneNo = 15;
  g.dress(stall);
  g.freshWorld();
  setProblem(g.world, problem, number);
  g.surface.drizzle(TEAMS[1].syrup);
  g.rise = 0.6;
  g.problemOver = () => {
    const won = isSolved(g.world, problem);
    if (won) { mark(progress.solved, number); saveProgress(progress); g.sound.cheer(2); }
    g.phase = null;
    after(number, won);
  };
  g.nextStone();
  g.shout(problem.name, `Your last stone. Count ${problem.need} to solve it.`);
}
