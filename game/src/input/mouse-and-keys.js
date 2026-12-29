// Mouse and keyboard, read once a frame. Hold means the left button or Space: load a throw, or sweep.
import { screenToSheet } from '../view/stage.js';

export function readInput(stage, canvas) {
  const now = { px: 900, py: 400, spot: { x: 19.4, y: 0 }, hold: false, pressed: false, released: false, taps: new Set(), wheel: 0, down: new Set(), moved: false };
  let button = false, bar = false, armed = false;
  const at = (e) => { now.px = e.clientX; now.py = e.clientY; now.moved = true; };
  canvas.addEventListener('pointermove', at);
  canvas.addEventListener('pointerdown', (e) => {
    at(e);
    if (e.button === 0) { button = true; armed = true; } else if (e.button === 2) now.taps.add('turn');
  });
  window.addEventListener('pointerup', (e) => { if (e.button === 0) button = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { now.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    now.down.add(e.code);
    now.taps.add(e.code);
    if (e.code === 'Space') { bar = true; armed = true; }
  });
  window.addEventListener('keyup', (e) => { now.down.delete(e.code); if (e.code === 'Space') bar = false; });
  window.addEventListener('blur', () => { button = bar = false; now.down.clear(); });

  return {
    now,
    read() {
      now.spot = screenToSheet(stage, now.px, now.py);
      const hold = button || bar;
      now.pressed = armed || (hold && !now.hold);
      now.released = !hold && (now.hold || armed);
      now.hold = hold;
      armed = false;
      return now;
    },
    done() { now.taps.clear(); now.wheel = 0; now.moved = false; },
  };
}
