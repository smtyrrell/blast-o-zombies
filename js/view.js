// Draws the game in 3D. It only looks at the numbers from sim.js and never changes them.
import * as T from './vendor/three.js';
import { Crowd, Kit, plainMat } from './kit.js';
import { BOSSES, blaster, hero, zombieModel } from './models.js';
import { MOODS, REPEAT, STRETCH, blockModel, crateModel, night, skyline, stretch, thrownModel } from './places.js';
import { BLASTERS, PLACES, placeOf, lapOf } from './data.js';
import { SPOTS, squadSize } from './sim.js';

const O = new T.Object3D(), C = new T.Color(), V = new T.Vector3(), PI = Math.PI;
const ease = (a, b, dt, speed) => a + (b - a) * (1 - Math.exp(-dt * speed));
const GOO = ['#8be32f', '#a6f03c', '#6cc728'];

/** Lots of the same small thing (shots, goo, coins): one draw call for the lot. */
class Many {
  constructor(geo, mat, max) { this.mesh = new T.InstancedMesh(geo, mat, max); this.mesh.frustumCulled = false; this.max = max; this.n = 0; this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); this.mesh.setColorAt(0, C.set('#fff')); this.mesh.count = 0; }
  start() { this.n = 0; }
  put(x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0) { if (this.n >= this.max) return; O.position.set(x, y, z); O.scale.set(sx, sy, sz); O.rotation.set(rx, ry, rz); O.updateMatrix(); this.mesh.setMatrixAt(this.n, O.matrix); this.mesh.setColorAt(this.n++, C.set(color)); }
  done() { this.mesh.count = this.n; this.mesh.visible = this.n > 0; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; }
}

function lightRoom(renderer) {                                                   // soft light from every side, for shiny highlights
  const s = new T.Scene(), blob = (c, k, p, r) => { const m = new T.Mesh(new T.SphereGeometry(r, 16, 8), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(...p); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(50, 24, 12), new T.MeshBasicMaterial({ color: '#a4c6e6', side: T.BackSide }))); blob('#fff4dd', 4, [-20, 30, 20], 9); blob('#ffffff', 4, [25, 25, 10], 5);
  const floor = new T.Mesh(new T.CircleGeometry(48, 24), new T.MeshBasicMaterial({ color: '#8a9a80' })); floor.rotation.x = -PI / 2; floor.position.y = -6; s.add(floor);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, 0.04).texture; p.dispose(); return t;
}
function lights(scene, env) {
  scene.environment = env; scene.environmentIntensity = 0.5;
  const up = new T.HemisphereLight('#e2f3ff', '#9fbf74', 0.85), sun = new T.DirectionalLight('#fff0d0', 2.6); scene.add(up, sun, sun.target); return { up, sun };
}
const gateTexture = (word, top, bottom) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 144; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 144);
  g.addColorStop(0, top); g.addColorStop(1, bottom); x.fillStyle = g; x.beginPath(); x.roundRect(6, 6, 244, 132, 22); x.fill(); x.lineWidth = 10; x.strokeStyle = '#ffffff'; x.stroke();
  if (word) { x.font = '92px "Titan One", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = '#0c4a9e'; x.strokeText(word, 128, 78); x.fillStyle = '#fff'; x.fillText(word, 128, 78); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
};
const robotModel = () => { const k = new Kit(1); k.ball([0, 0, 0], [0.36, 0.32, 0.34], '#ffd23c', { rough: 0.25 }).ball([0, 0.03, -0.2], [0.27, 0.2, 0.2], '#22305e', { rough: 0.1 }).ball([-0.1, 0.05, -0.38], 0.055, '#7df3ff', { glow: 2 }).ball([0.1, 0.05, -0.38], 0.055, '#7df3ff', { glow: 2 }).rod([0, 0.3, 0], [0, 0.48, 0], 0.03, '#8d9bb3').ball([0, 0.52, 0], 0.07, '#ff3f4f', { glow: 1.4 }); for (const s of [-1, 1]) k.rod([s * 0.4, -0.05, 0.1], [s * 0.4, -0.05, -0.35], 0.09, '#8d9bb3', { rough: 0.2 }).ball([s * 0.4, -0.05, -0.42], 0.06, '#ff9d1f', { glow: 1.6 }); return k.build(); };

export class View {
  constructor(canvas, labels) {
    this.canvas = canvas; this.labels = labels; this.pen = labels.getContext('2d'); this.kit = {}; this.place = ''; this.mode = 'title'; this.shake = 0; this.slow = 0; this.level = 0; this.clock = 0;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.06; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
    this.scene = new T.Scene(); this.env = lightRoom(r); Object.assign(this, lights(this.scene, this.env)); this.cam = new T.PerspectiveCamera(50, 1, 0.3, 220); this.look = new T.Vector3(); this.eye = new T.Vector3(0, 6, 10);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); Object.assign(this.sun.shadow.camera, { left: -11, right: 11, top: 30, bottom: -14, near: 1, far: 90 }); this.sun.shadow.normalBias = 0.05; this.sun.shadow.intensity = 0.72;
    this.mat = plainMat(); this.road = []; this.crowds = {}; this.things = new Map(); this.offset = 0;
    const basic = (o) => new T.MeshBasicMaterial({ toneMapped: false, ...o });
    this.shots = new Many(new T.CapsuleGeometry(0.5, 1, 3, 8).rotateX(PI / 2), basic(), 320); this.bits = new Many(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ roughness: 0.28 }), 420); this.sparks = new Many(new T.SphereGeometry(1, 6, 4), basic({ transparent: true, opacity: 0.9 }), 260);
    const blob = new T.CircleGeometry(1, 56), bp = blob.attributes.position; for (let i = 1; i < bp.count; i++) { const a = (i - 1) / 56 * PI * 2, k = 0.8 + 0.13 * Math.sin(a * 5) + 0.07 * Math.sin(a * 8 + 1); bp.setXY(i, Math.cos(a) * k, Math.sin(a) * k); } blob.rotateX(-PI / 2);
    this.puddles = new Many(blob, new T.MeshStandardMaterial({ roughness: 0.18, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 60); this.puddles.mesh.receiveShadow = true;
    this.coins = new Many(new T.CylinderGeometry(1, 1, 0.24, 14).rotateX(PI / 2), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2, emissive: '#ff9d00', emissiveIntensity: 0.35 }), 90); this.coins.mesh.castShadow = true;
    this.dust = new Many(new T.SphereGeometry(1, 5, 4), basic({ transparent: true, opacity: 0.9 }), 110);
    this.scene.add(...[this.puddles, this.shots, this.bits, this.sparks, this.coins, this.dust].map((m) => m.mesh)); this.p = []; this.splats = []; this.gold = []; this.flying = []; this.squashed = []; this.words = []; this.bolts = []; this.feet = []; this.hits = []; this.lastHit = 0;
    this.motes = Array.from({ length: 110 }, () => [Math.random() * 26 - 13, Math.random() * 11, -Math.random() * 40 + 8, Math.random() * 7]);
    this.plus = new T.InstancedMesh(new T.PlaneGeometry(2.3, 1.3), new T.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false, side: T.DoubleSide }), 60); this.plus.frustumCulled = false; this.plus.count = 0; this.scene.add(this.plus);
    this.panes = {}; this.ring = new T.Mesh(new T.RingGeometry(0.42, 0.56, 28).rotateX(-PI / 2), basic({ color: '#ffd23c', transparent: true, opacity: 0.95, depthWrite: false })); this.scene.add(this.ring);
    this.bubble = new T.Mesh(new T.SphereGeometry(1, 28, 18), new T.MeshStandardMaterial({ color: '#7df3ff', emissive: '#2bb9ff', emissiveIntensity: 0.5, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false })); this.robot = new T.Mesh(robotModel(), this.mat); this.robot.castShadow = true;
    const tk = new Kit(1); tk.box([0, 0.36, 0], [8.2, 0.16, 1.0], '#ff5da2', { round: 0.8 }); for (let i = 0; i < 9; i++) tk.box([-3.7 + i * 0.925, 0.45, 0], [0.4, 0.04, 0.9], '#fff'); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) tk.ring([-3.7 + i * 0.925, 0.06 + j * 0.1, 0], 0.16, 0.035, '#c9d3e6', { r: [PI / 2, 0, 0], rough: 0.2 }); this.trap = new T.Mesh(tk.build(), this.mat); this.trap.castShadow = true;
    this.lane = new T.Mesh(new T.PlaneGeometry(3, 1).rotateX(-PI / 2), basic({ color: '#ff2f4d', transparent: true, opacity: 0.45, depthWrite: false })); this.scene.add(this.bubble, this.robot, this.trap, this.lane); for (const m of [this.bubble, this.robot, this.trap, this.lane, this.ring]) m.visible = false;
    this.targets = Array.from({ length: 8 }, () => { const g = new T.Group(), a = new T.Mesh(new T.RingGeometry(0.88, 1, 36).rotateX(-PI / 2), basic({ color: '#ff2f4d', transparent: true, depthWrite: false })), b = new T.Mesh(new T.CircleGeometry(1, 36).rotateX(-PI / 2), basic({ color: '#ff2f4d', transparent: true, opacity: 0.4, depthWrite: false })); g.add(a, b); g.visible = false; this.scene.add(g); return g; });
    this.resize();
  }
  geo(key, make) { return (this.kit[key] ??= make()); }

  resize() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, [2, 1.5, 1.15, 1][this.level]); this.w = w; this.h = h; this.r.setPixelRatio(d); this.r.setSize(w, h, false);
    const k = Math.min(devicePixelRatio || 1, 2); this.labels.width = w * k; this.labels.height = h * k; this.pen.setTransform(k, 0, 0, k, 0, 0); this.cam.aspect = w / h; this.frame();
  }
  frame() {                                                                    // on narrow phones, open the lens until the whole road fits
    const a = this.cam.aspect, wide = this.mode === 'run' ? 0.555 : 0.36; this.cam.fov = Math.min(74, Math.max(this.mode === 'run' ? 47 : 34, 2 * Math.atan(wide / a * (this.mode === 'run' ? 0.52 : 0.5)) * 180 / PI)); this.cam.updateProjectionMatrix();
  }
  setMode(mode) { this.mode = mode; this.frame(); this.snap = true; }

  setPlace(i, lap = 0) {
    const id = PLACES[i].id, dark = lap % 2 === 1, key = id + dark; if (key === this.place) return; this.place = key; const m = dark ? night(MOODS[id]) : MOODS[id]; this.mood = m; this.blockId = id;
    for (const o of this.road) { this.scene.remove(o); o.geometry.dispose(); }
    const two = [0, 1].map((n) => stretch(id, n, dark)); this.road = Array.from({ length: REPEAT }, (_, n) => { const o = new T.Mesh(two[n % 2], this.mat); o.receiveShadow = o.castShadow = true; o.frustumCulled = false; this.scene.add(o); return o; });
    const far = new T.Mesh(skyline(id), this.mat); far.position.set(0, -4, -104); far.scale.setScalar(1.05); this.scene.add(far); this.road.push(far); this.far = far;
    this.ground ??= (() => { const o = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-PI / 2), new T.MeshStandardMaterial({ roughness: 1 })); o.position.y = -0.4; this.scene.add(o); return o; })(); this.ground.material.color.set(m.ground);
    const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, m.sky); g.addColorStop(0.5, m.fog); g.addColorStop(1, m.fog); x.fillStyle = g; x.fillRect(0, 0, 4, 256); this.scene.background?.dispose?.(); this.scene.background = new T.CanvasTexture(c); this.scene.background.colorSpace = T.SRGBColorSpace;
    this.scene.fog = new T.Fog(m.fog, 38, 125); this.sun.color.set(m.sun); this.sun.intensity = m.sunny; this.up.color.set(m.up); this.up.groundColor.set(m.down); this.up.intensity = m.fill; this.scene.environmentIntensity = dark ? 0.35 : 0.5;
    this.splats.length = this.p.length = 0;
  }
  setHero(look) { this.lookNow = { ...look }; this.big?.mesh.removeFromParent(); this.big = new Crowd(hero(look, 2), 1); this.scene.add(this.big.mesh); this.arm(look.blaster); }
  arm(gun) { this.gun = gun; const g = hero({ ...this.lookNow, blaster: gun }, 0.62); if (this.squad) this.squad.swap(g); else { this.squad = new Crowd(g, 60); this.scene.add(this.squad.mesh); } }
  crowd(kind) { return (this.crowds[kind] ??= (() => { const c = new Crowd(zombieModel(kind, kind === 'brute' ? 1 : 0.62), kind === 'brute' ? 14 : 180); this.scene.add(c.mesh); return c; })()); }

  // ---- little effects
  puff(x, y, z, n, colors, { speed = 4, up = 4, size = 0.16, life = 0.7, fall = 14, glow = false } = {}) { for (let i = 0; i < n && this.p.length < 640; i++) { const a = Math.random() * PI * 2, s = speed * (0.35 + Math.random() * 0.65); this.p.push({ x, y, z, vx: Math.cos(a) * s, vy: up * (0.5 + Math.random()), vz: Math.sin(a) * s, size: size * (0.5 + Math.random()), life: life * (0.6 + Math.random() * 0.6), t: 0, fall, color: colors[Math.floor(Math.random() * colors.length)], glow }); } }
  word(text, x, y, z, color = '#fff', size = 26) { this.words.push({ text, x, y, z, color, size, t: 0 }); if (this.words.length > 14) this.words.shift(); }
  /** "+3" and "-2" pops. Ones that come close together add up instead of piling on top of each other. */
  count(n, x, z, size) {
    const w = this.words.find((o) => o.n && o.n > 0 === n > 0 && o.t < 0.6); if (w) { w.n += n; w.size = Math.max(w.size, Math.min(50, size + 2)); w.t = Math.min(w.t, 0.12); w.text = (w.n > 0 ? '+' : '') + w.n; return; }
    this.word((n > 0 ? '+' : '') + n, x, n > 0 ? 2.4 : 3, z, n > 0 ? '#7df3ff' : '#ff5d6c', size); this.words.at(-1).n = n;
  }
  /** Turn something that happened in the game into goo, sparks and words. */
  happen(e, g) {
    const z = -(e.d ?? 0), size = squadSize(g.n);
    switch (e.type) {
      case 'splat': this.puff(e.x, 0.9, z, e.big ? 26 : 9, GOO, { speed: e.big ? 5.5 : 3.4, up: e.big ? 6 : 4.2, size: e.big ? 0.26 : 0.17 }); this.splats.push({ x: e.x, z, r: (e.big ? 1.3 : 0.5) + Math.random() * 0.35, a: Math.random() * 6, t: 0, color: GOO[2] }); if (this.splats.length > 60) this.splats.shift(); this.squashed.push({ kind: e.kind, x: e.x, z, t: 0, big: e.big }); break;
      case 'boing': this.flying.push({ kind: e.kind, x: e.x, z, y: 0, vy: 15 + Math.random() * 5, vx: (Math.random() - 0.5) * 5, spin: (Math.random() - 0.5) * 14, t: 0, big: e.big }); if (Math.random() < 0.35) this.word('BOING!', e.x, 2.5, z, '#ff8ac0', 28); break;
      case 'hit': if (this.clock - this.lastHit > 0.055) { this.lastHit = this.clock; this.hits.push({ text: '-' + Math.max(1, Math.round(e.dmg * 10)), x: e.x + (Math.random() - 0.5) * (e.boss ? 1.6 : 0.7), y: e.boss ? 1.2 + Math.random() * 2 : 1.7, z, color: Math.random() < 0.5 ? '#ffe14d' : '#ff5d4d', t: 0 }); if (this.hits.length > 16) this.hits.shift(); } break;
      case 'ping': this.puff(e.x, 0.95, z + 0.3, 2, [BLASTERS[e.gun].color, '#ffffff'], { speed: 2.2, up: 1.6, size: 0.09, life: 0.25, glow: true }); break;
      case 'burst': { const c = BLASTERS[e.gun].color, hot = e.gun === 'rocket'; this.puff(e.x, 0.8, z, hot ? 16 : 11, hot ? ['#ffd23c', '#ff8a1f', '#ff5a3c', '#fff3c0'] : [c, ...GOO], { speed: hot ? 6.5 : 4.4, up: 4, size: hot ? 0.24 : 0.17, life: 0.42, glow: hot }); if (hot) this.shake = Math.max(this.shake, 0.12); break; }
      case 'coins': for (let i = 0; i < Math.min(e.coins, 9) && this.gold.length < 80; i++) this.gold.push({ x: e.x + (Math.random() - 0.5) * 0.7, y: 0.6, z: z + (Math.random() - 0.5) * 0.5, vx: (Math.random() - 0.5) * 3, vy: 4 + Math.random() * 3.5, t: -i * 0.03 }); break;
      case 'smash': this.puff(e.x, 1.2, z, 26, e.bump ? ['#c9d3e6', '#8d9bb3', '#fff'] : ['#ffd23c', '#ff8a1f', '#fff', '#c9d3e6'], { speed: 6, up: 6, size: 0.24, life: 0.8 }); this.shake = Math.max(this.shake, 0.3); if (!e.bump) this.word('SMASH!', e.x, 3, z, '#ffd23c', 34); break;
      case 'gun': this.puff(e.x, 1.2, z, 30, ['#7a4be0', '#ffd23c', BLASTERS[e.gun].color, '#fff'], { speed: 6, up: 6, size: 0.22, life: 0.9 }); this.arm(e.gun); this.word(e.same ? 'BLASTER UP!' : BLASTERS[e.gun].name + '!', 0, 3.4, -2, BLASTERS[e.gun].color, 38); break;
      case 'gate': if (e.op === '-') this.count(-e.v, e.x, 0, 46); else { this.count(e.v, e.x, 0, e.small ? 32 : 48); this.puff(g.x, 0.4, 0, e.small ? 6 : 22, ['#7df3ff', '#ffffff', '#ffd23c'], { speed: 2 + size, up: 6, size: 0.11, life: 0.6, fall: 4, glow: true }); } break;
      case 'flip': this.word('+!', e.x, 2.8, z, '#7df3ff', 44); this.puff(e.x, 1.2, z, 14, ['#7df3ff', '#fff'], { glow: true }); break;
      case 'ouch': this.count(-e.count, e.x, z, 28 + Math.min(e.count, 10) * 2); this.puff(e.x, 0.9, z, 6 + e.count, ['#ffffff', '#ffd9a0', '#d9e2f5'], { speed: 3.5, up: 3 }); this.shake = Math.max(this.shake, 0.1 + e.count * 0.02); break;
      case 'heart': this.shake = 0.6; for (let i = 0; i < 26; i++) this.puff(g.x, 0.6, -1 - Math.random() * 6, 3, GOO, { speed: 7, up: 5, size: 0.24, life: 0.8 }); break;
      case 'backup': this.word('BACKUP! +' + e.count, g.x, 3.2, 0, '#ffd23c', 40); break;
      case 'heal': this.word('+1 HEART', e.x, 3.6, z, '#ff7aa8', 34); break;
      case 'crash': this.puff(e.x, 0.5, 0, 24, { pencil: ['#ffc02e', '#ff8ab0', '#fff'], pie: ['#fff6e0', '#ffffff', '#ff5da2'], snowball: ['#ffffff', '#d5ecff'], lava: ['#ff7a1f', '#ffd23c', '#5a3a42'] }[e.what], { speed: 6, up: 5, size: 0.25, life: 0.7 }); this.shake = Math.max(this.shake, 0.32); break;
      case 'roar': this.shake = 0.5; break;
      case 'charge': this.shake = 0.35; break;
      case 'win': for (let i = 0; i < 7; i++) this.puff(e.x + (Math.random() - 0.5) * 3, 1 + i * 0.6, z, 26, i % 2 ? GOO : ['#ffd23c', '#ff5da2', '#3fc8ff', '#fff'], { speed: 9, up: 9, size: 0.32, life: 1.3 }); this.shake = 0.9; this.word('SPLAAAT!', e.x, 4.5, z, '#a6f03c', 60); break;
      case 'bolt': this.bolts.push({ x: e.x, z, t: 0 }); break;
    }
  }

  // ---- one picture
  draw(g, dt, now) {
    this.clock += dt; const run = this.mode === 'run', clock = this.clock;
    if (run) { this.setPlace(placeOf(g.wave), lapOf(g.wave)); this.offset = (this.offset + (g.road || 0) * dt) % (STRETCH * REPEAT); }
    for (let i = 0; i < REPEAT; i++) { let z = this.offset - i * STRETCH; while (z > STRETCH) z -= STRETCH * REPEAT; this.road[i].position.z = z; }
    for (const c of Object.values(this.crowds)) c.start();
    if (run) this.drawRun(g, dt, clock); else this.drawPose(g, dt, clock);
    this.effects(run ? g.road || 0 : 0, dt, g); for (const c of Object.values(this.crowds)) c.done();
    this.moveCamera(g, dt, run); this.r.render(this.scene, this.cam); this.write(g, dt, run); this.pace(dt);
  }

  drawPose(g, dt, clock) {
    this.squad.start(); this.squad.done(); this.ring.visible = this.bubble.visible = this.robot.visible = this.trap.visible = this.lane.visible = false; this.plus.count = 0; for (const t of this.targets) t.visible = false; for (const s of [this.shots, this.coins]) { s.start(); s.done(); }
    for (const [k, o] of this.things) { this.scene.remove(o); this.things.delete(k); }
    this.big.start(); this.big.put(0, 0, 0, { turn: g.turn ?? 0.35, phase: clock * 2.4, step: 0.12, size: 1.25 }); this.big.done(); this.big.mesh.visible = true;
    if (this.mode === 'title') { const kinds = PLACES[g.place || 0].zombies; for (let i = 0; i < 16; i++) { const lane = ((i * 37) % 16) / 15 * 7 - 3.5, z = ((clock * (0.5 + (i % 4) * 0.13) + i * 2.3) % 30) - 34; this.crowd(kinds[i % 2]).put(lane, 0, z, { phase: clock * 5 + i, step: 0.6, turn: Math.sin(i) * 0.2 }); } }
  }

  drawRun(g, dt, clock) {
    if (this.big) this.big.mesh.visible = false; const moving = (g.road || 0) > 0, air = g.gadgets.jet?.on > 0 ? 1 : 0; this.air = ease(this.air || 0, air, dt, 6); const y = this.air * 2.5;
    // your squad
    const lean = (g.goal - g.x) * 0.04, s = this.squad; s.start(); const hurt = g.safe > 0 && Math.sin(clock * 30) > 0;
    for (let i = 0; i < g.n; i++) { const f = (this.feet[i] ??= { x: g.x, z: 1.2, s: 0 }); f.x = ease(f.x, g.x + SPOTS[i][0], dt, 14 - Math.min(i, 40) * 0.12); f.z = ease(f.z, -SPOTS[i][1], dt, 8); f.s = Math.min(1, f.s + dt * 4.5); const pop = f.s < 1 ? 1 + Math.sin(f.s * PI) * 0.35 : 1; s.put(f.x, y + (air ? Math.sin(clock * 7 + i) * 0.12 : 0), f.z, { turn: PI - lean * 2, phase: clock * (moving ? 12 : 3) + i * 1.7, step: moving && !air ? 0.85 : 0.14, size: (i ? 0.68 : 0.86) * f.s * pop, lean: air ? 0.35 : moving ? 0.1 : 0.04, tint: '#ffffff', mix: hurt ? 0.6 : 0 }); if (air && Math.random() < 0.5) this.puff(f.x, y - 0.1, f.z + 0.3, 1, ['#ff9d1f', '#ffd23c'], { speed: 0.6, up: -3, size: 0.16, life: 0.25, fall: 0, glow: true }); }
    this.feet.length = g.n; s.done(); this.ring.visible = !g.over; this.ring.position.set(this.feet[0]?.x ?? 0, 0.06, this.feet[0]?.z ?? 0); this.ring.scale.setScalar(1 + Math.sin(clock * 5) * 0.08);
    // zombies
    for (const z of g.zombies) this.crowd(z.kind).put(z.x, 0, -z.d, { turn: Math.max(-0.7, Math.min(0.7, (g.x - z.x) * (z.d < 14 ? 0.12 : 0.02))), phase: clock * (z.fast ? 13 : 6) * (z.cold ? 0.4 : 1) + z.id * 1.3, step: z.fast ? 0.95 : 0.62, lean: z.fast ? 0.3 : 0.08, size: z.kind === 'brute' ? 1.65 : 0.95, tint: z.flash ? '#ffffff' : '#7fdcff', mix: z.flash ? 0.65 : z.cold ? 0.5 : 0 });
    // shots
    this.shots.start(); for (const b of g.shots) { const c = BLASTERS[b.gun], k = b.gun === 'rocket' ? 0.3 : b.gun === 'goo' ? 0.34 : b.gun === 'spinner' ? 0.13 : 0.17; this.shots.put(b.x, 0.98 + (b.high ? y * Math.max(0, 1 - b.d / 12) : 0), -b.d, k, k, b.gun === 'goo' ? k * 0.8 : k * 2.6, c.color, 0, -b.vx * 0.03, 0); if (b.gun === 'rocket' && Math.random() < 0.6) this.puff(b.x, 1, -b.d + 0.6, 1, ['#ffd23c', '#dcd7e8'], { speed: 0.5, up: 0.4, size: 0.13, life: 0.3, fall: 0, glow: true }); } this.shots.done();
    this.gates(g, clock); this.boxes(g, dt, clock); this.bossNow(g, dt, clock);
    // gadgets
    const bub = this.bubble, on = g.gadgets.shield?.on || 0; bub.visible = on > 0; if (on) { const r = squadSize(g.n) + 1.15; bub.position.set(g.x, 0.7, 0); bub.scale.setScalar(r * (1 + Math.sin(clock * 9) * 0.025)); bub.material.opacity = on < 1 ? 0.08 + 0.14 * (Math.sin(clock * 22) > 0) : 0.2; }
    this.trap.visible = !!g.trap; if (g.trap) { this.trap.position.set(0, Math.abs(Math.sin(clock * 9)) * 0.08, -g.trap.d); }
    this.robot.visible = g.gadgets.robot?.on > 0; if (this.robot.visible) { this.robot.position.set(ease(this.robot.position.x, g.x + 1.5 + squadSize(g.n) * 0.4, dt, 5), 2.6 + Math.sin(clock * 4) * 0.18, 0.2); this.robot.rotation.y = Math.sin(clock * 3) * 0.2; }
  }

  gates(g) {
    const small = g.gates.filter((e) => e.small && e.d > -1.5).sort((a, b) => b.d - a.d); this.plusTex ??= (this.plus.material.map = gateTexture('+1', 'rgba(60,190,255,.62)', 'rgba(20,120,255,.88)'));
    small.slice(0, 60).forEach((e, i) => { O.position.set(e.x, 0.8, -e.d); O.rotation.set(-0.28, 0, 0); O.scale.setScalar(1); O.updateMatrix(); this.plus.setMatrixAt(i, O.matrix); }); this.plus.count = Math.min(small.length, 60); this.plus.instanceMatrix.needsUpdate = true;
    const live = new Set(); for (const e of g.gates) {
      if (e.small || e.d < -1.5) continue; live.add(e.id); let o = this.things.get('g' + e.id); const kind = e.op === '-' ? 'bad' : e.op === 'x' ? 'gold' : 'good';
      if (!o) { o = new T.Mesh(this.geo('pane', () => new T.PlaneGeometry(1, 2.1)), null); o.renderOrder = 1; o.scale.x = e.w; this.things.set('g' + e.id, o); this.scene.add(o); }
      o.material = this.panes[kind] ??= new T.MeshBasicMaterial({ map: gateTexture('', ...{ good: ['rgba(80,205,255,.55)', 'rgba(20,130,255,.85)'], bad: ['rgba(255,110,130,.55)', 'rgba(255,40,80,.85)'], gold: ['rgba(255,225,110,.6)', 'rgba(255,150,20,.88)'] }[kind]), transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide }); o.position.set(e.x, 1.12, -e.d); o.scale.y = e.flash ? 1.06 : 1;
    }
    for (const [k, o] of this.things) if (k[0] === 'g' && !live.has(+k.slice(1))) { this.scene.remove(o); this.things.delete(k); }
  }
  boxes(g, dt, clock) {
    const live = new Set(), keep = (key, make) => { live.add(key); let o = this.things.get(key); if (!o) { o = make(); this.things.set(key, o); this.scene.add(o); } return o; }, solid = (geo) => { const m = new T.Mesh(geo, this.mat); m.castShadow = m.receiveShadow = true; return m; };
    for (const c of g.crates) { const o = keep('c' + c.id, () => { const q = new T.Group(), top = solid(this.geo('gun' + c.gun, () => blaster(c.gun, '#ff8a1f', 1))), halo = new T.Mesh(this.geo('halo', () => new T.CircleGeometry(1, 24)), (this.haloMat ??= new T.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false }))); top.scale.setScalar(1.75); top.position.y = 2.25; halo.position.set(0, 2.25, -0.25); q.add(solid(this.geo('crate', crateModel)), halo, top); q.top = top; q.halo = halo; return q; }); o.position.set(c.x, 0, -c.d); o.top.rotation.set(0, PI / 2 + Math.sin(clock * 2 + c.id) * 0.5, 0.12); o.top.position.y = 2.25 + Math.sin(clock * 3 + c.id) * 0.1; o.halo.scale.setScalar(1.05 + Math.sin(clock * 5) * 0.07); o.scale.setScalar(c.flash ? 1.05 : 1); }
    for (const b of g.blocks) { const o = keep('b' + b.id, () => solid(this.geo('block' + this.blockId, () => blockModel(this.blockId)))); o.position.set(b.x, 0, -b.d); o.rotation.y = Math.sin(b.id) * 0.2; o.scale.set(b.flash ? 1.05 : 1, b.flash ? 0.97 : 1, b.flash ? 1.05 : 1); }
    for (const [k, o] of this.things) if ((k[0] === 'c' || k[0] === 'b') && !live.has(k)) { this.scene.remove(o); this.things.delete(k); }
    this.targets.forEach((t, i) => { const b = g.booms[i]; t.visible = !!b; if (!b) return; const p = Math.min(1, b.t / b.fuse); t.position.set(b.x, 0.07, 0); t.scale.setScalar(b.r); t.children[1].scale.setScalar(Math.max(0.05, p)); t.children[0].material.opacity = 0.6 + 0.4 * Math.sin(clock * 20); });
    g.booms.forEach((b, i) => { const o = keep('t' + i + b.what, () => solid(this.geo('thrown' + b.what, () => thrownModel(b.what)))), p = Math.min(1, b.t / b.fuse); o.position.set(b.fromX + (b.x - b.fromX) * p, 3 * (1 - p) + Math.sin(p * PI) * 5.5 + 0.3, -b.fromD * (1 - p)); o.rotation.set(clock * 7, 0, clock * 5); }); for (const [k, o] of this.things) if (k[0] === 't' && !live.has(k)) { this.scene.remove(o); this.things.delete(k); }
  }
  bossNow(g, dt, clock) {
    const b = g.boss; for (const [k, o] of this.things) if (k[0] === 'B' && k !== 'B' + b?.kind) { this.scene.remove(o); this.things.delete(k); } this.lane.visible = false; if (!b) return;
    let o = this.things.get('B' + b.kind); if (!o) { o = new T.Group(); o.mat = plainMat(); o.bits = {}; for (const [n, { geo, joint }] of Object.entries(BOSSES[b.kind]())) { const m = new T.Mesh(geo, o.mat); m.position.set(...joint); m.home = joint; m.castShadow = m.receiveShadow = true; o.add(m); o.bits[n] = m; } this.things.set('B' + b.kind, o); this.scene.add(o); }
    const lap = lapOf(g.wave), walk = b.act === 'walk' || b.act === 'charge' || b.act === 'back', t = clock * (b.act === 'charge' ? 16 : walk ? 7 : 2.6), sw = walk ? 0.55 : 0.08, q = o.bits, throwing = g.booms.length ? Math.max(0, 1 - Math.min(...g.booms.map((v) => v.t)) * 2.4) : 0, aim = b.act === 'aim' ? 1 : 0;
    o.position.set(b.x, Math.abs(Math.sin(t)) * (walk ? 0.22 : 0.05), -b.d); o.scale.setScalar(1.12 + Math.min(lap, 3) * 0.12 + (b.flash ? 0.02 : 0)); o.rotation.set(aim * -0.12, (g.x - b.x) * 0.06 + (b.kind === 'trex' ? 0.12 : 0), Math.sin(t) * 0.04); o.mat.emissive.set(b.flash ? '#5a4030' : b.angry ? '#3a0508' : '#000000');
    q.legL.rotation.x = Math.sin(t) * sw; q.legR.rotation.x = -Math.sin(t) * sw; q.head.rotation.set(Math.sin(t * 0.7) * 0.05 - aim * 0.25, Math.sin(clock * 1.3) * 0.12, Math.sin(clock * 1.7) * 0.05); if (q.armL) { q.armL.rotation.x = -0.15 + Math.sin(t + 1) * 0.12; q.armR.rotation.x = -throwing * 1.5 + Math.sin(t) * 0.1; }
    if (q.jaw) q.jaw.rotation.x = 0.12 + Math.abs(Math.sin(clock * (b.act === 'charge' ? 14 : 3))) * (b.act === 'fight' ? 0.18 : 0.42) + q.head.rotation.x;
    if (b.act === 'aim' || b.act === 'charge') { this.lane.visible = true; this.lane.position.set(b.aim, 0.05, -b.hold / 2); this.lane.scale.z = b.hold; this.lane.material.opacity = 0.3 + 0.2 * Math.sin(clock * 22); }
  }

  effects(road, dt, g) {
    this.bits.start(); this.sparks.start(); for (const p of this.p) { p.t += dt; p.vy -= p.fall * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz + road) * dt; if (p.y < 0.06 && p.fall) { p.y = 0.06; p.vy = p.vx = p.vz = 0; } const s = p.size * Math.min(1, (p.life - p.t) / p.life * 2); if (s > 0) (p.glow ? this.sparks : this.bits).put(p.x, p.y, p.z, s, s, s, p.color); } this.p = this.p.filter((p) => p.t < p.life); this.bits.done(); this.sparks.done();
    this.puddles.start(); for (const s of this.splats) { s.t += dt; s.z += road * dt; const r = s.r * Math.min(1, s.t * 9) * Math.min(1, Math.max(0, 9 - s.t)); if (r > 0) this.puddles.put(s.x, 0.035, s.z, r, 1, r, s.color, 0, s.a, 0); } this.splats = this.splats.filter((s) => s.t < 9 && s.z < 9); this.puddles.done();
    this.coins.start(); const hx = this.feet[0]?.x || 0; for (const c of this.gold) { c.t += dt; if (c.t < 0) continue; if (c.t < 0.45) { c.vy -= 15 * dt; c.x += c.vx * dt; c.y = Math.max(0.3, c.y + c.vy * dt); c.z += road * dt; } else { const k = 1 - Math.exp(-dt * (5 + c.t * 9)); c.x += (hx - c.x) * k; c.y += (1.4 - c.y) * k; c.z += (0 - c.z) * k; } if (this.mode === 'run') this.coins.put(c.x, c.y, c.z, 0.26, 0.26, 0.26, '#ffd23c', 0, c.t * 9, 0); } this.gold = this.gold.filter((c) => c.t < 1.15); if (this.mode === 'run') this.coins.done();
    for (const f of this.flying) { f.t += dt; f.vy -= 13 * dt; f.y += f.vy * dt; f.x += f.vx * dt; f.z -= dt * 3; this.crowd(f.kind).put(f.x, Math.max(0, f.y), f.z, { tilt: f.spin * f.t, phase: f.t * 24, step: 1.1, size: f.big ? 1.65 : 0.95 }); } this.flying = this.flying.filter((f) => f.y > -0.5 && f.t < 4);
    for (const s of this.squashed) { s.t += dt; s.z += road * dt; this.crowd(s.kind).put(s.x, 0, s.z, { squash: Math.max(0.12, 1 - s.t * 6), step: 0, size: (s.big ? 1.65 : 0.95) * (1 + s.t), tint: GOO[1], mix: 0.8 }); } this.squashed = this.squashed.filter((s) => s.t < 0.16);
    for (const b of this.bolts) { b.t += dt; const r = this.robot.position, n = 7; if (this.robot.visible) for (let i = 0; i < n; i++) if (this.sparks.n < this.sparks.max) { const t = i / n; this.sparks.put(r.x + (b.x - r.x) * t, r.y + (1 - r.y) * t, r.z + (b.z - r.z) * t, 0.09, 0.09, 0.09, i % 2 ? '#ffd23c' : '#fff'); } } this.bolts = this.bolts.filter((b) => b.t < 0.07); this.sparks.done();
    const d = this.mood?.dust; this.dust.start(); if (d) for (const m of this.motes) { const t = this.clock + m[3]; if (d === 'ember') { m[1] += dt * 1.1; if (m[1] > 11) m[1] = 0; } else { m[1] -= dt * (d === 'snow' ? 1.6 : 0.9); if (m[1] < 0) m[1] = 11; } m[2] += road * dt; if (m[2] > 9) m[2] -= 48; const s = d === 'confetti' ? 0.055 : d === 'snow' ? 0.06 : 0.045; this.dust.put(m[0] + Math.sin(t) * 0.5, m[1], m[2], s, d === 'confetti' ? s * (0.3 + Math.abs(Math.sin(t * 4))) : s, s, d === 'snow' ? '#ffffff' : d === 'ember' ? '#ffb347' : ['#ff5d8f', '#ffd23c', '#3fc8ff', '#a86bff'][Math.floor(m[3])  % 4]); } this.dust.done();
  }

  moveCamera(g, dt, run) {
    const fast = this.snap ? 1e3 : 5; this.snap = false; const tall = this.h / this.w;
    if (run) { V.set(g.x * 0.22, 8.4, 9.0); this.want = [V.x, V.y, V.z, g.x * 0.3, 0.2, -8.2]; } else if (this.mode === 'build') this.want = tall > 1 ? [0, 1.7, 11.4, 0, 0, 0] : [1.7, 2, 10, 1.7, 1.35, 0]; else this.want = tall > 1 ? [0, 2.0, 10.2, 0, 0.95, 0] : [-1.6, 2, 10, -1.6, 1.4, 0];
    const w = this.want; this.eye.set(ease(this.eye.x, w[0], dt, fast), ease(this.eye.y, w[1], dt, fast), ease(this.eye.z, w[2], dt, fast)); this.look.set(ease(this.look.x, w[3], dt, fast), ease(this.look.y, w[4], dt, fast), ease(this.look.z, w[5], dt, fast));
    this.shake = Math.max(0, this.shake - dt * 1.6); const s = this.shake * 0.45; this.cam.position.set(this.eye.x + (Math.random() - 0.5) * s, this.eye.y + (Math.random() - 0.5) * s, this.eye.z); this.cam.lookAt(this.look);
    const m = this.sun; m.position.set(-9, 20, 12 - 6); m.target.position.set(0, 0, run ? -9 : -4); m.position.z += m.target.position.z;
  }

  // ---- numbers and words, drawn flat on top so they are always easy to read
  spot(x, y, z) { V.set(x, y, z).project(this.cam); return V.z > 1 ? null : [(V.x + 1) / 2 * this.w, (1 - V.y) / 2 * this.h, this.h / (2 * Math.tan(this.cam.fov * PI / 360)) / Math.max(1, this.cam.position.distanceTo(O.position.set(x, y, z)))]; }
  text(s, x, y, size, color, edge = '#24143f') { const p = this.pen; p.font = `${size}px "Titan One", sans-serif`; p.lineWidth = Math.max(3, size * 0.2); p.strokeStyle = edge; p.strokeText(s, x, y); p.fillStyle = color; p.fillText(s, x, y); }
  write(g, dt, run) {
    const p = this.pen; p.clearRect(0, 0, this.w, this.h); if (!run) { this.words.length = this.hits.length = 0; return; } p.textAlign = 'center'; p.textBaseline = 'middle'; p.lineJoin = 'round'; const show = [];
    for (const e of g.gates) if (!e.small && !e.used && e.d > -1) show.push([e.d, e.x, 1.12, (e.op === 'x' ? 'x' : e.op) + e.v, 1.25, '#ffffff', e.op === '-' ? '#8c0f2c' : e.op === 'x' ? '#9a4b00' : '#0c4a9e']);
    for (const c of g.crates) show.push([c.d - 0.8, c.x, 0.78, String(Math.ceil(c.hp)), 0.82, '#ffffff', '#3a1a80']); for (const b of g.blocks) show.push([b.d - 1, b.x, 0.42, String(Math.ceil(b.hp)), 0.85, '#ffffff', '#24143f']);
    for (const [d, x, y, s, k, c, e] of show.sort((a, b) => b[0] - a[0])) { const q = d < 60 && this.spot(x, y, -d); if (q) this.text(s, q[0], q[1], Math.max(7, q[2] * k), c, e); }
    for (const h of this.hits) { h.t += dt; const q = this.spot(h.x, h.y + h.t * 1.6, h.z); if (q) { p.globalAlpha = Math.min(1, (0.6 - h.t) * 4); this.text(h.text, q[0], q[1], Math.max(12, Math.min(22, q[2] * 0.42)), h.color); p.globalAlpha = 1; } } this.hits = this.hits.filter((h) => h.t < 0.58);
    if (g.n > 1 && !g.over) { const q = this.spot(g.x, 2.35 + (this.air || 0) * 2.5, -squadSize(g.n) * 0.9); if (q) this.text(String(g.n), q[0], q[1], 26, '#ffffff'); }
    for (const w of this.words) { w.t += dt; const q = this.spot(w.x, w.y + w.t * 1.3, w.z); if (!q) continue; const pop = w.t < 0.15 ? 0.5 + w.t / 0.15 * 0.7 : Math.max(1, 1.2 - (w.t - 0.15) * 1.5), size = Math.min(w.size, this.w * 0.11) * pop; p.globalAlpha = Math.min(1, (1.15 - w.t) * 3); p.font = `${size}px "Titan One", sans-serif`; const half = p.measureText(w.text).width / 2 + 12; this.text(w.text, Math.max(half, Math.min(this.w - half, q[0])), Math.max(110, q[1]), size, w.color); p.globalAlpha = 1; } this.words = this.words.filter((w) => w.t < 1.1);
  }
  pace(dt) {                                                                   // if the phone is struggling, draw a little less sharply
    this.slow = this.slow * 0.97 + dt * 0.03; this.held = (this.held || 0) + dt; if (this.level < 3 && this.held > 3 && this.slow > 0.0245) { this.level++; this.held = 0; if (this.level === 3) { this.sun.castShadow = false; } else if (this.level === 2) { this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } this.resize(); }
  }
}

/** Little pictures for the shop and the hero builder. */
export class Photos {
  constructor(size = 176) { this.r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); this.r.setSize(size, size, false); this.r.toneMapping = T.NeutralToneMapping; this.r.toneMappingExposure = 1.1; this.scene = new T.Scene(); const { sun } = lights(this.scene, lightRoom(this.r)); sun.position.set(-4, 8, 7); this.cam = new T.PerspectiveCamera(26, 1, 0.1, 50); this.mat = plainMat(); this.done = {}; }
  take(key, make, { from = [0, 1.2, 6], at = [0, 1.2, 0], turn = 0.4, who = false, fit = false } = {}) {
    if (this.done[key]) return this.done[key]; let o; const geo = make(); if (fit) { geo.center(); geo.computeBoundingSphere(); const k = 1 / geo.boundingSphere.radius; geo.scale(k, k, k); from = [0, 0.8, 4.3]; at = [0, 0, 0]; } if (who) { const c = new Crowd(geo, 1, false); c.start(); c.put(0, 0, 0, { turn, step: 0.05 }); c.done(); o = c.mesh; geo.dispose(); } else { o = new T.Mesh(geo, this.mat); o.rotation.y = turn; }
    this.scene.add(o); this.cam.position.set(...from); this.cam.lookAt(...at); this.r.render(this.scene, this.cam); this.scene.remove(o); o.geometry.dispose(); return (this.done[key] = this.r.domElement.toDataURL('image/webp', 0.9));
  }
}
