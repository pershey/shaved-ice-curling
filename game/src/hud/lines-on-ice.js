// Everything chalked over the ice: the three called lines, where the stone would stop swept or left, the tape at the count.
import { sheetToScreen } from '../view/stage.js';
import { TEAMS } from '../view/teams.js';
import { whatItScores } from '../rules/what-it-would-score.js';
import { countHouse } from '../rules/count-the-house.js';
import { TEE } from '../rules/sheet-lines.js';
import { isLastStone } from '../rules/hammer-or-scoop.js';
import { SCOOP_RADIUS } from '../ice/scoop-of-ice.js';

const SWEEP = '#0f7fc4', LEAVE = '#d2601a', HOOK = '#7a34c4';

export function buildChalk(canvas, stage) {
  const c = canvas.getContext('2d');
  let u = 1, pinned = [];
  const at = (x, y, up = 0.05) => sheetToScreen(stage, x, y, up);

  function path(points, colour, wide, dash = []) {
    if (points.length < 6) return;
    c.beginPath();
    for (let i = 0; i < points.length; i += 3) { const [px, py] = at(points[i], points[i + 1]); if (i) c.lineTo(px, py); else c.moveTo(px, py); }
    c.lineCap = c.lineJoin = 'round';
    c.setLineDash([]);
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = (wide + 4) * u;
    if (!dash.length) c.stroke();
    c.setLineDash(dash.map((d) => d * u));
    c.strokeStyle = colour; c.lineWidth = wide * u; c.stroke();
    c.setLineDash([]);
  }
  function ring(x, y, r, colour, wide, dash = [], fill = null) {
    const [px, py] = at(x, y), [ex] = at(x + r, y), [, ey] = at(x, y + r);
    c.beginPath(); c.ellipse(px, py, Math.abs(ex - px), Math.abs(ey - py), 0, 0, 7);
    if (fill) { c.fillStyle = fill; c.fill(); }
    c.setLineDash([]); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = (wide + 4) * u; c.stroke();
    c.setLineDash(dash.map((d) => d * u)); c.strokeStyle = colour; c.lineWidth = wide * u; c.stroke(); c.setLineDash([]);
  }
  function keepClear(x, y, r) {
    const [px, py] = at(x, y), wide = Math.abs(at(x + r, y)[0] - px);
    pinned.push({ x: px - wide, y: py - wide, w: wide * 2, h: wide * 2 });
  }
  /** A paper tag with a stalk, kept inside the picture and off the tags already pinned this frame. */
  function tag(x, y, words, colour, dx = 0, dy = -70, big = 21) {
    const [px, py] = at(x, y);
    if (px < 0 || px > canvas.width) return;
    c.font =`700 ${big * u}px "Trebuchet MS", sans-serif`;
    const lines = words.filter(Boolean), w = Math.max(...lines.map((l) => c.measureText(l).width)) + 24 * u, h = (lines.length * (big + 4) + 12) * u;
    const spot = (kx, ky) => ({ x: Math.max(8 * u, Math.min(canvas.width - w - 8 * u, px + kx * u - w / 2)), y: Math.max(146 * u, Math.min(canvas.height - 180 * u, py + ky * u - h / 2)), w, h });
    const clear = (a) => pinned.every((b) => a.x > b.x + b.w + 6 * u || b.x > a.x + a.w + 6 * u || a.y > b.y + b.h + 6 * u || b.y > a.y + a.h + 6 * u);
    const tries = [[dx, dy], [dx, -dy], [dx + 190, dy], [dx - 190, dy], [dx + 190, -dy], [dx - 190, -dy], [dx, dy * 1.8], [dx, -dy * 1.8], [dx + 210, 0], [dx - 210, 0], [dx + 120, dy * 1.5], [dx - 120, dy * 1.5], [dx + 120, -dy * 1.5], [dx - 120, -dy * 1.5], [dx, dy * 2.4], [dx, -dy * 2.4]].map(([kx, ky]) => spot(kx, ky));
    const box = tries.find(clear) || tries[0], bx = box.x, by = box.y;
    pinned.push(box);
    c.strokeStyle = colour; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(px, py); c.lineTo(bx + w / 2, by + h / 2); c.stroke();
    c.fillStyle = colour; c.beginPath(); c.roundRect(bx, by, w, h, 10 * u); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3 * u; c.stroke();
    c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'center';
    lines.forEach((l, i) => c.fillText(l, bx + w / 2, by + ((big + 17) / 2 + i * (big + 4)) * u));
  }

  /** A struck stone's road with a head on it, stopped short of the stone itself. */
  function arrow(line, colour, short) {
    const n = line.length, ex = line[n - 3], ey = line[n - 2];
    let cut = n;
    while (cut > 6 && Math.hypot(line[cut - 3] - ex, line[cut - 2] - ey) < short + 0.05) cut -= 3;
    path(line.slice(0, cut), colour, 7);
    const [ax, ay] = at(line[Math.max(0, cut - 12)], line[Math.max(1, cut - 11)]), [bx, by] = at(line[cut - 3], line[cut - 2]);
    const turned = Math.atan2(by - ay, bx - ax), size = 17 * u;
    c.beginPath();
    c.moveTo(bx + Math.cos(turned) * size, by + Math.sin(turned) * size);
    for (const side of [2.4, -2.4]) c.lineTo(bx + Math.cos(turned + side) * size, by + Math.sin(turned + side) * size);
    c.closePath();
    c.strokeStyle = '#fff'; c.lineWidth = 4 * u; c.stroke();
    c.fillStyle = colour; c.fill();
  }

  /** After a knock: where each stone was, how far it went, and what the hit did to its coat. */
  function knocks(g) {
    const { turn } = g;
    if (!turn.knocked) return;
    const cracked = turn.cracked || [], out = (g.world.gone || []).map((k) => k.stone);
    for (const { stone, line } of turn.trails?.values() || []) {
      const old = turn.before.find((b) => b.id === stone.id), gone = out.includes(stone);
      if (!old || Math.hypot(stone.x - old.x, stone.y - old.y) < 0.3) continue;
      const colour = TEAMS[stone.team].dark;
      ring(old.x, old.y, old.r, colour, 4, [7, 8], 'rgba(255,255,255,.25)');
      arrow(line, colour, gone ? 0 : stone.r);
      if (gone) tag(stone.x, stone.y, ['OUT'], colour, 0, stone.y > 0 ? -40 : 40, 26);
    }
    for (const { stone, was } of cracked) {
      if (out.includes(stone)) continue;
      const old = turn.before.find((b) => b.id === stone.id), went = old ? Math.hypot(stone.x - old.x, stone.y - old.y) : 0;
      tag(stone.x, stone.y, [went > 0.45 ? `KNOCKED ${went.toFixed(1)} m` : 'COAT CRACKED', `${Math.round(was * 200)} cm down to ${Math.round(stone.r * 200)}`], TEAMS[stone.team].dark, 90, stone.y > 0 ? 120 : -120);
    }
  }

  /** What a forecast is worth in two words: points if it counts, otherwise how far from the button it dies. */
  const ending = (g, s) => (g.match && (isLastStone(g.match.stoneNo, g.match.stonesAnEnd) || s.lies > 0 || s.x >= TEE - 1.83) ? whatItScores(g.match, g.turn.team, s.lies, TEAMS.map((t) => t.name)).words : `${(TEE - s.x).toFixed(1)} m short`);

  /** Whose heap that is, for as long as a stone has to get past it. */
  function heapTag(heap) {
    if (heap) tag(heap.x, heap.y, [`${TEAMS[heap.team].name}'S SCOOP`, 'draws die in it'], TEAMS[heap.team].dark, -30, 104);
  }

  /** A number on every stone that would count if the end stopped now. */
  function countNow(g) {
    countHouse(g.world.stones).counting.forEach((s, i) => {
      const [px, py] = at(s.x, s.y, 0.2), r = Math.abs(at(s.x + 0.2, s.y)[0] - px), cx = px + r * 0.85, cy = py - r * 0.85;
      c.beginPath(); c.arc(cx, cy, 13 * u, 0, 7); c.fillStyle = TEAMS[s.team].dark; c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3 * u; c.stroke();
      c.fillStyle = '#fff'; c.font = `700 ${18 * u}px "Trebuchet MS", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(i + 1, cx, cy + u);
    });
  }

  const parts = {
    scoop({ turn }) {
      if (!turn.scoop) return;
      ring(turn.scoop.x, turn.scoop.y, SCOOP_RADIUS, TEAMS[turn.team].colour, 5, [], 'rgba(255,255,255,.55)');
      tag(turn.scoop.x, turn.scoop.y, [`${TEAMS[turn.team].name}'S SCOOP`, 'one heap, anywhere'], TEAMS[turn.team].dark, 0, 96);
    },
    call(g) {
      const { turn } = g;
      countNow(g);
      if (!turn.prices) return;
      const { slim, hook, fat } = turn.prices;
      for (const [p, on, colour, words] of [[slim, turn.way === 'slim', SWEEP, 'SWEEP IT'], [hook, turn.way === 'hook', HOOK, 'HOOK IT'], [fat, turn.way === 'fat', LEAVE, 'LEAVE IT']].sort((a, b) => a[1] - b[1])) {
        if (!p) continue;
        path(p.line, colour, on ? 6 : 3, on ? [] : [4, 12]);
        if (!p.lost) ring(p.rest.x, p.rest.y, p.rest.r, colour, on ? 5 : 3, on ? [] : [8, 8], on ? 'rgba(255,255,255,.4)' : null);
        if (on && !p.lost && p.lies) tag(p.rest.x, p.rest.y, [words, ending(g, { ...p.rest, lies: p.lies })], colour, 70, p.rest.y > 0 ? 96 : -96);
      }
      heapTag(g.scooped);
      for (const s of g.world.stones) if (turn.safe && turn.safe.includes(s.id)) {
        ring(s.x, s.y, s.r + 0.07, '#5b6673', 4, [4, 9]);
        if (slim?.undone || hook?.undone || fat?.undone) tag(s.x, s.y, ['PROTECTED', 'until stone six'], '#5b6673', 0, s.y > 0 ? 88 : -88);
      }
      if (turn.mark) {
        const [px, py] = at(turn.mark.x, turn.mark.y);
        c.strokeStyle = '#243447'; c.lineWidth = 4 * u;
        c.beginPath(); c.moveTo(px - 13 * u, py); c.lineTo(px + 13 * u, py); c.moveTo(px, py - 13 * u); c.lineTo(px, py + 13 * u); c.stroke();
      }
    },
    load(g) { parts.call(g); },
    run(g) {
      const { turn } = g, { ahead, stone } = turn;
      knocks(g);
      if (!ahead) return;
      countNow(g);
      const sweeping = turn.offset !== null;
      path(ahead.left.line, LEAVE, sweeping ? 5 : 7, [5, 13]);
      path(ahead.swept.line, SWEEP, sweeping ? 9 : 5, [6, 15]);
      const { left, swept } = ahead;
      // Keep both tags off the road the stone is about to take and off the places it may stop.
      for (const way of [swept, left]) {
        for (let i = 0; i < way.line.length; i += 24) keepClear(way.line[i], way.line[i + 1], 0.12);
        keepClear(way.x, way.y, way.r + 0.05);
      }
      for (const side of [-0.95, 0.95]) keepClear(stone.x + 0.65, stone.y + side, 0.28);
      if (!left.out) {
        ring(left.x, left.y, left.r, LEAVE, 4, [8, 8], 'rgba(255,240,220,.35)');
        const dies = g.scooped && Math.hypot(left.x - g.scooped.x, left.y - g.scooped.y) < SCOOP_RADIUS + 0.1;
        tag(left.x, left.y, [dies ? 'LEAVE IT: dies in the scoop' : 'LEAVE IT:', ending(g, left)], LEAVE, -30, left.y > 0 ? 124 : -124, 27);
      }
      if (!swept.out) {
        ring(swept.x, swept.y, swept.r, SWEEP, 5, [], 'rgba(220,245,255,.45)');
        tag(swept.x, swept.y, ['SWEEP IT:', ending(g, swept)], SWEEP, 60, swept.y > 0 ? 124 : -124, 27);
      }
      if (g.scooped && stone.x < g.scooped.x && !(!left.out && Math.hypot(left.x - g.scooped.x, left.y - g.scooped.y) < SCOOP_RADIUS + 0.1)) heapTag(g.scooped);
    },
    rest(g) {
      const { turn } = g, { ghost, stone, report } = turn;
      knocks(g);
      if (ghost && !turn.knocked && !ghost.lost && turn.sweptFor > 0.6 && report.set && Math.hypot(ghost.rest.x - stone.x, ghost.rest.y - stone.y) > 0.4) {
        ring(ghost.rest.x, ghost.rest.y, ghost.rest.r, LEAVE, 4, [8, 8], 'rgba(255,240,220,.4)');
        tag(ghost.rest.x, ghost.rest.y, ['UNSWEPT, IT STOPS HERE', `${Math.round(ghost.rest.r * 200)} cm wide`], LEAVE, 0, ghost.rest.y > 0 ? 104 : -104);
      }
      if (report.cm && !report.line) tag(stone.x, stone.y, [`${report.cm} cm, ${report.kg} kg`, report.weight], TEAMS[turn.team].dark, 80, stone.y > 0 ? 84 : -84);
    },
    count({ turn }) {
      const [bx, by] = at(TEE, 0, 0.16);
      turn.tapes.forEach((t, i) => {
        const { stone, cm, counts } = t, colour = counts ? TEAMS[stone.team].dark : '#5b6673';
        // The tape runs to the near edge of the stone, which is what gets measured.
        const far = Math.hypot(stone.x - TEE, stone.y), reach = Math.max(0, 1 - stone.r / (far || 1));
        const [px, py] = at(TEE + (stone.x - TEE) * reach, stone.y * reach, 0.16);
        c.strokeStyle = '#243447'; c.lineWidth = 9 * u; c.beginPath(); c.moveTo(bx, by); c.lineTo(px, py); c.stroke();
        c.strokeStyle = '#ffe14d'; c.lineWidth = 5 * u; c.stroke();
        ring(stone.x, stone.y, stone.r + 0.05, colour, 5);
        const out = stone.y >= 0 ? 1 : -1;
        tag(stone.x, stone.y, [counts ? `${i + 1}: ${cm} cm to button` : `${cm} cm, no count`], colour, (stone.x - TEE) * 60, out * 76);
      });
    },
  };

  return (g) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    u = Math.min(w / 1280, h / 800);
    c.clearRect(0, 0, w, h);
    pinned = [];
    // No tag may sit on the skip's shout or hide a stone.
    if (g.phase === 'call' || g.phase === 'load') pinned.push({ x: 0, y: 230 * u, w: 380 * u, h: 380 * u });
    if (g.phase === 'run') pinned.push({ x: 40 * u, y: 146 * u, w: 420 * u, h: 112 * u });
    for (const s of g.world?.stones || []) keepClear(s.x, s.y, s.r);
    if (g.phase && g.turn && parts[g.phase]) parts[g.phase](g);
  };
}
