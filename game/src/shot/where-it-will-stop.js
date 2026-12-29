// While a stone runs, look ahead twice: swept from here, and left alone from here. The sweepers read the gap.
import { lying } from '../rules/count-the-house.js';
import { copyWorld, dropCopy, runToRest } from '../stones/run-to-rest.js';

export function lookAhead(world, running, offset) {
  const at = world.stones.indexOf(running);
  if (at < 0) return null;
  const play = (brush) => {
    const w = copyWorld(world);
    const s = w.stones[at];
    const line = [];
    runToRest(w, s, brush, line);
    dropCopy(w);
    return { x: s.x, y: s.y, r: s.r, coat: s.coat, lies: lying(w.stones, s.team), line, out: w.gone.some((g) => g.stone === s) };
  };
  return { swept: play(() => offset), left: play(null) };
}
