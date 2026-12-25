// Every character, blaster and prop, built out of simple shapes. +z is the front.
import { BufferAttribute, BufferGeometry, SphereGeometry } from './vendor/three.js';
import { Kit, LEG_L, LEG_R, ARM_L, ARM_R, HEAD, FLAP } from './kit.js';

const PI = Math.PI, INK = '#1c1330';
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export const darker = (c, t = 0.35) => mix(c, '#1a0f38', t), lighter = (c, t = 0.35) => mix(c, '#ffffff', t);

// ---------------------------------------------------------------- blasters
// Held with the grip at 0,0,0, pointing along +z.
const GUNS = {
  zapper(k, c) {
    k.box([0, 0.02, 0.12], [0.17, 0.2, 0.46], c, { round: 0.7, rough: 0.3 }).box([0, -0.12, 0], [0.1, 0.2, 0.12], INK, { round: 0.6 })
      .rod([0, 0.04, 0.32], [0, 0.04, 0.52], 0.065, '#f3f6ff', { rough: 0.25 }).ring([0, 0.04, 0.44], 0.1, 0.03, '#ffd23c', { rough: 0.3 }).ball([0, 0.04, 0.6], 0.085, '#7df3ff', { glow: 1.6 })
      .ball([0, 0.15, 0.08], [0.07, 0.07, 0.12], '#7df3ff', { glow: 0.9 });
  },
  triple(k, c) {
    k.box([0, 0.02, 0.1], [0.34, 0.2, 0.42], c, { round: 0.7, rough: 0.3 }).box([0, -0.12, 0], [0.1, 0.2, 0.12], INK, { round: 0.6 });
    for (const x of [-0.13, 0, 0.13]) k.rod([x, 0.04, 0.28], [x * 1.5, 0.04, 0.56], 0.055, '#fff2d6', { rough: 0.25 }).ball([x * 1.55, 0.04, 0.6], 0.075, ['#ff5da2', '#ffd23c', '#5dff9d'][Math.sign(x) + 1], { glow: 1.2 });
    k.box([0, 0.15, 0.08], [0.2, 0.06, 0.2], '#ffd23c', { rough: 0.3 });
  },
  freeze(k, c) {
    k.box([0, 0.02, 0.06], [0.2, 0.22, 0.4], c, { round: 0.7, rough: 0.3 }).box([0, -0.12, 0], [0.1, 0.2, 0.12], INK, { round: 0.6 }).ball([0, 0.2, 0.02], [0.13, 0.13, 0.17], '#bff4ff', { glow: 0.7, rough: 0.1 })
      .spike([0, 0.04, 0.26], [0, 0.04, 0.6], 0.07, '#ffffff', { r2: 0.17, rough: 0.3 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.spike([Math.cos(a) * 0.14, 0.04 + Math.sin(a) * 0.14, 0.54], [Math.cos(a) * 0.2, 0.04 + Math.sin(a) * 0.2, 0.78], 0.045, '#a5ecff', { glow: 0.6, sides: 5 }); }
  },
  goo(k, c) {
    k.box([0, 0.0, 0.04], [0.2, 0.2, 0.36], c, { round: 0.7, rough: 0.3 }).box([0, -0.12, 0], [0.1, 0.2, 0.12], INK, { round: 0.6 }).ball([0, 0.24, -0.02], [0.17, 0.17, 0.17], '#9dff3c', { glow: 0.6, rough: 0.1 }).ring([0, 0.13, -0.02], 0.12, 0.03, INK, { r: [PI / 2, 0, 0] })
      .spike([0, 0.02, 0.2], [0, 0.02, 0.6], 0.09, '#ff9d1f', { r2: 0.19, rough: 0.35 }).ring([0, 0.02, 0.6], 0.18, 0.04, '#ffd23c', { rough: 0.3 }).ball([0, 0.02, 0.58], [0.15, 0.15, 0.06], '#9dff3c', { glow: 0.9 });
  },
  spinner(k, c) {
    k.box([0, 0.02, 0.0], [0.26, 0.26, 0.34], c, { round: 0.7, rough: 0.3 }).box([0, -0.14, -0.02], [0.1, 0.2, 0.12], INK, { round: 0.6 }).tube([0, 0.02, 0.2], 0.17, 0.06, '#ffd23c', { r: [PI / 2, 0, 0], rough: 0.3 }).tube([0, 0.02, 0.66], 0.16, 0.05, '#ffd23c', { r: [PI / 2, 0, 0], rough: 0.3 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, x = Math.cos(a) * 0.11, y = 0.02 + Math.sin(a) * 0.11; k.rod([x, y, 0.2], [x, y, 0.74], 0.04, '#dfe6f7', { rough: 0.2 }).ball([x, y, 0.79], 0.035, '#ff8a1f', { glow: 1.4 }); }
    k.ball([-0.18, -0.02, 0], [0.1, 0.14, 0.14], '#ff8a1f', { rough: 0.3 });
  },
  rocket(k, c) {
    k.tube([0, 0.1, 0.1], 0.14, 0.92, c, { r: [PI / 2, 0, 0], rough: 0.3 }).ring([0, 0.1, 0.56], 0.15, 0.045, '#ffd23c', { rough: 0.3 }).ring([0, 0.1, -0.36], 0.14, 0.05, INK).box([0, -0.1, 0], [0.1, 0.24, 0.12], INK, { round: 0.6 })
      .spike([0, 0.1, 0.5], [0, 0.1, 0.84], 0.12, '#ff3f4f', { rough: 0.25 }).box([0, 0.29, 0.1], [0.07, 0.1, 0.2], '#7df3ff', { glow: 0.8 });
    for (const s of [-1, 1]) k.box([s * 0.17, 0.1, -0.2], [0.05, 0.16, 0.2], '#ff3f4f', { rough: 0.3 });
  },
};
export const blaster = (id, color = '#ff8a1f', detail = 2) => { const k = new Kit(detail); GUNS[id](k, color); return k.build(); };

// ---------------------------------------------------------------- the hero you build
const HATS_OVER_HAIR = new Set(['none', 'crown', 'phones', 'cat', 'band', 'halo']);
function hair(k, style, c, tucked) {
  const o = { rough: 0.55 };
  if (style === 'bald') return;
  k.dome([0, 1.5, -0.03], [0.475, 0.46, 0.46], c, { ...o, r: [-0.32, 0, 0], cut: 0.55 });
  k.ball([0, 1.42, -0.12], [0.45, 0.36, 0.4], c, o);
  if (style === 'long') { k.box([0, 1.1, -0.27], [0.74, 0.78, 0.28], c, { round: 0.95 }); for (const s of [-1, 1]) k.rod([s * 0.4, 1.45, 0.05], [s * 0.4, 1.02, 0.04], 0.1, c, o); }
  if (style === 'pony') { k.ball([0, 1.62, -0.46], 0.12, '#ff5da2').part(FLAP, 0, 1.62, -0.46, () => k.path([[0, 1.62, -0.5], [0, 1.52, -0.78], [0, 1.18, -0.86], [0, 0.95, -0.76]], [0, 0.16, 0.14, 0.08], c, o)); }
  if (style === 'buns') for (const s of [-1, 1]) k.ball([s * 0.36, 1.86, -0.05], 0.2, c, o);
  if (tucked) return;
  if (style === 'spiky') for (const [a, b, r] of [[[-0.1, 1.8, 0.25], [0.2, 2.02, 0.52], 0.16], [[-0.28, 1.76, 0.2], [-0.25, 1.96, 0.54], 0.15], [[0.26, 1.76, 0.2], [0.54, 1.93, 0.42], 0.15], [[0, 1.86, 0], [-0.03, 2.4, 0.02], 0.23], [[-0.26, 1.8, -0.02], [-0.54, 2.22, -0.05], 0.2], [[0.26, 1.8, -0.02], [0.46, 2.26, -0.08], 0.2], [[-0.36, 1.62, -0.1], [-0.82, 1.88, -0.16], 0.19], [[0.36, 1.62, -0.1], [0.78, 1.92, -0.16], 0.19], [[-0.15, 1.7, -0.28], [-0.3, 2.04, -0.72], 0.2], [[0.15, 1.7, -0.28], [0.3, 2.0, -0.72], 0.2], [[0, 1.5, -0.36], [0, 1.62, -0.84], 0.22]]) k.spike(a, b, r, c, o);
  if (style === 'curly') for (let i = 0; i < 26; i++) { const y = 1 - i / 25 * 1.15, a = i * 2.4, r = Math.sqrt(1 - Math.min(1, y * y)), z = Math.sin(a) * r; if (z > 0.55 && y < 0.55) continue; k.ball([Math.cos(a) * r * 0.45, 1.52 + y * 0.42, z * 0.45 - 0.05], 0.175, i % 3 ? c : lighter(c, 0.1), o); }
  if (style === 'mohawk') for (let i = 0; i < 6; i++) { const a = 0.55 + i * 0.42; k.spike([0, 1.46 + Math.sin(a) * 0.36, Math.cos(a) * 0.4 - 0.02], [0, 1.46 + Math.sin(a) * 0.86, Math.cos(a) * 0.86 - 0.06], 0.13, i % 2 ? c : lighter(c, 0.3), o); }
  if (['short', 'long', 'pony', 'buns'].includes(style)) for (const [x, w] of [[-0.22, 0.17], [0.0, 0.19], [0.22, 0.17]]) k.ball([x, 1.73, 0.3], [w, 0.12, 0.14], c, { ...o, r: [0.5, 0, x * 1.4] });
}
const HATS = {
  none() {}, band(k, c) { k.ring([0, 1.62, -0.01], 0.45, 0.05, c, { r: [PI / 2 - 0.12, 0, 0], s: [1, 0.98, 1.3] }).part(FLAP, 0, 1.6, -0.46, () => k.rod([0.04, 1.58, -0.48], [0.14, 1.36, -0.78], 0.05, c).rod([-0.04, 1.58, -0.48], [-0.12, 1.3, -0.7], 0.05, c)); },
  cap(k, c) { k.dome([0, 1.58, -0.02], [0.5, 0.46, 0.5], c, { rough: 0.6 }).ball([0, 1.6, 0.44], [0.36, 0.045, 0.3], darker(c, 0.2), { rough: 0.6 }).ball([0, 2.04, -0.02], 0.05, lighter(c)); },
  beanie(k, c) { k.dome([0, 1.56, -0.02], [0.5, 0.52, 0.5], c, { rough: 0.8 }).ring([0, 1.6, -0.02], 0.46, 0.085, lighter(c, 0.5), { r: [PI / 2, 0, 0], rough: 0.8 }).ball([0, 2.12, -0.02], 0.14, lighter(c, 0.7), { rough: 0.9 }); },
  crown(k) { k.tube([0, 1.95, -0.02], 0.3, 0.16, '#ffd23c', { top: 0.33, rough: 0.2 }); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, x = Math.sin(a) * 0.31, z = Math.cos(a) * 0.31 - 0.02; k.spike([x, 2.0, z], [x * 1.12, 2.27, z * 1.12], 0.1, '#ffd23c', { rough: 0.2 }).ball([x * 1.12, 2.28, z * 1.12], 0.045, i % 2 ? '#ff3f4f' : '#7df3ff', { glow: 0.5 }); } },
  knight(k, c) { k.ball([0, 1.54, -0.01], [0.52, 0.52, 0.52], '#c9d3e6', { rough: 0.18 }).box([0, 1.45, 0.42], [0.7, 0.13, 0.2], '#241a3d', { round: 0.8 }).box([0, 1.6, 0.44], [0.66, 0.06, 0.16], '#eef3ff', { rough: 0.2 }).part(FLAP, 0, 2.05, -0.1, () => k.path([[0, 2.03, 0.05], [0, 2.3, -0.12], [0, 2.22, -0.45], [0, 1.9, -0.66]], [0, 0.11, 0.13, 0.07], c)); },
  astro(k, c) { k.ball([0, 1.52, -0.02], [0.6, 0.58, 0.58], '#ffffff', { rough: 0.25 }).ball([0, 1.52, 0.15], [0.49, 0.42, 0.46], '#3fb7ff', { rough: 0.05, glow: 0.25 }).ball([-0.2, 1.68, 0.53], [0.09, 0.05, 0.04], '#ffffff', { glow: 0.8 }).ring([0, 1.08, -0.02], 0.4, 0.07, c, { r: [PI / 2, 0, 0] }); for (const s of [-1, 1]) k.tube([s * 0.6, 1.52, 0], 0.15, 0.1, c, { r: [0, 0, PI / 2] }); },
  wizard(k, c) { k.tube([0, 1.78, -0.02], 0.72, 0.05, c, { rough: 0.7 }).spike([0, 1.78, -0.02], [0.05, 2.3, -0.1], 0.42, c, { r2: 0.22, rough: 0.7 }).spike([0.05, 2.28, -0.1], [0.2, 2.72, -0.32], 0.22, c, { rough: 0.7 }).ring([0, 1.84, -0.02], 0.41, 0.045, '#ffd23c', { r: [PI / 2, 0, 0], rough: 0.3 }); for (const [x, y, z] of [[0.2, 2.02, 0.26], [-0.24, 2.1, 0.16], [0.02, 2.24, 0.18], [-0.1, 2.04, -0.4], [0.2, 2.2, -0.3]]) k.ball([x, y, z], 0.045, '#ffe88a', { glow: 0.8 }); },
  propeller(k, c) { for (let i = 0; i < 6; i++) k.add(new Dome(i), ['#ff3f4f', '#ffd23c', '#2f8bff'][i % 3], { p: [0, 1.58, -0.02], s: [0.5, 0.46, 0.5], rough: 0.5 }); k.ball([0, 1.6, 0.44], [0.34, 0.045, 0.28], c).rod([0, 2.02, -0.02], [0, 2.18, -0.02], 0.03, INK).box([0, 2.2, -0.02], [0.76, 0.03, 0.12], '#ff3f4f', { round: 0.9, r: [0, 0.5, 0.05] }).ball([0, 2.22, -0.02], 0.06, '#ffd23c'); },
  phones(k, c) { k.ring([0, 1.52, -0.02], 0.5, 0.05, INK, { arc: PI }); for (const s of [-1, 1]) k.tube([s * 0.5, 1.5, -0.02], 0.17, 0.14, c, { r: [0, 0, PI / 2], rough: 0.3 }).ring([s * 0.58, 1.5, -0.02], 0.11, 0.025, '#7df3ff', { r: [0, PI / 2, 0], glow: 1.2 }); },
  cat(k, c) { k.ring([0, 1.54, -0.02], 0.48, 0.035, INK, { arc: PI }); for (const s of [-1, 1]) k.spike([s * 0.27, 1.88, -0.02], [s * 0.4, 2.26, -0.02], 0.17, c, { sides: 6 }).spike([s * 0.27, 1.9, 0.06], [s * 0.38, 2.16, 0.05], 0.1, '#ffb3d1', { sides: 6 }); },
  halo(k) { k.ring([0, 2.28, -0.02], 0.3, 0.05, '#fff1a0', { r: [PI / 2, 0, 0], glow: 1.4 }); },
};
class Dome extends SphereGeometry { constructor(i) { super(1, 6, 8, i * PI / 3, PI / 3, 0, PI / 2); } }

const BACKS = {
  none() {},
  cape(k, c) { k.part(FLAP, 0, 1.06, -0.24, () => { k.box([0, 0.74, -0.34], [0.72, 0.72, 0.06], c, { round: 0.9, r: [0.14, 0, 0] }).box([0, 0.42, -0.43], [0.86, 0.28, 0.06], c, { round: 0.9, r: [0.3, 0, 0] }); }); k.ring([0, 1.08, -0.02], 0.27, 0.075, c, { r: [PI / 2, 0, 0] }); },
  pack(k, c) { k.box([0, 0.86, -0.38], [0.52, 0.56, 0.28], c, { round: 0.6 }).box([0, 0.74, -0.54], [0.36, 0.24, 0.1], darker(c, 0.2), { round: 0.7 }).ball([0, 0.8, -0.6], 0.035, '#ffd23c'); },
  rockets(k, c) { for (const s of [-1, 1]) k.rod([s * 0.17, 0.68, -0.4], [s * 0.17, 1.02, -0.4], 0.14, c, { rough: 0.25 }).spike([s * 0.17, 1.1, -0.4], [s * 0.17, 1.34, -0.4], 0.13, '#ffd23c', { rough: 0.3 }).spike([s * 0.17, 0.5, -0.4], [s * 0.17, 0.4, -0.4], 0.07, INK, { r2: 0.12 }).spike([s * 0.17, 0.42, -0.4], [s * 0.17, 0.12, -0.42], 0.09, '#ff9d1f', { glow: 1.6 }); },
  wings(k, c) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.ball([s * (0.34 + i * 0.13), 1.06 - i * 0.05 + (i < 2 ? 0.08 : 0), -0.36 - i * 0.03], [0.2, 0.36 - i * 0.05, 0.06], i % 2 ? lighter(c, 0.5) : c, { r: [0, s * 0.3, s * (-0.5 - i * 0.24)], rough: 0.6 }); },
  shell(k, c) { k.ball([0, 0.86, -0.3], [0.42, 0.46, 0.28], c, { rough: 0.4 }).ring([0, 0.86, -0.27], 0.4, 0.05, '#ffe9b8', { s: [1, 1.12, 1] }); for (const [x, y] of [[0, 0.86], [-0.2, 1.04], [0.2, 1.04], [-0.2, 0.68], [0.2, 0.68]]) k.ball([x, y, -0.52 + Math.abs(x) * 0.35], [0.1, 0.11, 0.05], lighter(c, 0.3)); },
};
function suit(k, id, c, t) {
  const metal = id === 'armor', white = '#f4f7ff', main = id === 'astro' ? white : c, o = { rough: metal ? 0.2 : 0.55 };
  k.ball([0, 0.86, 0], [0.31, 0.35, 0.24], main, o);
  if (id === 'hero') k.ball([0, 0.92, 0.14], [0.17, 0.16, 0.13], t, { rough: 0.35 }).ring([0, 0.62, 0], 0.27, 0.055, t, { r: [PI / 2, 0, 0], s: [1, 0.8, 1] }).box([0, 0.62, 0.23], [0.14, 0.12, 0.06], '#ffd23c', { rough: 0.3 }).add(new Bolt(), '#ffffff', { p: [0, 0.93, 0.275], s: 0.12 });
  if (id === 'hoodie') k.ball([0, 1.08, -0.2], [0.28, 0.16, 0.17], darker(c, 0.12), { rough: 0.8 }).box([0, 0.72, 0.21], [0.32, 0.16, 0.08], darker(c, 0.12), { round: 0.7, rough: 0.8 }).rod([-0.07, 1.04, 0.2], [-0.08, 0.88, 0.25], 0.016, white).rod([0.07, 1.04, 0.2], [0.08, 0.9, 0.25], 0.016, white).ring([0, 0.58, 0], 0.25, 0.05, t, { r: [PI / 2, 0, 0], s: [1, 0.8, 1] });
  if (metal) k.box([0, 0.94, 0.12], [0.44, 0.34, 0.22], lighter(c, 0.25), { round: 0.7, rough: 0.15 }).ball([0, 0.95, 0.25], 0.07, t, { glow: 1.1 }).ring([0, 0.62, 0], 0.27, 0.06, t, { r: [PI / 2, 0, 0], s: [1, 0.8, 1], rough: 0.2 });
  if (id === 'dino') { k.ball([0, 0.8, 0.09], [0.22, 0.28, 0.18], t, { rough: 0.8 }).path([[0, 0.62, -0.18], [0, 0.42, -0.5], [0, 0.34, -0.8]], [0, 0.15, 0.07], c); for (let i = 0; i < 4; i++) k.spike([0, 1.0 - i * 0.18, -0.2 - (i > 2 ? 0.16 : 0)], [0, 1.08 - i * 0.18, -0.4 - (i > 2 ? 0.16 : 0)], 0.09, t, { sides: 5 }); }
  if (id === 'astro') k.box([0, 0.9, 0.2], [0.28, 0.2, 0.1], c, { round: 0.5 }).ball([-0.06, 0.93, 0.26], 0.03, '#ff3f4f', { glow: 0.8 }).ball([0.03, 0.93, 0.26], 0.03, '#5dff9d', { glow: 0.8 }).ring([0, 0.62, 0], 0.27, 0.05, c, { r: [PI / 2, 0, 0], s: [1, 0.8, 1] });
  if (id === 'ninja') k.box([0, 0.92, 0.0], [0.13, 0.66, 0.5], t, { round: 0.6, r: [0, 0, 0.6], s: [1, 1, 1] }).ring([0, 0.64, 0], 0.27, 0.06, t, { r: [PI / 2, 0, 0], s: [1, 0.8, 1] });
  return { main, sleeve: main, o, glove: id === 'dino' ? c : id === 'astro' ? white : t, boot: id === 'dino' ? c : t, leg: id === 'hero' ? darker(c, 0.45) : id === 'hoodie' ? '#33406b' : id === 'ninja' ? darker(c, 0.2) : main };
}
class Bolt extends BufferGeometry {
  constructor() { super(); const v = [0.3, 1, 0, -0.5, -0.1, 0, 0.05, -0.1, 0, 0.3, 1, 0, 0.05, -0.1, 0, 0.12, 0.2, 0, -0.3, -1, 0, 0.5, 0.2, 0, -0.05, 0.2, 0]; this.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); this.setAttribute('normal', new BufferAttribute(new Float32Array(v.map((_, i) => (i % 3 === 2 ? 1 : 0))), 3)); }
}
/** look: { skin, hair, hairCol, suit, suitCol, trimCol, hat, hatCol, back, backCol, blaster, blasterCol } */
export function hero(look, detail = 1) {
  const k = new Kit(detail), full = detail > 1, hood = look.suit === 'dino' && look.hat === 'none';
  const w = suit(k, look.suit, look.suitCol, look.trimCol);
  for (const [s, part] of [[-1, LEG_L], [1, LEG_R]]) k.part(part, s * 0.14, 0.56, 0, () => {
    k.rod([s * 0.14, 0.52, 0], [s * 0.14, 0.2, 0], 0.115, w.leg, w.o).box([s * 0.15, 0.1, 0.05], [0.23, 0.2, 0.38], w.boot, { round: 0.8, rough: 0.45 });
    if (look.suit === 'armor') k.ball([s * 0.14, 0.36, 0.07], [0.11, 0.1, 0.1], look.trimCol, { rough: 0.2 });
  });
  for (const [s, part] of [[-1, ARM_L], [1, ARM_R]]) k.part(part, s * 0.3, 1.02, 0, () => {
    const hand = s > 0 ? [0.17, 0.86, 0.42] : [0.06, 0.88, 0.62];
    k.path([[s * 0.31, 1.0, 0], [s * 0.42, 0.8, 0.14], hand], [0, 0.095, 0.09], w.sleeve, w.o).ball(hand, 0.115, w.glove, { rough: 0.5 });
    if (['hero', 'armor'].includes(look.suit)) k.ball([s * 0.34, 1.05, 0], [0.15, 0.13, 0.16], look.trimCol, { rough: w.o.rough });
  });
  k.at([0.13, 0.96, 0.4], [0, -0.06, 0], 1.12, () => GUNS[look.blaster](k, look.blasterCol));
  k.part(HEAD, 0, 1.12, 0, () => {
    k.ball([0, 1.48, 0], [0.44, 0.41, 0.4], look.skin, { rough: 0.5 });
    for (const s of [-1, 1]) {
      if (!hood) k.ball([s * 0.43, 1.45, -0.01], [0.07, 0.1, 0.08], look.skin);
      k.ball([s * 0.165, 1.49, 0.345], [0.105, 0.135, 0.07], '#ffffff', { rough: 0.15 }).ball([s * 0.155, 1.48, 0.395], [0.062, 0.085, 0.04], look.eyeCol || '#1d8a4a', { rough: 0.15 }).ball([s * 0.155, 1.48, 0.424], [0.034, 0.05, 0.02], '#0d0a18', { rough: 0.05 });
      if (full) k.ball([s * 0.135, 1.525, 0.436], [0.02, 0.025, 0.012], '#ffffff', { glow: 0.7 }).rod([s * 0.07, 1.63, 0.385], [s * 0.26, 1.665, 0.325], 0.028, look.hair === 'bald' ? '#5a3a20' : darker(look.hairCol, 0.4));
    }
    if (full) k.ball([0, 1.41, 0.41], [0.045, 0.035, 0.04], mix(look.skin, '#d0603a', 0.25)).path([[-0.09, 1.315, 0.375], [0, 1.29, 0.385], [0.1, 1.325, 0.37]], 0.018, '#7a2626');
    if (look.suit === 'ninja') k.ball([0, 1.36, 0.02], [0.455, 0.2, 0.42], look.suitCol, { rough: 0.8 });
    if (hood) { k.ball([0, 1.56, -0.1], [0.53, 0.5, 0.47], look.suitCol, { rough: 0.8 }); for (const s of [-1, 1]) k.ball([s * 0.26, 2.0, 0.1], 0.11, '#ffffff').ball([s * 0.27, 2.02, 0.19], 0.055, INK); for (let i = 0; i < 3; i++) k.spike([0, 2.0 - i * 0.2, -0.2 - i * 0.16], [0, 2.26 - i * 0.24, -0.36 - i * 0.24], 0.12, look.trimCol, { sides: 5 }); for (let i = -2; i <= 2; i++) k.spike([i * 0.13, 1.82 - Math.abs(i) * 0.03, 0.31 - Math.abs(i) * 0.03], [i * 0.13, 1.7 - Math.abs(i) * 0.03, 0.36 - Math.abs(i) * 0.03], 0.05, '#ffffff', { sides: 5 }); }
    else hair(k, look.hat === 'astro' || look.hat === 'knight' ? 'bald' : look.hair, look.hairCol, !HATS_OVER_HAIR.has(look.hat));
    HATS[look.hat](k, look.hatCol);
  });
  BACKS[look.back](k, look.backCol);
  return k.build();
}

// ---------------------------------------------------------------- zombies
const Z = ['#8fce5a', '#7dbf6a', '#a3d468'];
function zombie(k, { skin = Z[0], shirt, pants, dress = () => {}, head = () => {}, fat = 1 }) {
  const o = { rough: 0.7 }, dark = darker(skin, 0.3);
  k.ball([0, 0.84, 0], [0.29 * fat, 0.35, 0.22 * fat], shirt, o); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + 0.4; k.spike([Math.cos(a) * 0.2 * fat, 0.66, Math.sin(a) * 0.15 * fat], [Math.cos(a) * 0.27 * fat, 0.46, Math.sin(a) * 0.21 * fat], 0.1, shirt, { ...o, sides: 4 }); }
  for (const [s, part] of [[-1, LEG_L], [1, LEG_R]]) k.part(part, s * 0.14 * fat, 0.55, 0, () => k.rod([s * 0.14 * fat, 0.52, 0], [s * 0.15 * fat, 0.26, 0], 0.11 * fat, pants, o).rod([s * 0.15 * fat, 0.24, 0], [s * 0.15 * fat, 0.12, 0], 0.075, skin, o).ball([s * 0.15 * fat, 0.08, 0.07], [0.11, 0.08, 0.18], s < 0 ? dark : '#6b4a34', o));
  for (const [s, part] of [[-1, ARM_L], [1, ARM_R]]) k.part(part, s * 0.28 * fat, 1.0, 0, () => { const y = s < 0 ? 1.08 : 0.94; k.rod([s * 0.3 * fat, 1.0, 0], [s * 0.31 * fat, y, 0.3], 0.1, shirt, o).rod([s * 0.31 * fat, y, 0.32], [s * 0.28 * fat, y - 0.02, 0.6], 0.075, skin, o).ball([s * 0.28 * fat, y - 0.03, 0.68], [0.11, 0.07, 0.11], skin, o); for (const f of [-0.07, 0, 0.07]) k.rod([s * 0.28 * fat + f, y - 0.03, 0.74], [s * 0.28 * fat + f * 1.3, y - 0.1, 0.82], 0.028, skin); });
  dress(k);
  k.part(HEAD, 0, 1.1, 0, () => k.at([0, 1.1, 0], [0, 0, 0.12], 1, () => k.at([0, -1.1, 0], [0, 0, 0], 1, () => {
    k.ball([0, 1.47, 0.02], [0.4, 0.4, 0.37], skin, o).ball([0, 1.26, 0.12], [0.3, 0.15, 0.28], skin, o);
    k.ball([-0.16, 1.53, 0.33], [0.15, 0.16, 0.08], '#fdfbe6', { rough: 0.2 }).ball([0.18, 1.52, 0.33], [0.105, 0.115, 0.07], '#fdfbe6', { rough: 0.2 }).ball([-0.13, 1.5, 0.405], [0.045, 0.05, 0.02], INK).ball([0.2, 1.55, 0.395], [0.035, 0.04, 0.02], INK);
    k.ball([0, 1.27, 0.35], [0.18, 0.075, 0.06], '#4a1c3f', o).box([-0.08, 1.3, 0.41], [0.07, 0.07, 0.03], '#fffbe0', { round: 0.3 }).box([0.07, 1.23, 0.41], [0.07, 0.08, 0.03], '#fffbe0', { round: 0.3 });
    k.ball([0.25, 1.72, 0.15], [0.12, 0.07, 0.12], '#ff9ac0', { rough: 0.35 });
    for (const s of [-1, 1]) k.ball([s * 0.4, 1.45, 0], [0.06, 0.1, 0.07], dark, o);
    head(k);
  })));
}
const tuft = (k, c) => { for (const [x, z] of [[-0.12, 0], [0.02, 0.08], [0.1, -0.08]]) k.spike([x, 1.82, z], [x * 2.4, 2.06, z * 2], 0.07, c, { sides: 5 }); };
export const ZOMBIES = {
  student: (k) => zombie(k, { shirt: '#3f7fe0', pants: '#39406e', dress: (k) => k.box([0, 0.88, -0.28], [0.42, 0.46, 0.2], '#ff5d52', { round: 0.6 }), head: (k) => { k.dome([0, 1.56, 0], [0.43, 0.36, 0.41], '#ff5d52').ball([0.06, 1.58, -0.42], [0.3, 0.04, 0.22], '#d43e3a'); } }),
  teacher: (k) => zombie(k, { skin: Z[1], shirt: '#f1e6cf', pants: '#7a5a3c', dress: (k) => k.box([0, 0.86, 0.23], [0.09, 0.34, 0.04], '#d6366b', { r: [0, 0, 0.12] }), head: (k) => { for (const x of [-0.16, 0.18]) k.ring([x, 1.52, 0.41], 0.14, 0.024, INK); tuft(k, '#8a8296'); } }),
  clown: (k) => zombie(k, { skin: '#d9ecc4', shirt: '#ffcf3a', pants: '#ff5da2', dress: (k) => { k.ring([0, 1.08, 0], 0.26, 0.09, '#ffffff', { r: [PI / 2, 0, 0], rough: 0.8 }); for (const y of [0.95, 0.78]) k.ball([0, y, 0.22], 0.06, '#ff5da2'); }, head: (k) => { k.ball([0, 1.41, 0.42], 0.09, '#ff2f4d', { rough: 0.2 }); for (const s of [-1, 1]) for (const [x, y, z] of [[0.42, 1.62, 0], [0.48, 1.46, -0.06], [0.36, 1.74, -0.1]]) k.ball([s * x, y, z], 0.17, '#3fc8ff', { rough: 0.8 }); k.spike([0.05, 1.82, 0], [0.12, 2.2, 0], 0.15, '#ff5da2').ball([0.12, 2.22, 0], 0.06, '#ffffff'); } }),
  popcorn: (k) => zombie(k, { skin: Z[2], shirt: '#ff5d52', pants: '#ffffff', dress: (k) => { for (const x of [-0.12, 0.12]) k.box([x, 0.85, 0.17], [0.07, 0.5, 0.12], '#ffffff', { round: 0.8 }); }, head: (k) => { k.tube([0, 1.86, 0], 0.27, 0.22, '#ffffff', { top: 0.3 }).tube([0, 1.79, 0], 0.285, 0.08, '#ff5d52').tube([0, 1.76, 0], 0.44, 0.03, '#ffffff'); for (let i = 0; i < 6; i++) k.ball([Math.cos(i) * 0.17, 2.0, Math.sin(i) * 0.17], 0.1, '#fff0b8', { rough: 0.9 }); } }),
  skier: (k) => zombie(k, { skin: '#8fd0b8', shirt: '#ff8a1f', pants: '#2c4fa8', dress: (k) => k.ring([0, 1.08, 0], 0.24, 0.09, '#ffd23c', { r: [PI / 2, 0, 0], rough: 0.9 }), head: (k) => k.dome([0, 1.54, 0], [0.45, 0.42, 0.43], '#e8343f', { rough: 0.8 }).ring([0, 1.6, 0], 0.4, 0.07, '#ffffff', { r: [PI / 2, 0, 0], rough: 0.9 }).ball([0, 2.0, 0], 0.12, '#ffffff', { rough: 0.9 }) }),
  icy: (k) => zombie(k, { skin: '#9fe0ea', shirt: '#7fb6d6', pants: '#54709c', dress: (k) => { for (const s of [-1, 1]) k.spike([s * 0.3, 1.08, 0], [s * 0.48, 1.34, -0.05], 0.09, '#d9fbff', { sides: 5, rough: 0.1, glow: 0.15 }); }, head: (k) => { for (const [x, z, h] of [[0, 0, 0.42], [-0.2, 0, 0.28], [0.2, -0.05, 0.3], [0, -0.2, 0.3]]) k.spike([x, 1.76, z], [x * 1.5, 1.8 + h, z * 1.3], 0.11, '#d9fbff', { sides: 5, rough: 0.1, glow: 0.15 }); } }),
  caveman: (k) => zombie(k, { skin: Z[2], shirt: '#c77a35', pants: '#a35c22', dress: (k) => { for (const [x, y] of [[-0.12, 0.92], [0.13, 0.8], [0.02, 0.68]]) k.ball([x, y, 0.19], [0.05, 0.05, 0.03], '#5e3413'); }, head: (k) => { k.dome([0, 1.55, -0.03], [0.44, 0.4, 0.42], '#4a2c1c', { rough: 0.9 }).rod([-0.2, 1.93, 0.05], [0.2, 1.93, 0.05], 0.05, '#fffbe0'); for (const s of [-1, 1]) k.ball([s * 0.24, 1.97, 0.05], 0.07, '#fffbe0').ball([s * 0.24, 1.89, 0.05], 0.07, '#fffbe0'); } }),
  dino: (k) => zombie(k, { skin: '#6fc06a', shirt: '#4a9e55', pants: '#4a9e55', dress: (k) => { k.ball([0, 0.82, 0.1], [0.2, 0.26, 0.15], '#d8efa0').path([[0, 0.62, -0.16], [0, 0.4, -0.5], [0, 0.42, -0.85]], [0, 0.14, 0.06], '#4a9e55'); for (let i = 0; i < 3; i++) k.spike([0, 1.0 - i * 0.18, -0.18], [0, 1.08 - i * 0.18, -0.36], 0.09, '#ff8a1f', { sides: 4 }); }, head: (k) => { k.ball([0, 1.36, 0.36], [0.27, 0.17, 0.26], '#6fc06a', { rough: 0.7 }); for (let i = 0; i < 4; i++) k.spike([0, 1.86 - i * 0.13, 0.12 - i * 0.15], [0, 2.1 - i * 0.18, 0.02 - i * 0.2], 0.1, '#ff8a1f', { sides: 4 }); for (let i = -2; i < 3; i++) k.spike([i * 0.1, 1.3, 0.56 - Math.abs(i) * 0.05], [i * 0.1, 1.18, 0.58 - Math.abs(i) * 0.05], 0.04, '#ffffff', { sides: 4 }); } }),
  brute: (k) => zombie(k, { skin: '#6cae58', shirt: '#7b52b5', pants: '#4a3a78', fat: 1.55, dress: (k) => { for (const s of [-1, 1]) k.ball([s * 0.46, 1.04, 0], [0.22, 0.2, 0.22], '#7b52b5', { rough: 0.7 }); k.ring([0, 0.6, 0], 0.4, 0.06, '#ffd23c', { r: [PI / 2, 0, 0], s: [1, 0.8, 1] }); }, head: (k) => { k.tube([0, 1.84, 0], 0.3, 0.26, '#b8c4d6', { top: 0.25, rough: 0.25 }).ring([0, 1.73, 0], 0.31, 0.035, '#8d9bb3', { r: [PI / 2, 0, 0] }); } }),
};
export const zombieModel = (id, detail = 1) => { const k = new Kit(detail); ZOMBIES[id](k); return k.build(); };

// ---------------------------------------------------------------- bosses: { part name: [geometry, joint] }
const limb = (joint, fn, detail = 2) => { const k = new Kit(detail); fn(k); const g = k.build(); g.translate(-joint[0], -joint[1], -joint[2]); return { geo: g, joint }; };
const bossFace = (k, y, z, r, skin, { brow = '#3a2a5c' } = {}) => {
  k.ball([-0.4 * r, y, z], [0.36 * r, 0.38 * r, 0.2 * r], '#fdfbe6', { rough: 0.15 }).ball([0.42 * r, y - 0.02, z], [0.27 * r, 0.29 * r, 0.18 * r], '#fdfbe6', { rough: 0.15 }).ball([-0.33 * r, y - 0.04, z + 0.17 * r], [0.12 * r, 0.14 * r, 0.07 * r], '#ff3f4f', { glow: 0.5 }).ball([-0.33 * r, y - 0.04, z + 0.225 * r], [0.05 * r, 0.08 * r, 0.03 * r], INK).ball([0.4 * r, y - 0.05, z + 0.15 * r], [0.1 * r, 0.12 * r, 0.06 * r], '#ff3f4f', { glow: 0.5 }).ball([0.4 * r, y - 0.05, z + 0.2 * r], [0.04 * r, 0.06 * r, 0.03 * r], INK)
    .rod([-0.1 * r, y + 0.3 * r, z + 0.14 * r], [-0.72 * r, y + 0.52 * r, z], 0.09 * r, brow).rod([0.12 * r, y + 0.26 * r, z + 0.14 * r], [0.7 * r, y + 0.44 * r, z], 0.09 * r, brow);
};
const maw = (k, y, z, w, n = 5) => { k.ball([0, y, z], [w, w * 0.42, 0.12], '#4a1c3f').ball([0, y - w * 0.2, z + 0.07], [w * 0.55, w * 0.16, 0.06], '#ff5d7a'); for (let i = 0; i < n; i++) { const x = (i / (n - 1) - 0.5) * w * 1.5; k.spike([x, y + w * 0.34 * (1 - (x / w) ** 2 * 0.5), z + 0.1], [x, y + w * 0.02, z + 0.14], w * 0.1, '#fffbe0', { sides: 5 }); if (i % 2) k.spike([x, y - w * 0.36, z + 0.1], [x, y - w * 0.06, z + 0.14], w * 0.1, '#fffbe0', { sides: 5 }); } };
const claw = (k, x, y, z, r, c, nail = '#fff3c4') => { k.ball([x, y, z], r, c, { rough: 0.7 }); for (const f of [-0.6, 0, 0.6]) k.rod([x + f * r, y - r * 0.3, z + r * 0.6], [x + f * r * 1.2, y - r * 0.9, z + r * 1.1], r * 0.26, c).spike([x + f * r * 1.2, y - r * 1.0, z + r * 1.2], [x + f * r * 1.25, y - r * 1.5, z + r * 1.4], r * 0.17, nail, { sides: 5 }); };
export const BOSSES = {
  principal() { const S = '#86c25e', C = '#3c4a7d'; return {
    body: limb([0, 0, 0], (k) => { k.ball([0, 1.9, 0], [1.05, 1.2, 0.8], C, { rough: 0.7 }).ball([0, 2.1, 0.35], [0.5, 0.85, 0.52], '#f4f0e2').box([0, 2.0, 0.86], [0.26, 1.0, 0.1], '#e8343f', { round: 0.5, r: [-0.1, 0, 0.08] }).box([0, 2.55, 0.8], [0.3, 0.2, 0.16], '#c12433').ring([0, 1.1, 0], 0.86, 0.1, '#5a3a1e', { r: [PI / 2, 0, 0], s: [1, 0.8, 1] }).box([0, 1.1, 0.7], [0.3, 0.24, 0.1], '#ffd23c', { rough: 0.2 }); for (const s of [-1, 1]) k.box([s * 0.55, 2.35, 0.58], [0.34, 0.9, 0.16], darker(C, 0.2), { r: [0, s * 0.5, s * 0.35] }); k.ball([0.62, 2.2, 0.68], [0.16, 0.16, 0.08], '#ff5d52').ball([0.68, 2.36, 0.68], [0.03, 0.08, 0.03], '#5fc73f'); }),
    head: limb([0, 2.9, 0], (k) => { k.ball([0, 3.5, 0.05], [0.82, 0.8, 0.74], S, { rough: 0.7 }).ball([0, 3.1, 0.22], [0.62, 0.34, 0.58], S, { rough: 0.7 }); bossFace(k, 3.62, 0.68, 0.8, S); maw(k, 3.1, 0.78, 0.42); for (const s of [-1, 1]) k.path([[0, 3.32, 0.86], [s * 0.26, 3.36, 0.84], [s * 0.5, 3.22, 0.74]], [0, 0.11, 0.06], '#8a8296').ball([s * 0.82, 3.5, 0], [0.12, 0.2, 0.14], darker(S)).ball([s * 0.7, 3.72, -0.12], [0.2, 0.26, 0.4], '#8a8296', { rough: 0.9 }); k.path([[-0.6, 4.02, 0.12], [0, 4.3, 0.22], [0.55, 4.08, 0.12]], [0, 0.09, 0.05], '#8a8296').ball([0.2, 4.14, 0.3], [0.2, 0.1, 0.2], '#ff9ac0', { rough: 0.3 }); }),
    armL: limb([-1.0, 2.6, 0], (k) => { k.path([[-1.0, 2.6, 0], [-1.6, 2.0, 0.3], [-1.5, 1.7, 1.0]], [0, 0.32, 0.28], C, { rough: 0.7 }); claw(k, -1.5, 1.66, 1.35, 0.34, S); }),
    armR: limb([1.0, 2.6, 0], (k) => { k.path([[1.0, 2.6, 0], [1.6, 2.0, 0.3], [1.5, 1.8, 1.0]], [0, 0.32, 0.28], C, { rough: 0.7 }); claw(k, 1.5, 1.76, 1.3, 0.34, S); k.rod([1.5, 1.0, 1.5], [1.5, 3.3, 1.5], 0.15, '#ffc02e', { rough: 0.4 }).spike([1.5, 3.4, 1.5], [1.5, 3.85, 1.5], 0.15, '#f7d9a8').tube([1.5, 0.95, 1.5], 0.16, 0.24, '#ff8ab0').tube([1.5, 1.12, 1.5], 0.165, 0.12, '#c9d3e6', { rough: 0.2 }); }),
    legL: limb([-0.45, 1.1, 0], (k) => k.rod([-0.45, 1.0, 0], [-0.5, 0.45, 0], 0.34, darker(C, 0.3)).box([-0.5, 0.17, 0.2], [0.62, 0.34, 1.05], '#3b2418', { round: 0.8 })),
    legR: limb([0.45, 1.1, 0], (k) => k.rod([0.45, 1.0, 0], [0.5, 0.45, 0], 0.34, darker(C, 0.3)).box([0.5, 0.17, 0.2], [0.62, 0.34, 1.05], '#3b2418', { round: 0.8 })) }; },
  clown() { const S = '#dcefc6', A = '#ffcf3a', B = '#8a3fd1'; return {
    body: limb([0, 0, 0], (k) => { k.ball([0, 1.8, 0], [1.2, 1.2, 0.95], A, { rough: 0.6 }); for (const [x, y, z] of [[-0.6, 2.2, 0.68], [0.65, 1.9, 0.72], [-0.35, 1.45, 0.86], [0.2, 2.5, 0.68], [0.75, 1.3, 0.62], [-0.85, 1.6, 0.6]]) k.ball([x, y, z], [0.18, 0.18, 0.08], ['#ff5da2', '#3fc8ff', '#5fc73f'][Math.round(Math.abs(x * 10)) % 3], { r: [-0.2, x * 0.7, 0] }); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.ball([Math.cos(a) * 0.68, 2.82, Math.sin(a) * 0.58], [0.26, 0.12, 0.26], i % 2 ? '#ffffff' : '#ff5da2', { rough: 0.8 }); } for (const y of [2.3, 1.85, 1.4]) k.ball([0, y, 0.95 - Math.abs(y - 1.8) * 0.16], 0.13, '#e8343f'); }),
    head: limb([0, 2.9, 0], (k) => { k.ball([0, 3.55, 0.05], [0.84, 0.8, 0.76], S, { rough: 0.6 }); bossFace(k, 3.72, 0.7, 0.8, S, { brow: '#2f6fe0' }); maw(k, 3.14, 0.72, 0.5, 6); k.ring([0, 3.14, 0.72], 0.5, 0.07, '#ff2f4d', { s: [1, 0.5, 1] }).ball([0, 3.44, 0.92], 0.2, '#ff2f4d', { rough: 0.12 }); for (const s of [-1, 1]) for (const [x, y, z, r] of [[0.92, 3.8, 0, 0.36], [1.02, 3.42, -0.1, 0.34], [0.72, 4.1, -0.15, 0.3]]) k.ball([s * x, y, z], r, s < 0 ? '#ff5da2' : '#3fc8ff', { rough: 0.85 }); k.spike([0.1, 4.25, 0], [0.35, 5.15, -0.05], 0.36, B).ball([0.35, 5.18, -0.05], 0.15, '#ffffff', { rough: 0.8 }).ring([0.14, 4.42, 0], 0.3, 0.05, '#ffd23c', { r: [PI / 2, 0.25, 0] }); }),
    armL: limb([-1.1, 2.4, 0], (k) => { k.path([[-1.1, 2.4, 0], [-1.75, 2.0, 0.35], [-1.6, 1.9, 1.0]], [0, 0.32, 0.28], B); k.ring([-1.6, 1.9, 1.05], 0.26, 0.1, '#ffffff'); claw(k, -1.6, 1.9, 1.35, 0.34, '#ffffff', '#ff5da2'); }),
    armR: limb([1.1, 2.4, 0], (k) => { k.path([[1.1, 2.4, 0], [1.75, 2.1, 0.35], [1.6, 2.2, 1.0]], [0, 0.32, 0.28], B); k.ring([1.6, 2.2, 1.05], 0.26, 0.1, '#ffffff'); claw(k, 1.6, 2.2, 1.3, 0.34, '#ffffff', '#ff5da2'); k.tube([1.6, 2.62, 1.45], 0.55, 0.12, '#c9d3e6', { top: 0.62, rough: 0.2 }).dome([1.6, 2.68, 1.45], [0.56, 0.4, 0.56], '#fff6e0', { rough: 0.8 }).ball([1.6, 3.12, 1.45], 0.13, '#ff2f4d', { rough: 0.2 }); }),
    legL: limb([-0.5, 1.0, 0], (k) => k.rod([-0.5, 0.95, 0], [-0.55, 0.45, 0], 0.36, B).ball([-0.62, 0.25, 0.4], [0.45, 0.26, 0.85], '#e8343f', { rough: 0.25 })),
    legR: limb([0.5, 1.0, 0], (k) => k.rod([0.5, 0.95, 0], [0.55, 0.45, 0], 0.36, B).ball([0.62, 0.25, 0.4], [0.45, 0.26, 0.85], '#e8343f', { rough: 0.25 })) }; },
  yeti() { const F = '#e6f3fb', S = '#7fb6d6', o = { rough: 0.95 }; const tufts = (k, pts, r) => { for (const [x, y, z, dx, dy, dz] of pts) k.spike([x, y, z], [x + dx, y + dy, z + dz], r, F, { ...o, sides: 5 }); }; return {
    body: limb([0, 0, 0], (k) => { k.ball([0, 2.0, 0], [1.35, 1.3, 1.0], F, o).ball([0, 1.8, 0.45], [0.85, 0.9, 0.68], S, { rough: 0.8 }); const p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; p.push([Math.cos(a) * 1.15, 1.35, Math.sin(a) * 0.8, Math.cos(a) * 0.3, -0.5, Math.sin(a) * 0.25], [Math.cos(a) * 1.2, 2.4, Math.sin(a) * 0.85, Math.cos(a) * 0.35, -0.4, Math.sin(a) * 0.3]); } tufts(k, p.filter((q) => q[2] < 0.5), 0.26); k.ring([0, 2.95, 0.05], 0.75, 0.17, '#e8343f', { r: [PI / 2, 0, 0], rough: 0.9 }).box([0.5, 2.4, 0.9], [0.32, 0.9, 0.12], '#e8343f', { r: [-0.15, 0.2, 0.1], rough: 0.9 }); }),
    head: limb([0, 3.0, 0], (k) => { k.ball([0, 3.65, 0], [0.98, 0.88, 0.8], F, o).ball([0, 3.55, 0.4], [0.68, 0.6, 0.46], S, { rough: 0.8 }); bossFace(k, 3.76, 0.74, 0.74, S, { brow: '#ffffff' }); maw(k, 3.24, 0.78, 0.46, 5); for (const s of [-1, 1]) k.path([[s * 0.75, 4.1, 0], [s * 1.2, 4.35, 0], [s * 1.35, 4.85, 0.1]], [0, 0.2, 0.09], '#ffe9b8'); tufts(k, [[0, 4.4, 0, 0, 0.5, 0.1], [-0.35, 4.35, 0, -0.2, 0.42, 0], [0.35, 4.35, 0, 0.2, 0.42, 0], [-0.9, 3.5, 0, -0.35, -0.35, 0], [0.9, 3.5, 0, 0.35, -0.35, 0]], 0.22); for (const x of [-0.3, 0.05, 0.36]) k.spike([x, 2.92, 0.8], [x, 2.55, 0.86], 0.08, '#c8f6ff', { rough: 0.1, glow: 0.2, sides: 5 }); }),
    armL: limb([-1.25, 2.6, 0], (k) => { k.path([[-1.25, 2.6, 0], [-1.95, 1.95, 0.3], [-1.85, 1.5, 0.95]], [0, 0.45, 0.42], F, o); claw(k, -1.85, 1.42, 1.35, 0.42, S, '#c8f6ff'); }),
    armR: limb([1.25, 2.6, 0], (k) => { k.path([[1.25, 2.6, 0], [1.95, 2.4, 0.3], [1.8, 2.9, 0.9]], [0, 0.45, 0.42], F, o); claw(k, 1.8, 3.1, 1.05, 0.42, S, '#c8f6ff'); k.ball([1.8, 3.85, 1.2], 0.6, '#ffffff', { rough: 0.95 }); }),
    legL: limb([-0.6, 1.0, 0], (k) => { k.rod([-0.6, 0.9, 0], [-0.65, 0.5, 0], 0.46, F, o).ball([-0.68, 0.22, 0.25], [0.52, 0.24, 0.72], S, { rough: 0.8 }); }),
    legR: limb([0.6, 1.0, 0], (k) => { k.rod([0.6, 0.9, 0], [0.65, 0.5, 0], 0.46, F, o).ball([0.68, 0.22, 0.25], [0.52, 0.24, 0.72], S, { rough: 0.8 }); }) }; },
  trex() { const G = '#5aa84f', B = '#d4e88f', O = '#ff7a2a', o = { rough: 0.65 }; return {
    body: limb([0, 0, 0], (k) => { k.ball([0, 2.0, -0.4], [1.05, 1.15, 1.35], G, o).ball([0, 1.8, 0.1], [0.75, 0.95, 1.05], B, o).path([[0, 2.0, -1.2], [0.2, 1.7, -2.4], [0.7, 1.6, -3.4], [1.3, 1.9, -4.2]], [0, 0.7, 0.42, 0.14], G, o).path([[0, 2.4, 0.3], [0, 3.1, 0.6]], 0.62, G, o); for (let i = 0; i < 7; i++) k.spike([0, 3.0 - i * 0.12 - (i > 4 ? (i - 4) * 0.25 : 0), 0.1 - i * 0.45], [0, 3.6 - i * 0.14 - (i > 4 ? (i - 4) * 0.28 : 0), -0.05 - i * 0.5], 0.3, O, { sides: 5 }); for (const s of [-1, 1]) k.path([[s * 0.75, 2.2, 0.55], [s * 0.95, 1.95, 0.95], [s * 0.85, 1.9, 1.25]], [0, 0.17, 0.13], G, o).spike([s * 0.78, 1.86, 1.32], [s * 0.76, 1.7, 1.55], 0.08, '#fffbe0').spike([s * 0.93, 1.86, 1.32], [s * 0.96, 1.7, 1.55], 0.08, '#fffbe0'); for (const [x, y, z] of [[-0.85, 2.4, -0.2], [0.9, 2.1, -0.5], [0.8, 2.6, 0], [-0.95, 1.9, -0.7]]) k.ball([x, y, z], [0.16, 0.2, 0.22], darker(G, 0.3)); for (const x of [-0.25, 0, 0.25]) k.rod([x, 1.9 + x, 1.08], [x + 0.05, 1.55 + x, 1.1], 0.035, '#ffffff'); }),
    head: limb([0, 3.2, 0.7], (k) => { k.ball([0, 3.85, 0.8], [0.86, 0.72, 0.85], G, o).box([0, 3.72, 1.75], [1.18, 0.68, 1.5], G, { round: 0.75, ...o }); for (const s of [-1, 1]) k.ball([s * 0.6, 4.25, 1.2], [0.3, 0.32, 0.26], '#fdfbe6', { rough: 0.15 }).ball([s * 0.62, 4.24, 1.4], [0.14, 0.16, 0.09], '#ff3f4f', { glow: 0.6 }).ball([s * 0.62, 4.24, 1.47], [0.05, 0.1, 0.04], INK).rod([s * 0.3, 4.44, 1.42], [s * 0.92, 4.66, 1.2], 0.1, darker(G, 0.4)).ball([s * 0.24, 4.02, 2.44], [0.08, 0.06, 0.06], INK).ball([s * 0.3, 4.05, 2.34], [0.15, 0.12, 0.15], G); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.2; k.spike([x, 3.5, 2.42], [x, 3.12, 2.46], 0.09, '#fffbe0', { sides: 5 }); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.spike([s * 0.54, 3.5, 1.25 + i * 0.3], [s * 0.56, 3.16, 1.26 + i * 0.3], 0.09, '#fffbe0', { sides: 5 }); for (let i = 0; i < 3; i++) k.spike([0, 4.5 - i * 0.1, 0.9 - i * 0.4], [0, 5.0 - i * 0.12, 0.75 - i * 0.45], 0.24, O, { sides: 5 }); k.ball([0.3, 4.46, 0.8], [0.24, 0.12, 0.26], '#ff9ac0', { rough: 0.3 }); }),
    jaw: limb([0, 3.4, 0.9], (k) => { k.box([0, 3.12, 1.65], [1.0, 0.3, 1.5], darker(G, 0.12), { round: 0.8, ...o }).box([0, 3.28, 1.65], [0.78, 0.1, 1.25], '#6e2347').ball([0, 3.34, 1.8], [0.26, 0.09, 0.55], '#ff5d7a'); for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.2; k.spike([x, 3.24, 2.3], [x, 3.5, 2.32], 0.08, '#fffbe0', { sides: 5 }); } }),
    legL: limb([-0.7, 1.7, -0.4], (k) => { k.ball([-0.78, 1.5, -0.4], [0.48, 0.75, 0.62], G, o).rod([-0.82, 1.0, -0.2], [-0.82, 0.4, -0.5], 0.25, G, o).ball([-0.82, 0.2, -0.1], [0.42, 0.22, 0.65], G, o); for (const f of [-0.24, 0, 0.24]) k.spike([-0.82 + f, 0.16, 0.42], [-0.82 + f * 1.2, 0.08, 0.76], 0.12, '#fffbe0'); }),
    legR: limb([0.7, 1.7, -0.4], (k) => { k.ball([0.78, 1.5, -0.4], [0.48, 0.75, 0.62], G, o).rod([0.82, 1.0, -0.2], [0.82, 0.4, -0.5], 0.25, G, o).ball([0.82, 0.2, -0.1], [0.42, 0.22, 0.65], G, o); for (const f of [-0.24, 0, 0.24]) k.spike([0.82 + f, 0.16, 0.42], [0.82 + f * 1.2, 0.08, 0.76], 0.12, '#fffbe0'); }) }; },
};
