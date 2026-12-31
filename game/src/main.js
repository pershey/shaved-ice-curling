// Hammer & Scoop: curling on shaved ice. Puts the rink together and runs the clock.
import { buildMatchDay } from './modes/match-day.js';
import { startLastStone } from './modes/last-stone-day.js';
import { buildMenus } from './modes/menus.js';
import { buildStonesOnSheet } from './view/stones-on-sheet.js';
import { buildScoreboard } from './hud/scoreboard.js';
import { buildShout } from './hud/sweep-shout.js';
import { buildCallCards } from './hud/call-cards.js';
import { buildChalk } from './hud/lines-on-ice.js';
import { buildBanner } from './hud/banner.js';
import { buildStage } from './view/stage.js';
import { buildIceSurface } from './view/ice-surface.js';
import { buildSweepers } from './view/sweepers.js';
import { buildBoardwalk } from './view/boardwalk.js';
import { buildGreatShaver } from './view/great-shaver.js';
import { buildIceSpray } from './view/ice-spray.js';
import { buildSounds } from './sound/rink-sounds.js';
import { readInput } from './input/mouse-and-keys.js';
import { loadProgress } from './save/keep-progress.js';
import { STALLS } from './places/stalls-table.js';
import { shaveFreshSheet } from './ice/shaved-ice-sheet.js';

const el = (id) => document.getElementById(id);
const progress = loadProgress();
const stage = buildStage(el('rink'));
const banner = buildBanner(el('banner'));
const g = buildMatchDay({
  stage, banner, surface: buildIceSurface(stage), models: buildStonesOnSheet(stage), sweepers: buildSweepers(stage),
  boardwalk: buildBoardwalk(stage), shaver: buildGreatShaver(stage), spray: buildIceSpray(stage), sound: buildSounds(progress.loud),
});
const input = readInput(stage, el('rink'));
const menus = buildMenus(el('menu'), g, progress, (n) => startLastStone(g, n, progress, menus.solved));
const scoreboard = buildScoreboard(el('scoreboard')), cards = buildCallCards(el('cards')), chalk = buildChalk(el('chalk'), stage), shout = buildShout(el('shout'));

/** An empty rink behind the title: a fresh sheet at the first stall. */
function idleRink() {
  g.stall = STALLS[0];
  g.dress(g.stall);
  g.freshWorld();
  shaveFreshSheet(g.world.ice, g.stall, 3);
}

function frame(dt) {
  const now = input.read();
  if (now.taps.has('Escape')) { if (menus.isUp()) { if (g.held) menus.resume(); } else menus.pause(); }
  g.step(dt, now);
  g.boardwalk.step(dt);
  g.shaver.step(dt);
  g.spray.step(dt);
  stage.step(dt);
  stage.render();
  scoreboard(g);
  cards(g);
  chalk(g);
  shout(g, dt);
  banner.step();
  input.done();
}

const fit = () => stage.resize(window.innerWidth, window.innerHeight);
window.addEventListener('resize', fit);
fit();
idleRink();
menus.title();

let last = performance.now();
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  frame(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.rink = { g, menus, stage, frame, input, progress };
window.ready = true;
