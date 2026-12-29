// The whole sheet from hack to back boards in one strip: ice depth, every lane swept, every stone.
import { BACK_LINE, FAR_HOG, NEAR_HOG, RINGS, SHEET, TEE } from '../rules/sheet-lines.js';
import { COLS, ROWS } from '../ice/shaved-ice-sheet.js';
import { TEAMS } from '../view/teams.js';

let small = null, shot = null, age = 0;

export function drawStrip(canvas, g) {
  const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const sx = W / (SHEET.x1 - SHEET.x0), sy = H / (SHEET.half * 2);
  if (!small) {
    small = document.createElement('canvas');
    small.width = COLS / 2; small.height = ROWS / 2;
    shot = small.getContext('2d').createImageData(COLS / 2, ROWS / 2);
  }
  if (age++ % 4 === 0) {
    const ice = g.world.ice, d = shot.data;
    for (let r = 0; r < ROWS / 2; r++) for (let k = 0; k < COLS / 2; k++) {
      const v = Math.min(1, Math.max(0, (ice[r * 2 * COLS + k * 2] - 0.05) / 0.5)), heap = Math.min(1, Math.max(0, ice[r * 2 * COLS + k * 2] - 1.5)), i = (r * COLS / 2 + k) * 4;
      d[i] = 105 + 150 * v; d[i + 1] = 190 + 64 * v - heap * 25; d[i + 2] = 226 + 29 * v; d[i + 3] = 255;
    }
    small.getContext('2d').putImageData(shot, 0, 0);
  }
  c.drawImage(small, 0, 0, W, H);
  const X = (x) => (x - SHEET.x0) * sx, Y = (y) => (y + SHEET.half) * sy;
  c.globalAlpha = 0.72;
  const rings = [[RINGS.twelve, g.stall.syrup[0]], [RINGS.eight, '#ffffff'], [RINGS.four, g.stall.syrup[1]], [RINGS.button, g.stall.syrup[2]]];
  for (const [r, colour] of rings) { c.fillStyle = colour; c.beginPath(); c.ellipse(X(TEE), Y(0), r * sx, r * sy, 0, 0, 7); c.fill(); }
  c.fillStyle = '#d23b3b';
  for (const x of [NEAR_HOG, FAR_HOG]) c.fillRect(X(x) - 2, 0, 4, H);
  c.fillRect(X(TEE), 0, 1.5, H); c.fillRect(X(BACK_LINE), 0, 1.5, H);
  c.globalAlpha = 1;
  // Where a running stone is headed, long before the house comes into the big picture.
  const ahead = g.phase === 'run' && g.turn.ahead;
  if (ahead) for (const [p, colour] of [[ahead.left, '#d2601a'], [ahead.swept, '#0f7fc4']]) {
    if (p.out) continue;
    c.strokeStyle = colour; c.lineWidth = 4;
    c.beginPath(); c.arc(X(p.x), Y(p.y), p.r * sx + 4, 0, 7); c.stroke();
  }
  for (const s of g.world.stones) {
    c.fillStyle = '#ffffff'; c.strokeStyle = '#46525f'; c.lineWidth = 2;
    c.beginPath(); c.arc(X(s.x), Y(s.y), s.r * sx * 1.25 + 2, 0, 7); c.fill(); c.stroke();
    c.fillStyle = TEAMS[s.team].colour;
    c.beginPath(); c.arc(X(s.x), Y(s.y), 5.5, 0, 7); c.fill();
  }
}
