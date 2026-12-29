// Two sweepers run beside each stone and scrub where the brush really is; the skip waits by the house with a target broom.
import { TEAMS } from './teams.js';
import { buildPerson, reachWithBroom } from './people.js';
import { TEE } from '../rules/sheet-lines.js';

export function buildSweepers(stage) {
  const crews = TEAMS.map((t) => [0, 1].map(() => buildPerson(t.colour, t.dark, true)));
  const skips = TEAMS.map((t) => buildPerson(t.colour, t.dark, true));
  for (const p of [...crews.flat(), ...skips]) stage.scene.add(p.all);
  let beat = 0;

  return {
    /** offset null means brooms up. */
    show(team, stone, offset, mark, dt) {
      beat += dt * 17;
      crews.forEach((crew, t) => crew.forEach((p, i) => {
        const on = stone && t === team;
        p.all.visible = Boolean(on);
        if (!on) return;
        const v = Math.hypot(stone.vx, stone.vy) || 1, dx = stone.vx / v || 1, dz = stone.vy / v || 0;
        const side = i ? 1 : -1, ahead = stone.r + 0.3 + i * 0.2;
        const busy = offset !== null && stone.moving;
        const scrub = busy ? Math.sin(beat + i * Math.PI) * 0.13 : side * 0.32;
        const at = (busy ? offset : 0) + scrub;
        const bx = stone.x + dx * ahead - dz * at, bz = stone.y + dz * ahead + dx * at;
        const out = side * (stone.r + 0.62);
        reachWithBroom(p, stone.x + dx * (ahead + 0.12) - dz * out, stone.y + dz * (ahead + 0.12) + dx * out, bx, bz);
        p.broom.position.y = busy ? 0.4 : 0.5;
      }));
      skips.forEach((p, t) => {
        const calling = mark && t === team && !stone;
        const homeX = TEE + 2.35, homeZ = t ? 1.7 : -1.7;
        p.all.visible = !calling || mark.x > 0;
        if (calling) reachWithBroom(p, Math.min(mark.x + 0.75, TEE + 2.4), mark.y + (mark.y > 0 ? -0.35 : 0.35), mark.x, mark.y);
        else reachWithBroom(p, homeX, homeZ, homeX - 0.55, homeZ * 0.8);
      });
    },
  };
}
