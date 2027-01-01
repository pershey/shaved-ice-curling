// Keeps one model per stone in play, lets coats swell and burst smoothly, and slides dead stones off the picture.
import { buildStoneModel, poseStone } from './stone-model.js';

export function buildStonesOnSheet(stage) {
  const models = new Map();
  const drop = (id) => { stage.scene.remove(models.get(id).all); models.delete(id); };
  return {
    show(world, dt) {
      const live = new Set();
      for (const s of world.stones) {
        live.add(s.id);
        let m = models.get(s.id);
        if (!m) {
          m = buildStoneModel(s, stage.sky);
          m.r = s.r;
          models.set(s.id, m);
          stage.scene.add(m.all);
        }
        m.r += (s.r - m.r) * Math.min(1, dt * (s.r < m.r ? 22 : 12));
        m.leaving = 0;
        poseStone(m, s, m.r);
      }
      for (const [id, m] of models) {
        if (live.has(id)) continue;
        m.leaving += dt;
        m.all.position.y -= dt * 0.9;
        m.all.scale.setScalar(Math.max(0.01, 1 - m.leaving * 2.5));
        if (m.leaving > 0.4) drop(id);
      }
    },
    clear() { for (const id of [...models.keys()]) drop(id); },
  };
}
