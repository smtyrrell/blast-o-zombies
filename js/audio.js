// Every sound is made here with Web Audio, so there is nothing to download.
let ctx = null, out = null, tunes = null, on = true, timer = 0, nextBeat = 0, beat = 0, fuzz = null, song = 0, boss = false; const last = {};

export function setSound(v) { on = v; if (out) out.gain.setTargetAtTime(v ? 0.75 : 0, ctx.currentTime, 0.05); }
export function setSong(place, isBoss) { song = place; boss = isBoss; }
/** Call from a tap: phones only allow sound after one. */
export function wake() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); const squash = ctx.createDynamicsCompressor(); squash.threshold.value = -20; squash.ratio.value = 8; squash.connect(ctx.destination);
      out = ctx.createGain(); out.gain.value = on ? 0.75 : 0; out.connect(squash); tunes = ctx.createGain(); tunes.gain.value = 0.26; tunes.connect(out);
      fuzz = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = fuzz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume(); if (!timer) { nextBeat = ctx.currentTime + 0.1; timer = setInterval(music, 90); }
  } catch { ctx = null; }
}
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

function tone(f, { at = 0, len = 0.2, type = 'sine', vol = 0.3, to = 0, bus = out, attack = 0.005 } = {}) {
  if (!ctx) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.05);
}
function hiss({ at = 0, len = 0.3, vol = 0.3, from = 1200, to = 400, q = 1, type = 'bandpass', attack = 0.01, bus = out } = {}) {
  if (!ctx) return; const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = fuzz; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(bus); s.start(t, Math.random()); s.stop(t + len + 0.05);
}
/** A zombie groan: a buzzy voice that slides about. */
function groan(low = 90, len = 0.9, vol = 0.3) {
  if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(low, t); o.frequency.linearRampToValueAtTime(low * 1.35, t + len * 0.35); o.frequency.linearRampToValueAtTime(low * 0.7, t + len);
  f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(350, t); f.frequency.linearRampToValueAtTime(900, t + len * 0.4); f.frequency.linearRampToValueAtTime(280, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + len + 0.05);
}
const often = (key, gap) => { if (!ctx) return true; const t = ctx.currentTime; if (t - (last[key] || -9) < gap) return true; last[key] = t; return false; };
const tada = (notes, gap = 0.08, vol = 0.24) => notes.forEach((f, i) => tone(f, { at: i * gap, len: 0.34, type: 'triangle', vol }));
const PEW = {
  zapper: () => tone(980, { len: 0.09, to: 320, type: 'square', vol: 0.045 }), triple: () => { tone(700, { len: 0.08, to: 1200, type: 'triangle', vol: 0.09 }); tone(900, { at: 0.03, len: 0.07, to: 1500, type: 'triangle', vol: 0.06 }); },
  freeze: () => tone(1900, { len: 0.12, to: 1100, vol: 0.055 }), goo: () => { tone(190, { len: 0.16, to: 420, vol: 0.2 }); hiss({ len: 0.1, from: 700, to: 300, vol: 0.09 }); },
  spinner: () => hiss({ len: 0.05, from: 2600, to: 900, vol: 0.09, q: 2 }), rocket: () => { hiss({ len: 0.35, from: 500, to: 1800, vol: 0.16 }); tone(140, { len: 0.2, to: 60, vol: 0.2 }); },
};
export const sfx = {
  tap: () => tone(560, { len: 0.08, to: 820, vol: 0.16 }), nope: () => { tone(220, { len: 0.14, type: 'triangle' }); tone(170, { at: 0.11, len: 0.2, type: 'triangle' }); },
  buy: () => { tada([660, 880, 1320], 0.06, 0.2); hiss({ len: 0.12, from: 6000, to: 4000, vol: 0.08 }); }, wear: () => { hiss({ len: 0.12, from: 1500, to: 3500, vol: 0.1 }); tone(620, { len: 0.1, to: 930, type: 'triangle', vol: 0.14 }); },
  fire: (gun) => { if (!often('fire', 0.09)) PEW[gun](); },
  splat: () => { if (often('splat', 0.045)) return; const f = 260 + Math.random() * 160; hiss({ len: 0.14, from: 1500, to: 260, vol: 0.24, q: 0.8 }); tone(f, { len: 0.12, to: f * 0.4, vol: 0.2 }); }, boing: () => { if (!often('boing', 0.07)) tone(180, { len: 0.36, to: 760, type: 'triangle', vol: 0.24 }); },
  burst: (gun) => { if (often('burst', 0.09)) return; hiss({ len: gun === 'rocket' ? 0.45 : 0.2, from: gun === 'rocket' ? 900 : 1300, to: 90, vol: gun === 'rocket' ? 0.4 : 0.2, q: 0.5, type: 'lowpass' }); }, coin: () => { if (often('coin', 0.07)) return; tone(1180, { len: 0.07, vol: 0.07, type: 'triangle' }); tone(1570, { at: 0.05, len: 0.12, vol: 0.07, type: 'triangle' }); },
  plus: () => { if (!often('plus', 0.05)) tone(620 + Math.random() * 120, { len: 0.13, to: 1250, type: 'triangle', vol: 0.18 }); }, more: () => tada([523, 659, 784, 1047], 0.05, 0.22), minus: () => { tone(330, { len: 0.3, to: 110, type: 'sawtooth', vol: 0.13 }); },
  gun: () => { tada([392, 523, 659, 784, 1047], 0.06, 0.25); hiss({ len: 0.4, from: 700, to: 4000, vol: 0.12 }); }, smash: () => { hiss({ len: 0.5, from: 1400, to: 90, vol: 0.5, q: 0.4, type: 'lowpass' }); tone(120, { len: 0.3, to: 45, vol: 0.4 }); },
  ouch: () => { if (!often('ouch', 0.1)) { tone(420, { len: 0.16, to: 190, type: 'square', vol: 0.09 }); hiss({ len: 0.1, from: 900, to: 400, vol: 0.18 }); } }, heart: () => { tone(300, { len: 0.5, to: 70, type: 'sawtooth', vol: 0.2 }); hiss({ len: 0.6, from: 2000, to: 120, vol: 0.45, q: 0.5, type: 'lowpass' }); }, heal: () => tada([784, 988, 1175], 0.09),
  shield: () => tone(300, { len: 0.5, to: 1200, vol: 0.2 }), trap: () => { tone(200, { len: 0.25, to: 800, type: 'triangle', vol: 0.25 }); }, robot: () => { for (const [i, f] of [880, 1320, 990, 1760].entries()) tone(f, { at: i * 0.07, len: 0.07, type: 'square', vol: 0.07 }); }, jet: () => { hiss({ len: 1.1, from: 300, to: 2600, vol: 0.4, q: 0.6 }); },
  wave: () => tada([523, 784], 0.1, 0.18), warn: () => { for (let i = 0; i < 3; i++) tone(440, { at: i * 0.28, len: 0.2, to: 415, type: 'sawtooth', vol: 0.12 }); }, groan, roar: () => { groan(58, 1.5, 0.75); hiss({ len: 1.3, from: 500, to: 120, vol: 0.4, q: 0.5 }); }, whoosh: () => hiss({ len: 0.5, from: 400, to: 1500, vol: 0.2 }),
  win: () => { tada([523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.1, 0.27); sfx.smash(); }, over: () => { for (const [i, f] of [392, 370, 349, 262].entries()) tone(f, { at: i * 0.22, len: i === 3 ? 0.8 : 0.24, type: 'triangle', vol: 0.26 }); },
};

// A sneaky, bouncy tune. Each place shifts it up or down, and bosses speed it up.
const BASS = [40, 0, 47, 0, 40, 0, 46, 47, 45, 0, 52, 0, 43, 0, 42, 41], TUNE = [64, 0, 67, 0, 71, 70, 0, 67, 0, 64, 0, 0, 69, 0, 67, 66, 64, 0, 67, 0, 71, 74, 0, 76, 0, 74, 71, 0, 67, 66, 64, 0];
const hz = (m) => 440 * 2 ** ((m - 69) / 12), SHIFT = [0, 5, -2, 3];
function music() {
  if (!ctx || ctx.state !== 'running' || !on) { if (ctx) nextBeat = Math.max(nextBeat, ctx.currentTime + 0.1); return; }
  while (nextBeat < ctx.currentTime + 0.3) {
    const at = nextBeat - ctx.currentTime, up = SHIFT[song] || 0, b = BASS[beat % 16], n = TUNE[beat % 32], part = Math.floor(beat / 64) % 3;
    if (b) tone(hz(b + up), { at, len: 0.24, type: 'triangle', vol: 0.55, bus: tunes }); if (beat % 4 === 0) tone(110, { at, len: 0.12, to: 42, vol: 0.7, bus: tunes }); if (beat % 4 === 2) hiss({ at, len: 0.09, from: 2400, to: 1400, vol: 0.28, bus: tunes }); if (boss || beat % 2) hiss({ at, len: 0.03, from: 8000, to: 6000, vol: 0.13, bus: tunes });
    if (n && (part < 2 || boss)) { tone(hz(n + up + (part ? 12 : 0)), { at, len: 0.2, type: part ? 'triangle' : 'square', vol: part ? 0.24 : 0.09, bus: tunes, attack: 0.01 }); if (boss) tone(hz(n + up - 5), { at, len: 0.16, type: 'square', vol: 0.06, bus: tunes }); }
    beat++; nextBeat += boss ? 0.125 : 0.158;
  }
}
