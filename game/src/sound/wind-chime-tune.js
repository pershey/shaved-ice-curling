// A lazy seaside tune on glass chimes and a plucked bass, written as scale steps and played a bar ahead.
const SCALE = [0, 2, 4, 7, 9];
const BASS = [0, 0, 9, 9, 5, 5, 7, 7];
const LINE = [
  [4, null, 2, null, 5, null, 4, 2], [null, 2, null, 0, null, null, 1, null],
  [3, null, 4, null, 6, null, 5, 3], [null, 4, null, null, 2, null, null, null],
  [5, null, 5, 6, 7, null, 5, null], [4, null, null, 3, null, 2, null, null],
  [1, null, 2, null, 4, null, 3, 1], [0, null, null, null, 2, null, null, null],
];
const BEAT = 0.3;

export function startTune(ctx, out) {
  const bus = ctx.createGain();
  bus.gain.value = 0.16;
  bus.connect(out);
  const hz = (semi) => 392 * 2 ** (semi / 12);
  const pluck = (freq, at, long, gain, type) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.006); g.gain.exponentialRampToValueAtTime(0.001, at + long);
    o.connect(g).connect(bus); o.start(at); o.stop(at + long + 0.05);
  };
  let bar = 0, next = ctx.currentTime + 0.4;
  setInterval(() => {
    if (ctx.state !== 'running') { next = ctx.currentTime + 0.2; return; }
    while (next < ctx.currentTime + 1.2) {
      const notes = LINE[bar % LINE.length], root = BASS[bar % BASS.length] - 24;
      pluck(hz(root), next, 0.8, 0.5, 'triangle');
      pluck(hz(root + 7), next + BEAT * 4, 0.6, 0.35, 'triangle');
      notes.forEach((n, i) => {
        if (n === null) return;
        const f = hz(SCALE[n % 5] + 12 * Math.floor(n / 5) + 12);
        pluck(f, next + i * BEAT, 1.4, 0.24, 'sine');
        pluck(f * 2.76, next + i * BEAT, 0.5, 0.06, 'sine');
      });
      next += BEAT * 8;
      bar++;
    }
  }, 300);
  return { duck(on) { bus.gain.setTargetAtTime(on ? 0.07 : 0.16, ctx.currentTime, 0.4); } };
}
