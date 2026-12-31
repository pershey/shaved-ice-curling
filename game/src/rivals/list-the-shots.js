// Every call a rival will consider: draws, freezes, fat guards, taps, take-outs and peels, each slim or fat, and hooks round a guard.
import { TEE, FAR_HOG } from '../rules/sheet-lines.js';
import { countHouse, inHouse } from '../rules/count-the-house.js';
import { hookHalf } from '../shot/aim-at-a-mark.js';
import { isGuard } from '../rules/free-guard-rule.js';

export function listShots(world, team, stonesLeft) {
  const shots = [];
  const call = (what, x, y, weight, slim, spins = [1, -1]) => {
    for (const spin of spins) shots.push({ what, mark: { x, y }, weight, slim, spin });
  };
  const count = countHouse(world.stones);

  call('draw', TEE - 0.05, 0, 'draw', true);
  call('draw', TEE - 0.05, 0, 'draw', false);
  // Somebody is parked in front of the button: sweep one half and come in round them.
  if (world.stones.some((s) => s.x < TEE - 0.7 && Math.abs(s.y) < s.r + 0.3)) {
    for (const spin of [1, -1]) shots.push({ what: 'hook', mark: { x: TEE - 0.05, y: 0 }, weight: 'draw', slim: true, half: hookHalf(spin), spin });
  }
  for (const [dx, dy] of [[-0.5, 0.45], [-0.5, -0.45], [0.3, 0.6], [0.3, -0.6]]) call('draw', TEE + dx, dy, 'draw', dx < 0);

  for (const s of world.stones) {
    const bite = s.r + 0.2;
    if (s.team !== team && (inHouse(s) || isGuard(s))) {
      for (const off of [-0.55, 0, 0.55]) {
        call('hit', s.x, s.y + off * bite, 'hit', true, [off > 0 ? -1 : 1]);
        if (off === 0) call('hit', s.x, s.y, 'hit', false, [1]);
      }
      if (inHouse(s)) {
        call('freeze', s.x - bite - 0.06, s.y, 'draw', true);
        call('tap', s.x, s.y, 'tap', true, [s.y > 0 ? -1 : 1]);
      }
      if (isGuard(s)) call('peel', s.x, s.y, 'peel', true, [1]);
    }
    if (s.team === team && isGuard(s)) call('raise', s.x, s.y, 'tap', false, [1]);
  }

  // Nothing worth one point? Throw it through a clean house and keep the hammer.
  if (stonesLeft === 1) call('through', TEE, 1.2, 'peel', true, [1]);
  if (stonesLeft > 1) {
    const mine = count.scorer === team ? count.counting[0] : null;
    const y = mine ? mine.y * 0.8 : 0;
    for (const back of [2.4, 3.3]) call('guard', Math.max(FAR_HOG + 0.7, TEE - back), y, 'draw', false);
    call('guard', TEE - 2.5, y + 0.7, 'draw', false, [1]);
    call('guard', TEE - 2.5, y - 0.7, 'draw', false, [-1]);
  }
  return shots;
}
