// A rival without the hammer tips its scoop close in front of the button, where every straight draw has to pass.
import { TEE } from '../rules/sheet-lines.js';
import { scoopSpot } from '../ice/scoop-of-ice.js';

export function chooseScoopSpot(skip, lead, random) {
  const [short, across] = skip.mound;
  // Behind on the board: crowd the button itself. Ahead: keep the heap out in front, where it only slows.
  const nearer = lead < 0 ? 0.3 : 0;
  const side = random() < 0.5 ? 1 : -1;
  return scoopSpot(TEE - short + nearer + (random() - 0.5) * 0.4, across * side + (random() - 0.5) * 0.3);
}
