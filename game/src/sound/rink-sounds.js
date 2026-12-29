// Every sound is made here with Web Audio: granite on ice, brushes, cracking coats, the crank and a clapping boardwalk.
import { startTune } from './wind-chime-tune.js';

export function buildSounds(loud) {
  let ctx = null, out = null, noise = null, rumble = null, brush = null, tune = null, strainAt = 0;

  function wake() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    out = ctx.createGain();
    out.gain.value = loud ? 0.8 : 0;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    rumble = hiss('lowpass', 240, 0.9);
    brush = hiss('bandpass', 2900, 0.8);
    tune = startTune(ctx, out);
  }
  function hiss(type, freq, q) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noise; src.loop = true;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.value = 0;
    src.connect(f).connect(g).connect(out);
    src.start();
    return { f, g };
  }
  function puff(type, freq, long, gain, when = 0, q = 1) {
    if (!ctx) return;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + when;
    src.buffer = noise;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + long);
    src.connect(f).connect(g).connect(out);
    src.start(t, Math.random()); src.stop(t + long + 0.02);
  }
  function tone(freq, long, gain, when = 0, type = 'sine', to = freq) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + long);
    o.connect(g).connect(out); o.start(t); o.stop(t + long + 0.02);
  }

  return {
    wake,
    setLoud(on) { if (out) out.gain.value = on ? 0.8 : 0; loud = on; },
    slide(speed, depth, sweeping) {
      if (!ctx) return;
      const t = ctx.currentTime;
      rumble.g.gain.setTargetAtTime(Math.min(0.5, speed * 0.14), t, 0.08);
      rumble.f.frequency.setTargetAtTime(150 + speed * 90 + depth * 260, t, 0.08);
      brush.g.gain.setTargetAtTime(sweeping ? 0.1 + 0.08 * Math.sin(t * 34) : 0, t, 0.02);
    },
    slideOff() { if (ctx) { rumble.g.gain.setTargetAtTime(0, ctx.currentTime, 0.1); brush.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } },
    clack(speed, shed) {
      const g = Math.min(0.9, 0.2 + speed * 0.35);
      tone(840, 0.09, g * 0.6, 0, 'triangle', 420); tone(1730, 0.05, g * 0.35, 0, 'sine', 1200); tone(150, 0.16, g * 0.6, 0, 'sine', 70);
      if (shed > 0.05) { puff('highpass', 1800, 0.3, Math.min(0.6, shed)); puff('bandpass', 700, 0.18, 0.4, 0.03); }
    },
    crunch(size) { puff('bandpass', 900, 0.35, 0.5 * size); puff('highpass', 2500, 0.25, 0.25 * size, 0.05); },
    crank() { for (let i = 0; i < 9; i++) { puff('bandpass', 1500 + (i % 2) * 500, 0.09, 0.22, i * 0.11, 3); tone(300 + (i % 3) * 40, 0.05, 0.05, i * 0.11, 'square'); } },
    strain(level) { if (ctx && ctx.currentTime - strainAt > 0.09) { strainAt = ctx.currentTime; tone(220 + level * 420, 0.06, 0.05, 0, 'triangle'); } },
    tape(n) { tone(660 + n * 110, 0.12, 0.16, 0, 'triangle'); puff('highpass', 4000, 0.12, 0.08); },
    cheer(size) {
      for (let i = 0; i < 26 + size * 12; i++) puff('bandpass', 1000 + Math.random() * 900, 0.05, 0.07 + Math.random() * 0.09, 0.1 + Math.random() * 1.6, 1.4);
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 0.12, i * 0.1, 'triangle'));
    },
    quiet(on) { tune?.duck(on); },
  };
}
