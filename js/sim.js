// The whole game with no pictures and no sound: just positions and numbers. main.js calls step() and
// view.js draws what is here, so the tests can play hundreds of games in a second.
import { BLASTERS, GADGETS, PLACES, TOUGH, isBossWave, lapOf, levelBoost, placeOf, tough } from './data.js';

export const ROAD = 4.1, FAR = 60, LANES = [-2.7, 0, 2.7], RUN = 5.6;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Where each squad member stands, hero first: a sunflower pattern keeps everyone snug. */
export const SPOTS = Array.from({ length: TOUGH.maxSquad }, (_, i) => { const r = 0.4 * Math.sqrt(i), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r * 0.9]; });
export const squadSize = (n) => 0.42 + 0.4 * Math.sqrt(Math.max(0, n - 1)) * 0.86;

/** gear: { blaster, levels: {zapper: 1}, gadgets: {shield: 1}, powers: {hearts: 0, power: 0, buddies: 0, speed: 0} } */
export function newRun(gear = {}, seed = 1) {
  const p = { hearts: 0, power: 0, buddies: 0, speed: 0, ...gear.powers }, id = gear.blaster || 'zapper';
  const g = {
    rnd: dice(seed), t: 0, wave: 0, dist: 0, script: [], x: 0, goal: 0, n: 1 + p.buddies * 2, hearts: TOUGH.hearts + p.hearts, maxHearts: TOUGH.hearts + p.hearts,
    power: 1 + p.power * 0.12, feet: 9 + p.speed * 3, gun: { id, lvl: gear.levels?.[id] || 1 }, picked: id, fire: 0, safe: 0, over: false, rest: 0,
    zombies: [], gates: [], crates: [], blocks: [], shots: [], booms: [], boss: null, trap: null, robotFire: 0,
    gadgets: Object.fromEntries(Object.entries(gear.gadgets || {}).filter(([, l]) => l).map(([k, lvl]) => [k, { lvl, wait: 0, on: 0 }])),
    coins: 0, kills: 0, id: 0, events: [],
  };
  nextWave(g); return g;
}
/** How much the whole squad's blasting does in a second. */
export const dmgNow = (g) => { const b = BLASTERS[g.gun.id]; return b.dmg * (b.fan || 1) * b.rate * levelBoost(g.gun.lvl) * g.power * g.n; };
/** After a visit to the shop in the middle of a game: put the new things on. */
export function regear(g, gear) {
  const p = { hearts: 0, power: 0, buddies: 0, speed: 0, ...gear.powers }, more = TOUGH.hearts + p.hearts - g.maxHearts;
  g.maxHearts += more; g.hearts += more; g.power = 1 + p.power * 0.12; g.feet = 9 + p.speed * 3;
  for (const [k, lvl] of Object.entries(gear.gadgets || {})) if (lvl) g.gadgets[k] = { wait: 0, on: 0, ...g.gadgets[k], lvl };
  if (gear.blaster !== g.picked) { g.picked = gear.blaster; g.gun = { id: gear.blaster, lvl: Math.max(g.gun.lvl, gear.levels?.[gear.blaster] || 1) }; }
}
const say = (g, type, more) => g.events.push({ type, ...more });
const pay = (g, coins, x, d) => { coins = Math.max(1, Math.round(coins)); g.coins += coins; say(g, 'coins', { coins, x, d }); };
const purse = (g) => 1 + (g.wave - 1) * 0.07;

// ---------------------------------------------------------------- building a wave
function nextWave(g) {
  g.wave++; g.dist = 0; g.script = []; const w = g.wave, R = g.rnd, place = PLACES[placeOf(w)], hp = tough(w);
  const put = (at, list, thing) => g.script.push({ at, list, thing });
  const horde = (at, x, rows, cols = 3, o = {}) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) put(at + r * 0.95, 'zombies', { kind: place.zombies[R() < 0.5 ? 0 : 1], x: x + (c - (cols - 1) / 2) * 0.82 + (R() - 0.5) * 0.3, r: 0.36, hp: TOUGH.zombie * hp, bite: 1, pace: 0.7 + R() * 0.5, off: R() * 2 - 1, ...o }); };
  const runners = (at, count) => { for (let i = 0; i < count; i++) put(at + i * 0.55, 'zombies', { kind: place.zombies[0], x: (R() * 2 - 1) * 3.4, r: 0.34, hp: TOUGH.zombie * 0.6 * hp, bite: 1, pace: 3.2 + R(), off: R() * 2 - 1, fast: true }); };
  const brute = (at, x) => put(at, 'zombies', { kind: 'brute', x, r: 0.8, hp: TOUGH.zombie * 11 * hp, bite: 5, pace: 0.3, off: 0 });
  const stream = (at, x, count) => { for (let i = 0; i < count; i++) put(at + i * 1.75, 'gates', { op: '+', v: 1, x, w: 2.3, small: true }); };
  const pair = (at) => {
    const plus = () => ({ op: '+', v: 2 + Math.floor(R() * 3 + w * 0.12) }), minus = () => ({ op: '-', v: 3 + Math.floor(R() * 4 + w * 0.5) }), twice = () => ({ op: 'x', v: 2 }), kinds = [[plus, minus], [plus, plus], [minus, minus], [twice, plus]], pick = kinds[w === 1 ? 0 : Math.floor(R() * (g.n < 12 ? 4 : 3))], flip = R() < 0.5;
    const id = ++g.id; pick.forEach((f, i) => put(at, 'gates', { ...f(), x: (i === 0) === flip ? -2.05 : 2.05, w: 3.9, pair: id, dents: 0 }));
  };
  const mine = BLASTERS[g.picked].price, guns = Object.keys(BLASTERS).filter((k) => k === g.picked || (BLASTERS[k].price >= mine && (w > 3 || k !== 'rocket'))), crate = (at, x) => { const id = guns[Math.floor(R() * guns.length)]; put(at, 'crates', { x, r: 1.0, gun: id, hp: TOUGH.crate * hp * (0.8 + R() * 0.4) }); };
  const block = (at, x) => put(at, 'blocks', { x, r: 1.1, hp: TOUGH.block * hp * (0.85 + R() * 0.3) });

  const rows = Math.min(2 + Math.floor(w * 0.6), 11), parts = {
    lanes(at) { const s = R() < 0.5 ? -1 : 1; stream(at, s * 2.7, 5 + Math.floor(R() * 2)); horde(at + 5, w < 3 ? -s * 1.4 : -s * 0.4, rows); crate(at + 9 + rows, 0); if (w > 1) block(at + 15, -s * 2.7); return 34; },
    pick(at) { pair(at); horde(at + 13, 0, Math.ceil(rows * 0.7), 6); return 30; },
    crates(at) { const s = R() < 0.5 ? -1 : 1; crate(at + 6, s * 2.6); crate(at + 6, -s * 0.6); horde(at + 10, s * 1.2, rows, 4); stream(at + 12, -s * 2.7, 3); return 32; },
    slalom(at) { const s = R() < 0.5 ? -1 : 1; block(at, s * 2.6); block(at, 0); stream(at + 1, -s * 2.7, 2); block(at + 15, -s * 2.6); block(at + 15, 0); stream(at + 16, s * 2.7, 3); runners(at + 9, 5 + w); return 34; },
    rush(at) { runners(at, 8 + w * 2); pair(at + 14); horde(at + 22, 0, Math.ceil(rows / 2), 6); return 34; },
    brutes(at) { const s = R() < 0.5 ? -1 : 1; stream(at, s * 2.7, 5); brute(at + 6, -s * 1.6); if (w > 7) brute(at + 12, s); if (w > 14) brute(at + 16, -s * 2.4); horde(at + 9, -s * 1.2, Math.ceil(rows * 0.7), 4); return 32; },
  };
  let at = 4; const deck = w === 1 ? ['lanes', 'pick', 'lanes'] : isBossWave(w) ? ['lanes', 'pick'] : ['lanes', ...['pick', 'crates', 'slalom', w > 2 ? 'rush' : 'pick', w > 3 ? 'brutes' : 'lanes'].map((k) => [R(), k]).sort((a, b) => a[0] - b[0]).slice(0, w > 6 ? 3 : 2).map((v) => v[1])];
  for (const k of deck) at += parts[k](at);
  g.script.sort((a, b) => a.at - b.at); g.length = at + 4;
  say(g, 'wave', { wave: w, boss: isBossWave(w), place: placeOf(w), lap: lapOf(w), fresh: (w - 1) % 5 === 0 });
}

function bringBoss(g) {
  const p = PLACES[placeOf(g.wave)], hp = TOUGH.boss * tough(g.wave);
  g.boss = { kind: p.boss, name: p.bossName, throws: p.throws, hp, max: hp, x: 0, d: 46, hold: p.boss === 'trex' ? 17 : 15, r: 1.5, t: 0, next: 2.4, calls: 4, help: 6, act: 'walk', angry: 0 };
  say(g, 'boss', { name: p.bossName });
}

// ---------------------------------------------------------------- getting hurt, getting splatted
function lose(g, count, x, d) {
  if (g.safe > 0 || g.over) return;
  const buddies = Math.min(count, g.n - 1); if (buddies > 0) { g.n -= buddies; say(g, 'ouch', { count: buddies, x, d }); return; }
  g.hearts--; g.safe = 2.2; say(g, 'heart', { left: g.hearts });
  for (const z of g.zombies) if (z.d < 9) splat(g, z);                       // a big goo blast gives you room
  if (g.hearts <= 0) { g.over = true; say(g, 'over', { wave: g.wave }); } else { const c = Math.min(5 + Math.floor(g.wave * 1.4), 24); g.n += c; say(g, 'backup', { count: c }); }   // help is on the way!
}
function splat(g, z, how = 'splat') {
  if (z.dead) return; z.dead = true; g.kills++; say(g, how, { kind: z.kind, x: z.x, d: z.d, big: z.bite > 1 });
  if (z.bite > 1) pay(g, 6 * purse(g), z.x, z.d); else if (g.kills % 2 === 0) pay(g, purse(g), z.x, z.d);
}
function hitZombie(g, z, dmg, gun) { say(g, 'hit', { x: z.x, d: z.d, dmg }); z.hp -= dmg; z.flash = 0.1; if (gun?.cold) z.cold = gun.cold; if (z.hp <= 0) splat(g, z); }

function hitThing(g, s) {                                                      // what does this shot hit first?
  const near = (o, r = o.r) => Math.abs(o.x - s.x) < r + 0.14 && o.d < s.d + 0.35 && o.d > s.d - s.move - 0.35;
  let best = null, kind = '';
  const look = (list, k, r) => { for (const o of list) if (!o.dead && o.d < 44 && near(o, r?.(o)) && (!best || o.d < best.d)) { best = o; kind = k; } };
  look(g.zombies, 'zombie'); look(g.crates, 'crate'); look(g.blocks, 'block'); look(g.gates.filter((e) => !e.small && !e.used), 'gate', (o) => o.w / 2 - 0.15);
  if (g.boss && g.boss.hp > 0 && Math.abs(g.boss.x - s.x) < g.boss.r + 0.2 && s.d >= g.boss.d - 0.8 && (!best || g.boss.d < best.d)) { best = g.boss; kind = 'boss'; }
  if (!best) return false;
  const gun = BLASTERS[s.gun], dmg = s.dmg;
  if (gun.splash) { say(g, 'burst', { gun: s.gun, x: s.x, d: best.d, r: gun.splash }); for (const z of g.zombies) if (z !== best && !z.dead && Math.hypot(z.x - s.x, z.d - best.d) < gun.splash + z.r) hitZombie(g, z, dmg * 0.7, gun); } else say(g, 'ping', { gun: s.gun, x: s.x, d: best.d });
  if (kind === 'zombie') hitZombie(g, best, dmg, gun);
  if (kind === 'crate') { best.hp -= dmg; best.flash = 0.1; if (best.hp <= 0) { best.dead = true; const same = g.gun.id === best.gun; g.gun = { id: best.gun, lvl: g.gun.lvl + 1 }; say(g, 'gun', { gun: best.gun, same, lvl: g.gun.lvl, x: best.x, d: best.d }); } }
  if (kind === 'block') { best.hp -= dmg; best.flash = 0.1; if (best.hp <= 0) { best.dead = true; say(g, 'smash', { x: best.x, d: best.d }); pay(g, 9 * purse(g), best.x, best.d); if (g.hearts < g.maxHearts && g.rnd() < 0.2) { g.hearts++; say(g, 'heal', { x: best.x, d: best.d }); } } }
  if (kind === 'gate' && best.op !== 'x') {
    best.dents += dmg; best.flash = 0.08; best.top ??= best.op === '-' ? 5 : best.v + 6;
    const need = Math.max(5 * tough(g.wave), dmgNow(g) * 0.4);                   // about two and a half a second, at most
    while (best.dents >= need) { best.dents -= need; if (best.op === '-') { if (--best.v <= 0) { best.op = '+'; best.v = 1; say(g, 'flip', { x: best.x, d: best.d }); } } else if (best.v < best.top) best.v++; else best.dents = 0; }
  }
  if (kind === 'boss') { best.hp -= dmg * tired(best); say(g, 'hit', { x: s.x, d: best.d, dmg: dmg * tired(best), boss: true }); best.flash = 0.08; if (best.hp <= 0) beatBoss(g); }
  return true;
}
/** Nobody likes an endless boss fight, so after a while he runs out of puff and every blast hurts more. */
const tired = (b) => 1 + Math.max(0, b.t - 40) / 20;
function beatBoss(g) {
  const b = g.boss; say(g, 'win', { name: b.name, x: b.x, d: b.d, kind: b.kind }); g.kills++; pay(g, 60 * purse(g), b.x, b.d);
  g.booms = []; for (const z of g.zombies) splat(g, z); if (g.hearts < g.maxHearts) { g.hearts++; say(g, 'heal', { x: 0, d: 2 }); } g.boss = null; g.rest = 3.4;
}

// ---------------------------------------------------------------- one tick
export function useGadget(g, id) {
  const u = g.gadgets[id]; if (!u || u.wait > 0 || g.over) return false;
  u.on = GADGETS[id].time[u.lvl - 1]; u.wait = GADGETS[id].wait[u.lvl - 1]; if (id === 'trap') g.trap = { d: 7.5 }; say(g, 'gadget', { id }); return true;
}
const on = (g, id) => (g.gadgets[id]?.on || 0) > 0;
export const flying = (g) => on(g, 'jet');

export function step(g, dt) {
  if (g.over) return; g.t += dt;
  const holding = !!g.boss || g.rest > 0, road = holding ? 0 : RUN, size = squadSize(g.n);
  g.road = road; g.safe = Math.max(0, g.safe - dt); for (const u of Object.values(g.gadgets)) { u.on = Math.max(0, u.on - dt); u.wait = Math.max(0, u.wait - dt); } if (!on(g, 'trap')) g.trap = null;
  const edge = Math.max(0.5, ROAD - Math.min(size, 2) * 0.75), goal = clamp(g.goal, -edge, edge); g.x += clamp(goal - g.x, -g.feet * dt, g.feet * dt);
  const cover = on(g, 'shield') || flying(g);

  // new things roll in at the far end of the road
  if (!holding) g.dist += road * dt;
  while (g.script.length && g.script[0].at <= g.dist) { const { list, thing, at } = g.script.shift(); g[list].push({ ...thing, id: ++g.id, d: FAR - (g.dist - at), max: thing.hp }); }
  if (g.rest > 0) { g.rest -= dt; if (g.rest <= 0) { nextWave(g); } } else if (!g.boss && !g.script.length && g.dist >= g.length) { if (isBossWave(g.wave)) { if (g.dist > g.length + 40) bringBoss(g); } else nextWave(g); }

  // everyone blasts
  const gun = BLASTERS[g.gun.id], dmg = gun.dmg * levelBoost(g.gun.lvl) * g.power;
  g.fire -= dt * (flying(g) ? 2 : 1); if (g.fire <= 0 && g.rest <= 0) {
    g.fire += 1 / gun.rate; if (g.fire < 0) g.fire = 0; const who = Math.min(g.n, 9), each = dmg * g.n / who, fan = gun.fan || 1; say(g, 'fire', { gun: g.gun.id, who });
    for (let i = 0; i < who; i++) for (let f = 0; f < fan; f++) g.shots.push({ gun: g.gun.id, x: g.x + SPOTS[i][0], d: SPOTS[i][1] + 0.8, vx: (f - (fan - 1) / 2) * 4.2, dmg: each, high: flying(g) });
  }
  if (on(g, 'robot')) { g.robotFire -= dt; if (g.robotFire <= 0) { g.robotFire = 0.22; const near = g.zombies.filter((z) => !z.dead && z.d > 1 && z.d < 34).sort((a, b) => a.d - b.d)[0] || g.boss; if (near) { const hurt = 0.22 * (6 * tough(g.wave) + 0.4 * dmg * gun.rate * g.n); say(g, 'bolt', { x: near.x, d: near.d }); if (near === g.boss) { near.hp -= hurt * tired(near); near.flash = 0.08; if (near.hp <= 0) beatBoss(g); } else hitZombie(g, near, hurt); } } }
  for (const s of g.shots) { s.move = BLASTERS[s.gun].speed * dt; s.d += s.move; s.x += s.vx * dt; if (s.d > 42 || Math.abs(s.x) > ROAD + 1 || hitThing(g, s)) s.dead = true; }

  // zombies shuffle in and head for you
  for (const z of g.zombies) {
    if (z.dead) continue; z.flash = Math.max(0, (z.flash || 0) - dt); z.cold = Math.max(0, (z.cold || 0) - dt);
    z.d -= (road + (holding ? 3.4 + z.pace : z.pace)) * (z.cold ? 0.62 : 1) * dt;
    if (z.d < 17 && z.d > -0.5) { const want = g.x + z.off * size * 0.7, reach = (z.fast ? 2.4 : 1.7) * (z.cold ? 0.5 : 1); z.x += clamp(want - z.x, -reach * dt, reach * dt); }
    if (g.trap && Math.abs(z.d - g.trap.d) < 0.6) { splat(g, z, 'boing'); continue; }
    if (z.d < size * 0.9 + z.r && z.d > -size && Math.abs(z.x - g.x) < size + z.r * 0.6) { if (flying(g)) continue; if (on(g, 'shield')) { splat(g, z); continue; } splat(g, z); if (!cover) lose(g, z.bite, z.x, z.d); if (g.over) return; }
    if (z.d < -7) z.dead = true;
  }
  // gates
  for (const e of g.gates) {
    e.d -= (road || e.roll || 0) * dt; e.flash = Math.max(0, (e.flash || 0) - dt); if (e.used) continue;
    if (e.d <= 0.2) {
      const inside = Math.abs(e.x - g.x) < e.w / 2 + (e.small ? Math.min(size, 1) * 0.35 : 0) || (flying(g) && e.op !== '-'); e.used = true; if (!inside) continue;
      e.taken = true; if (e.pair) for (const o of g.gates) if (o.pair === e.pair) o.used = true;
      if (e.op === '-') { const c = Math.min(e.v, g.n - 1); if (!cover && c) { g.n -= c; say(g, 'gate', { op: '-', v: c, x: e.x }); } } else { const add = e.op === 'x' ? g.n * (e.v - 1) : e.v, fit = Math.min(add, TOUGH.maxSquad - g.n); g.n += fit; say(g, 'gate', { op: '+', v: add, x: e.x, small: e.small }); if (add > fit) pay(g, add - fit, e.x, 0); }
    }
  }
  // crates and big blocks: smash them, dodge them, or get bonked
  for (const list of [g.crates, g.blocks]) for (const c of list) {
    if (c.dead) continue; c.d -= road * dt; c.flash = Math.max(0, (c.flash || 0) - dt); if (c.d < -7) c.dead = true;
    if (!c.bumped && c.d < size * 0.7 + 0.5 && c.d > -1 && Math.abs(c.x - g.x) < c.r + size * 0.55) { c.bumped = true; if (flying(g)) continue; c.dead = true; say(g, 'smash', { x: c.x, d: c.d, bump: true }); if (!cover) lose(g, 2 + Math.ceil(g.n * 0.2), c.x, c.d); if (g.over) return; }
  }
  if (g.boss) bossTurn(g, dt, cover, size);
  for (const k of ['zombies', 'crates', 'blocks', 'shots', 'booms']) g[k] = g[k].filter((o) => !o.dead);
  g.gates = g.gates.filter((e) => e.d > -7 && !e.taken);
}

function bossTurn(g, dt, cover, size) {
  const b = g.boss, lap = lapOf(g.wave), mad = b.hp < b.max * 0.45; b.t += dt; b.flash = Math.max(0, (b.flash || 0) - dt);
  if (mad && !b.angry) { b.angry = 1; say(g, 'angry', { name: b.name }); }
  if (b.t > 40 && !b.puffed) { b.puffed = true; say(g, 'tired', { name: b.name }); }
  if (b.act === 'walk') { b.d -= 9 * dt; if (b.d <= b.hold) { b.d = b.hold; b.act = 'fight'; say(g, 'roar', { kind: b.kind }); } return; }
  if (b.act === 'aim') { b.clock -= dt; if (b.clock <= 0) { b.act = 'charge'; say(g, 'charge', {}); } } else if (b.act === 'charge') { b.x += clamp(b.aim - b.x, -5 * dt, 5 * dt); b.d -= 24 * dt; if (b.d < size + 1.4 && !b.hit) { b.hit = true; if (Math.abs(b.x - g.x) < 1.5 + size * 0.5 && !cover) lose(g, 2 + Math.ceil(g.n * 0.28), g.x, 1); if (g.over) return; } if (b.d < 0.8) b.act = 'back'; } else if (b.act === 'back') { b.d += 11 * dt; if (b.d >= b.hold) { b.d = b.hold; b.act = 'fight'; } } else b.x += (Math.sin(b.t * (mad ? 1.1 : 0.75)) * 2.3 - b.x) * Math.min(1, dt * 2);
  b.next -= dt; b.calls -= dt; b.help -= dt;
  if (b.help <= 0) { b.help = 7.5; g.gates.push({ id: ++g.id, op: '+', v: 4 + Math.floor(g.wave * 0.5), x: LANES[Math.floor(g.rnd() * 3)], w: 2.5, d: b.d - 1.5, roll: 4.2, dents: 0, top: 99 }); }   // buddies to the rescue
  if (b.next <= 0 && b.act === 'fight') {
    if (b.kind === 'trex' && g.rnd() < 0.5) { b.act = 'aim'; b.clock = 1.25; b.hit = false; b.aim = clamp(g.x, -2.6, 2.6); b.next = 3.4; say(g, 'aim', { x: b.aim, t: b.clock }); } else {
      const many = 1 + (mad ? 1 : 0) + Math.min(lap, 2) + (g.wave > 9 && g.rnd() < 0.5 ? 1 : 0); b.next = Math.max(1.5, (mad ? 2.1 : 2.9) - lap * 0.25);
      for (let i = 0; i < many; i++) g.booms.push({ x: clamp(i ? (g.rnd() * 2 - 1) * 3.2 : g.x + (g.rnd() - 0.5) * 0.8, -3.3, 3.3), fromX: b.x, fromD: b.d, t: 0, fuse: 1.45 + i * 0.22, r: 1.35, what: b.throws }); say(g, 'throw', { what: b.throws });
    }
  }
  if (b.calls <= 0) { b.calls = Math.max(4.5, 7 - lap); const p = PLACES[placeOf(g.wave)], c = Math.min(4 + Math.floor(g.wave / 4), 12); for (let i = 0; i < c; i++) g.zombies.push({ id: ++g.id, kind: p.zombies[i % 2], x: (i / (c - 1) * 2 - 1) * 3.4, d: 30 + (i % 3) * 1.2, r: 0.36, hp: TOUGH.zombie * tough(g.wave), max: TOUGH.zombie * tough(g.wave), bite: 1, pace: 0.8 + g.rnd() * 0.6, off: g.rnd() * 2 - 1 }); }
  for (const o of g.booms) { o.t += dt; if (o.t >= o.fuse) { o.dead = true; say(g, 'crash', { x: o.x, d: 0, r: o.r, what: o.what }); if (Math.abs(o.x - g.x) < o.r + size * 0.45 && !cover) lose(g, 1 + Math.ceil(g.n * 0.16), o.x, 0); if (g.over) return; } }
}
