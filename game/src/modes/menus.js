// Title, stall picker, last-stone list, pause and results. Every screen is one function that fills the paper sheet.
import { STALLS, stallById } from '../places/stalls-table.js';
import { SKIPS, skipById } from '../rivals/skips-table.js';
import { PROBLEMS } from '../problems/last-stone-table.js';
import { TEAMS } from '../view/teams.js';
import { mark, saveProgress } from '../save/keep-progress.js';

const RULE = 'Curling on a giant shaved ice. <b>Sweep a stone and it stays slim and runs far. Leave it alone and it rolls itself fat</b>, up to twice as wide and twice the weight. One side holds the hammer and throws last. The other holds the scoop and tips one heap of ice wherever it wants a wall: a draw dies in it, and no knock can clear it away.';

export function buildMenus(box, g, progress, startProblem) {
  let back = null;
  const show = (html, acts) => {
    box.innerHTML = `<div class="sheet">${html}</div>`;
    box.classList.add('up');
    box.querySelectorAll('[data-do]').forEach((b) => { b.onclick = () => { g.sound.wake(); acts[b.dataset.do](b.dataset.arg, b); }; });
    box.querySelector('button')?.focus({ preventScroll: true });
  };
  const hide = () => { box.classList.remove('up'); box.innerHTML = ''; };
  const button = (act, arg, big, small = '', cls = '', dots = null) => `<button data-do="${act}" data-arg="${arg}" class="${cls}">${dots ? `<span class="swatch">${dots.map((d) => `<i style="background:${d}"></i>`).join('')}</span>` : ''}${big}${small ? `<small>${small}</small>` : ''}</button>`;
  const lengths = () => [4, 6, 8, 10].map((n) => `<button data-do="ends" data-arg="${n}" class="${progress.ends === n ? 'on' : ''}">${n} ends</button>`).join('') + [4, 8].map((n) => `<button data-do="stones" data-arg="${n}" class="${progress.stones === n ? 'on' : ''}">${n} stones a side</button>`).join('');
  const keep = (key, again) => (v) => { progress[key] = Number(v); saveProgress(progress); again(); };

  const menus = {
    title() {
      g.leave();
      show(`<h1><b>HAMMER</b> &amp; <i>SCOOP</i></h1><p class="rule">${RULE}</p>
        <div class="choices">${button('walk', '', 'The boardwalk', `${progress.stalls.length} of ${STALLS.length} stalls won`)}${button('problems', '', 'Last stones', `${progress.solved.length} of ${PROBLEMS.length} solved`)}${button('friend', '', 'Two players', 'One keyboard, one mouse')}${button('how', '', 'How to play', 'Mouse, keys and the three calls')}</div>
        <div class="foot">${lengths()}<button data-do="loud">${progress.loud ? 'Sound on' : 'Sound off'}</button></div>`, {
        walk: () => menus.stalls(false), friend: () => menus.stalls(true), problems: () => menus.problems(), how: () => menus.how(menus.title),
        ends: keep('ends', menus.title), stones: keep('stones', menus.title),
        loud: () => { progress.loud = !progress.loud; g.sound.setLoud(progress.loud); saveProgress(progress); menus.title(); },
      });
    },

    stalls(friend) {
      const cards = STALLS.map((s, i) => {
        const open = friend || i === 0 || progress.stalls.includes(STALLS[i - 1].id), won = progress.stalls.includes(s.id);
        return button(open ? 'go' : 'shut', s.id, s.name, `${friend ? '' : `${skipById(s.skip).name}${won ? ', beaten' : ''}. `}${s.ice}`, open ? (won ? 'done' : '') : 'shut', s.syrup);
      }).join('');
      show(`<h2>${friend ? 'Pick a sheet for two' : 'Eight stalls, eight skips'}</h2><div class="choices">${cards}</div><div class="foot">${lengths()}<button data-do="title">Back</button></div>`, {
        go: (id) => menus.play(stallById(id), friend), shut: () => {}, title: menus.title,
        ends: keep('ends', () => menus.stalls(friend)), stones: keep('stones', () => menus.stalls(friend)),
      });
    },

    play(stall, friend) {
      hide();
      const skip = SKIPS.find((k) => k.id === stall.skip);
      back = () => menus.play(stall, friend);
      g.start({
        stall, ends: progress.ends, stonesASide: progress.stones,
        sides: [{ name: friend ? 'player one' : 'you' }, friend ? { name: 'player two' } : { name: skip.name, skip }],
        onOver: (r) => {
          if (!friend && r.winner === 0) { mark(progress.stalls, stall.id); saveProgress(progress); }
          menus.result(stall, friend, r);
        },
      });
    },

    result(stall, friend, { winner, score }) {
      const next = STALLS[STALLS.indexOf(stall) + 1];
      const words = friend ? `${TEAMS[winner].name} wins` : winner === 0 ? `You beat ${skipById(stall.skip).name}` : `${skipById(stall.skip).name} keeps the stall`;
      show(`<h2>${words}, ${Math.max(...score)} to ${Math.min(...score)}</h2><p class="rule">${stall.name}. ${winner === 0 && next && !friend ? `The next stall is open: ${next.name}. ${next.ice}` : 'Shake hands, buy a cone, throw again.'}</p>
        <div class="choices two">${button('again', '', 'Play it again')}${winner === 0 && next && !friend ? button('next', next.id, `On to ${next.name}`) : button('title', '', 'Back to the boardwalk')}</div>`, {
        again: () => back(), next: (id) => menus.play(stallById(id), false), title: menus.title,
      });
    },

    problems() {
      const cards = PROBLEMS.map((p, i) => button('go', i, `${i + 1}`, p.name, progress.solved.includes(i) ? 'done' : '')).join('');
      show(`<h2>One stone left. You are Cherry.</h2><div class="choices six">${cards}</div><div class="foot"><button data-do="title">Back</button></div>`, {
        go: (i) => { hide(); startProblem(Number(i)); }, title: menus.title,
      });
    },

    solved(i, won) {
      show(`<h2>${won ? 'Solved' : 'Not this time'}: ${PROBLEMS[i].name}</h2><p class="rule">${won ? `Cherry counts ${PROBLEMS[i].need}.` : PROBLEMS[i].tip}</p>
        <div class="choices two">${button('again', i, won ? 'Throw it again' : 'Try again')}${i + 1 < PROBLEMS.length ? button('again', i + 1, `Next: ${PROBLEMS[i + 1].name}`) : button('list', '', 'All problems')}</div><div class="foot"><button data-do="list">All problems</button></div>`, {
        again: (n) => { hide(); startProblem(Number(n)); }, list: menus.problems,
      });
    },

    how(after) {
      show(`<h2>How to play</h2><p class="rule">${RULE} Stones are measured from their nearest edge, so a fat one reaches further. A hard knock cracks about half its coat off and hardly moves it. The next one does.</p>
        <ul class="keys"><li>Mouse: point at the mark</li><li>F: SWEEP it slim, HOOK it round a guard, or LEAVE it to fatten</li><li>Wheel or 1-4: draw, tap, take-out, peel</li><li>Q / E or right click: turn of the handle</li><li>Hold left button or Space: throw, let go on the mark</li><li>Hold while it runs: sweep</li><li>Mouse above or below the stone, or W / S: sweep one half and it bends to the other</li><li>Shift: hurry. Esc: pause</li></ul>
        <div class="foot"><button data-do="ok">Got it</button></div>`, { ok: after });
    },

    pause() {
      if (!g.phase || g.phase === 'load') return;
      g.held = true;
      const on = () => { g.held = false; hide(); };
      show(`<h2>Paused</h2><div class="choices">${button('on', '', 'Carry on')}${button('how', '', 'How to play')}${button('title', '', 'Leave the sheet')}</div>`, { on, how: () => menus.how(() => menus.pause()), title: () => { g.held = false; menus.title(); } });
    },
    isUp: () => box.classList.contains('up'),
    resume() { g.held = false; hide(); },
  };
  return menus;
}
