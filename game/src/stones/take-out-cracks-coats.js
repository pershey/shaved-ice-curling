// Granite on granite. Weight decides who moves, and the knock cracks ice off both stones back onto the sheet.
import { addDepth } from '../ice/shaved-ice-sheet.js';
import { massWithCoat, setCoat } from './granite-and-coat.js';

const BOUNCE = 0.86, CUSHION = 0.86, SOAK = 0.42;
const CRACK_PER_SPEED = 0.4, MOST_AT_ONCE = 0.55;

/** Resolve every touching pair; each hit is pushed to world.knocks for the sound, the spray and the caller. */
export function knockStones(world) {
  const list = world.stones;
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j];
    if (!a.moving && !b.moving) continue;
    const dx = b.x - a.x, dy = b.y - a.y, reach = a.r + b.r;
    const d2 = dx * dx + dy * dy;
    if (d2 >= reach * reach) continue;
    const d = Math.sqrt(d2) || 1e-4, nx = dx / d, ny = dy / d;
    const ma = massWithCoat(a.coat), mb = massWithCoat(b.coat);
    const lap = reach - d;
    a.x -= nx * lap * mb / (ma + mb); a.y -= ny * lap * mb / (ma + mb);
    b.x += nx * lap * ma / (ma + mb); b.y += ny * lap * ma / (ma + mb);
    const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (closing <= 0) continue;
    // Packed ice is a cushion: a fat stone soaks up the first knock and loses its coat instead of leaving.
    const bounce = BOUNCE - CUSHION * Math.min(1, a.coat + b.coat);
    const impulse = (1 + bounce) * closing / (1 / ma + 1 / mb);
    a.vx -= impulse / ma * nx; a.vy -= impulse / ma * ny;
    b.vx += impulse / mb * nx; b.vy += impulse / mb * ny;
    a.moving = b.moving = true;
    const armour = Math.min(1, b.coat / 0.8) * SOAK, plate = Math.min(1, a.coat / 0.8) * SOAK;
    b.vx *= 1 - armour; b.vy *= 1 - armour;
    a.vx *= 1 - plate * 0.4; a.vy *= 1 - plate * 0.4;
    const wide = [a.r, b.r];
    const shed = crackCoat(world.ice, a, closing) + crackCoat(world.ice, b, closing);
    world.knocks.push({ x: a.x + nx * a.r, y: a.y + ny * a.r, speed: closing, shed, pair: [a, b], wide });
  }
}

/** A hard knock takes about half the coat off; a freeze barely dusts it. */
function crackCoat(ice, stone, closing) {
  const lost = stone.coat * Math.min(MOST_AT_ONCE, Math.max(0, closing - 0.08) * CRACK_PER_SPEED);
  if (lost < 0.004) return 0;
  const reach = stone.r;
  setCoat(stone, stone.coat - lost);
  for (let k = 0; k < 28; k++) {
    const t = k * 2.399, out = reach * (0.75 + 0.75 * ((k * 0.618) % 1));
    for (let q = 0; q < 4; q++) addDepth(ice, stone.x + Math.cos(t) * out + (q & 1) * 0.04, stone.y + Math.sin(t) * out + (q >> 1) * 0.04, lost * 0.9);
  }
  return lost;
}
