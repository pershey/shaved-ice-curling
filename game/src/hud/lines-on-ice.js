// Everything chalked over the ice: the three called lines, where the stone would stop swept or left, the tape at the count.
import { sheetToScreen } from '../view/stage.js';
import { TEAMS } from '../view/teams.js';
import { TEE } from '../rules/sheet-lines.js';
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
  /** A paper tag with a stalk, kept inside the picture and off the tags already pinned this frame. */
  function tag(x, y, words, colour, dx = 0, dy = -70) {
    const [px, py] = at(x, y);
    if (px < 0 || px > canvas.width) return;
    c.font =`700 ${21 * u}px "Trebuchet MS", sans-serif`;
    const lines = words.filter(Boolean), w = Math.max(...lines.map((l) => c.measureText(l).width)) + 24 * u, h = (lines.length * 25 + 12) * u;
    const spot = (kx, ky) => ({ x: Math.max(8 * u, Math.min(canvas.width - w - 8 * u, px + kx * u - w / 2)), y: Math.max(128 * u, Math.min(canvas.height - 180 * u, py + ky * u - h / 2)), w, h });
    const clear = (a) => pinned.every((b) => a.x > b.x + b.w + 6 * u || b.x > a.x + a.w + 6 * u || a.y > b.y + b.h + 6 * u || b.y > a.y + a.h + 6 * u);
    const tries = [[dx, dy], [dx, -dy], [dx + 190, dy], [dx - 190, dy], [dx + 190, -dy], [dx - 190, -dy], [dx, dy * 1.8], [dx, -dy * 1.8]].map(([kx, ky]) => spot(kx, ky));
    const box = tries.find(clear) || tries[0], bx = box.x, by = box.y;
    pinned.push(box);
    c.strokeStyle = colour; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(px, py); c.lineTo(bx + w / 2, by + h / 2); c.stroke();
    c.fillStyle = colour; c.beginPath(); c.roundRect(bx, by, w, h, 10 * u); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3 * u; c.stroke();
    c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'center';
    lines.forEach((l, i) => c.fillText(l, bx + w / 2, by + (19 + i * 25) * u));
  }

  /** After a knock: where each stone was, how far it went, and what the hit did to its coat. */
  function knocks(turn) {
    if (!turn.knocked) return;
    const cracked = turn.cracked || [];
    for (const { stone, was } of cracked) {
      const old = turn.before.find((b) => b.id === stone.id), went = old ? Math.hypot(stone.x - old.x, stone.y - old.y) : 0;
      if (went > 0.45) {
        const colour = TEAMS[stone.team].dark, reach = 1 - stone.r / went;
        ring(old.x, old.y, was, colour, 4, [7, 8], 'rgba(255,255,255,.25)');
        path([old.x, old.y, 0, old.x + (stone.x - old.x) * reach, old.y + (stone.y - old.y) * reach, 0], colour, 6);
      }
      tag(stone.x, stone.y, [went > 0.45 ? `KNOCKED ${went.toFixed(1)} m` : 'COAT CRACKED', `${Math.round(was * 200)} cm down to ${Math.round(stone.r * 200)}`], TEAMS[stone.team].dark, 90, stone.y > 0 ? 120 : -120);
    }
  }

  /** What a forecast is worth in two words: points if it counts, otherwise how far from the button it dies. */
  const ending = (s) => (s.lies > 0 ? `counts ${s.lies}` : s.x < TEE - 1.83 ? `${(TEE - s.x).toFixed(1)} m short` : `they count ${-s.lies}`);

  /** Whose heap that is, for as long as a stone has to get past it. */
  function heapTag(heap) {
    if (heap) tag(heap.x, heap.y, [`${TEAMS[heap.team].name}'S SCOOP`], TEAMS[heap.team].dark, -40, heap.y > 0 ? 88 : -88);
  }

  const parts = {
    scoop({ turn }) {
      if (!turn.scoop) return;
      ring(turn.scoop.x, turn.scoop.y, SCOOP_RADIUS, TEAMS[turn.team].colour, 5, [], 'rgba(255,255,255,.55)');
      tag(turn.scoop.x, turn.scoop.y, [`${TEAMS[turn.team].name}'S SCOOP`, 'one heap, anywhere'], TEAMS[turn.team].dark, 0, 96);
    },
    call(g) {
      const { turn } = g;
      if (!turn.prices) return;
      const { slim, hook, fat } = turn.prices;
      for (const [p, on, colour, words] of [[slim, turn.way === 'slim', SWEEP, 'SWEEP IT'], [hook, turn.way === 'hook', HOOK, 'HOOK IT'], [fat, turn.way === 'fat', LEAVE, 'LEAVE IT']].sort((a, b) => a[1] - b[1])) {
        if (!p) continue;
        path(p.line, colour, on ? 6 : 3, on ? [] : [4, 12]);
        if (!p.lost) ring(p.rest.x, p.rest.y, p.rest.r, colour, on ? 5 : 3, on ? [] : [8, 8], on ? 'rgba(255,255,255,.4)' : null);
        if (on && !p.lost && p.lies) tag(p.rest.x, p.rest.y, [words, ending({ ...p.rest, lies: p.lies })], colour, 70, p.rest.y > 0 ? 96 : -96);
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
      knocks(turn);
      if (!ahead) return;
      const sweeping = turn.offset !== null;
      path(ahead.left.line, LEAVE, sweeping ? 5 : 7, [5, 13]);
      path(ahead.swept.line, SWEEP, sweeping ? 7 : 5, [5, 13]);
      const { left, swept } = ahead;
      if (!left.out) {
        ring(left.x, left.y, left.r, LEAVE, 4, [8, 8], 'rgba(255,240,220,.35)');
        tag(left.x, left.y, [`LEFT: ${ending(left)}`], LEAVE, -30, left.y > 0 ? 104 : -104);
      }
      if (!swept.out) {
        ring(swept.x, swept.y, swept.r, SWEEP, 5, [], 'rgba(220,245,255,.45)');
        tag(swept.x, swept.y, [`SWEPT: ${ending(swept)}`], SWEEP, 60, swept.y > 0 ? 92 : -92);
      }
      if (g.scooped && stone.x < g.scooped.x) heapTag(g.scooped);
    },
    rest({ turn }) {
      const { ghost, stone, report } = turn;
      knocks(turn);
      if (ghost && !ghost.lost && turn.sweptFor > 0.6 && report.set && Math.hypot(ghost.rest.x - stone.x, ghost.rest.y - stone.y) > 0.4) {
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
    if (g.phase && g.turn && parts[g.phase]) parts[g.phase](g);
  };
}
