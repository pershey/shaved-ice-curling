// The stone is running. Hold to sweep, move the mouse across its line to choose which half of its path is cleared.
import { allAtRest, copyStone, tick, TICK } from '../stones/run-to-rest.js';
import { release } from '../shot/aim-at-a-mark.js';
import { foresee } from '../shot/slim-or-fat-call.js';
import { lookAhead } from '../shot/where-it-will-stop.js';
import { newRivalSweepers, rivalBrush } from '../rivals/sweep-for-the-mark.js';
import { guardsUnderRule } from '../rules/free-guard-rule.js';
import { NEAR_HOG } from '../rules/sheet-lines.js';
import { BRUSH_REACH } from '../ice/sweep-cuts-a-lane.js';
import { TEAMS } from '../view/teams.js';

const PUFF_A_SECOND = 0.1;
const LOOK_EVERY = 0.13;
const HAND_STILL = 26, BOTH_SIDES = 0.4;

export function throwStone(g, thrown) {
  const { turn, world } = g;
  turn.thrown = thrown;
  turn.ghost = foresee(world, turn.stone, { ...thrown, slim: false, half: 0 });
  turn.before = world.stones.map(copyStone);
  turn.safe = guardsUnderRule(world.stones, turn.team, g.match.stoneNo);
  world.knocks = [];
  world.gone = [];
  release(turn.stone, thrown.speed, thrown.angle, thrown.spin);
  world.stones.push(turn.stone);
  g.go('run');
}

export const sweepItHome = {
  enter(g) {
    const { turn } = g;
    Object.assign(turn, { puff: 1, offset: null, sweptFor: 0, clock: 0, sinceLook: 1, knocked: false, cracked: [], trails: new Map(), steering: false, handAt: null });
    turn.crew = g.sides[turn.team].skip ? newRivalSweepers(turn.call) : null;
    g.hint = turn.crew ? '' : 'Hold to sweep. Mouse above the stone clears its upper half, and the ice left below drags it down. Shift hurries.';
    g.sound.slideOff();
  },

  step(g, dt, input) {
    const { turn, world } = g, stone = turn.stone;
    turn.handAt ||= { px: input.px, py: input.py };
    const hurry = input.down.has('ShiftLeft') || input.down.has('ShiftRight') ? 3 : turn.crew ? 1.3 : 1;
    turn.clock = Math.min(0.12, turn.clock + dt * hurry);
    while (turn.clock >= TICK) {
      turn.clock -= TICK;
      turn.offset = this.brush(g, input);
      const swept = turn.offset;
      const cleared = tick(world, stone, () => swept);
      if (turn.knocked) this.trail(g);
      if (swept !== null && stone.moving) {
        g.surface.brushed.scrub(stone, swept, TICK);
        turn.sweptFor += TICK;
        if (!turn.crew) turn.puff = Math.max(0, turn.puff - PUFF_A_SECOND * TICK);
        const v = Math.hypot(stone.vx, stone.vy) || 1;
        g.spray.brushOff(stone.x + stone.vx / v * (stone.r + 0.35), stone.y + stone.vy / v * (stone.r + 0.35), cleared);
      }
      this.knocks(g);
    }
    const v = Math.hypot(stone.vx, stone.vy);
    g.sound.slide(v, stone.depth, turn.offset !== null && stone.moving);
    g.stage.follow(stone.moving && !turn.knocked ? stone : null);

    turn.sinceLook += dt;
    if (turn.sinceLook > LOOK_EVERY && stone.moving && stone.x > NEAR_HOG) {
      turn.sinceLook = 0;
      turn.ahead = turn.knocked ? null : lookAhead(world, stone, turn.offset === null ? turn.call.half || 0 : turn.offset);
    }
    if (allAtRest(world)) {
      turn.ahead = null;
      g.sound.slideOff();
      g.go('rest');
    }
  },

  /** Where the brush is, in metres across the stone's path, or null with brooms up. */
  brush(g, input) {
    const { turn } = g, stone = turn.stone;
    if (!stone.moving || stone.x < NEAR_HOG - 0.8 || turn.knocked) return null;
    if (turn.crew) return rivalBrush(turn.crew, g.world, stone, TICK);
    const up = input.down.has('KeyW') || input.down.has('ArrowUp'), low = input.down.has('KeyS') || input.down.has('ArrowDown');
    if (!(input.hold || up || low) || turn.puff <= 0) return null;
    if (up !== low) return up ? -BRUSH_REACH : BRUSH_REACH;
    // The mouse still rests on the called mark after a throw: until it moves, holding sweeps the way it was called.
    if (Math.hypot(input.px - turn.handAt.px, input.py - turn.handAt.py) > HAND_STILL) turn.steering = true;
    if (!turn.steering) return turn.call.half || 0;
    const across = input.spot.y - stone.y;
    if (Math.abs(across) < BOTH_SIDES) return 0;
    return Math.sign(across) * BRUSH_REACH * Math.min(1, (Math.abs(across) - BOTH_SIDES) * 3);
  },

  /** The road every struck stone takes, kept so the picture can show it after the stones have stopped. */
  trail({ world, turn }) {
    for (const s of [...world.stones, ...world.gone.map((k) => k.stone)]) {
      if (s === turn.stone) continue;
      const old = turn.before.find((b) => b.id === s.id);
      if (!turn.trails.has(s.id)) turn.trails.set(s.id, { stone: s, line: old ? [old.x, old.y, old.r] : [] });
      const { line } = turn.trails.get(s.id), n = line.length;
      if (!n || Math.hypot(s.x - line[n - 3], s.y - line[n - 2]) > 0.06) line.push(s.x, s.y, s.r);
    }
  },

  knocks(g) {
    const { world, turn } = g;
    for (const k of world.knocks) {
      if (!turn.knocked) { turn.knocked = true; turn.ahead = null; }
      if (k.speed < 0.05) continue;
      k.pair.forEach((stone, i) => {
        if (k.wide[i] - stone.r > 0.05 && !turn.cracked.some((c) => c.stone === stone)) turn.cracked.push({ stone, was: k.wide[i] });
      });
      g.spray.burst(k, TEAMS[turn.team].colour);
      g.sound.clack(k.speed, k.shed);
      g.stage.look.shake = Math.max(g.stage.look.shake, k.speed * 0.8);
      if (k.speed > 0.9) g.boardwalk.cheer(Math.min(1, k.speed * 0.5));
    }
    world.knocks = [];
  },
};
