import test from 'node:test';
import assert from 'node:assert/strict';
import { FAR, ROAD, newRun, regear, step, useGadget } from '../js/sim.js';
import { BLASTERS, GADGETS, TOUGH } from '../js/data.js';
import { play } from '../tools/bot.js';

const DT = 1 / 60, tick = (g, s) => { const seen = []; for (let t = 0; t < s && !g.over; t += DT) { step(g, DT); seen.push(...g.events.splice(0)); } return seen; };
const calm = (gear) => { const g = newRun(gear, 1); g.script = []; g.length = 1e9; g.events = []; return g; };                    // an empty road to try things on
const gate = (o) => ({ id: 1, x: 0, w: 3.9, d: 1, dents: 0, ...o }), zombie = (o) => ({ id: 2, kind: 'student', x: 0, d: 5, r: 0.36, hp: 3, bite: 1, pace: 1, off: 0, ...o });

test('gates grow and shrink the squad', () => {
  let g = calm(); g.gates.push(gate({ op: '+', v: 6 })); tick(g, 0.5); assert.equal(g.n, 7);
  g.gates.push(gate({ op: 'x', v: 2 })); tick(g, 0.5); assert.equal(g.n, 14);
  g.gates.push(gate({ op: '-', v: 4 })); tick(g, 0.5); assert.equal(g.n, 10);
  g.gates.push(gate({ op: '-', v: 99 })); tick(g, 0.5); assert.equal(g.n, 1, 'a red gate never takes the hero');
  g.n = TOUGH.maxSquad; g.gates.push(gate({ op: '+', v: 5 })); tick(g, 0.5); assert.equal(g.n, TOUGH.maxSquad); assert.equal(g.coins, 5, 'buddies who do not fit turn into coins');
});
test('missing a gate does nothing', () => { const g = calm(); g.gates.push(gate({ op: '+', v: 6, x: 3.2, w: 2 })); tick(g, 1); assert.equal(g.n, 1); });
test('blasting a red gate enough turns it blue', () => { const g = calm(); g.n = 20; g.gates.push(gate({ op: '-', v: 3, d: 30 })); assert.ok(tick(g, 4).some((e) => e.type === 'flip')); assert.equal(g.gates[0].op, '+'); });
test('zombies get blasted before they arrive, and pay coins', () => { const g = calm(); g.n = 10; for (let i = 0; i < 6; i++) g.zombies.push(zombie({ d: 20 + i })); const seen = tick(g, 4); assert.equal(g.kills, 6); assert.ok(g.coins > 0); assert.ok(!seen.some((e) => e.type === 'ouch')); });
test('hearts: buddies go first, then hearts, then the game ends', () => {
  const g = calm(); g.fire = 1e9; g.n = 2; const bite = () => { g.zombies.push(zombie({ d: 0.5, hp: 1e9 })); return tick(g, 0.2); };
  bite(); assert.deepEqual([g.n, g.hearts], [1, 3]); const seen = bite(); assert.equal(g.hearts, 2); assert.ok(seen.some((e) => e.type === 'backup')); assert.ok(g.n > 1);
  bite(); assert.equal(g.hearts, 2, 'nothing can hurt you just after losing a heart'); g.safe = 0; g.n = 1; bite(); g.safe = 0; g.n = 1; const last = bite(); assert.ok(g.over); assert.ok(last.some((e) => e.type === 'over'));
});
test('gadgets: shield, trap and jetpack keep you safe, then need a rest', () => {
  for (const id of Object.keys(GADGETS)) { const g = calm({ gadgets: { [id]: 1 } }); assert.ok(useGadget(g, id)); assert.ok(!useGadget(g, id), 'not twice in a row'); g.n = 5; g.fire = 1e9; g.zombies.push(zombie({ d: 8, hp: 1 })); tick(g, 1.6); assert.equal(g.n, 5, id); tick(g, GADGETS[id].wait[0]); assert.ok(useGadget(g, id), `${id} is ready again`); }
  assert.ok(!useGadget(calm(), 'shield'), 'you have to own it');
});
test('gift boxes always make your blaster better, and never swap it for a cheaper one', () => {
  for (const id of Object.keys(BLASTERS)) for (let seed = 1; seed < 12; seed++) { const g = newRun({ blaster: id, levels: { [id]: 2 } }, seed); for (const s of g.script) if (s.list === 'crates') assert.ok(BLASTERS[s.thing.gun].price >= BLASTERS[id].price); }
  const g = calm(); g.n = 20; g.crates.push({ id: 5, x: 0, d: 20, r: 1, gun: 'goo', hp: 10 }); tick(g, 2); assert.deepEqual(g.gun, { id: 'goo', lvl: 2 });
});
test('a stop at the shop helps right away', () => { const g = newRun({}, 3); g.hearts = 1; regear(g, { blaster: 'goo', levels: { goo: 2 }, gadgets: { jet: 1 }, powers: { hearts: 1, power: 2, speed: 1 } }); assert.deepEqual([g.hearts, g.maxHearts, g.gun.id, g.gun.lvl], [2, 4, 'goo', 2]); assert.ok(g.gadgets.jet); assert.ok(g.power > 1.2); });
test('there is a boss every 5 waves, then a new place', () => {
  const g = newRun({ blaster: 'rocket', levels: { rocket: 5 }, powers: { power: 6 } }, 9), waves = [], bosses = [];
  for (let t = 0; t < 900 && g.wave < 26; t += 1 / 30) { g.hearts = 3; g.n = 60; g.gun.lvl = 60; g.goal = g.boss ? g.boss.x : Math.sin(t) * 3; step(g, 1 / 30); for (const e of g.events.splice(0)) { if (e.type === 'wave') waves.push([e.wave, e.place, e.lap]); if (e.type === 'win') bosses.push([g.wave, e.kind]); } }
  assert.deepEqual(bosses, [[5, 'principal'], [10, 'clown'], [15, 'yeti'], [20, 'trex'], [25, 'principal']]); assert.deepEqual(waves.filter(([w]) => w % 5 === 1).map(([, p, lap]) => [p, lap]), [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1]]);
});
test('whole games: they always end, nothing leaves the road, and the numbers stay sensible', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const { g, wave, coins, t } = play(seed % 2 ? {} : { gadgets: { shield: 2, trap: 1, robot: 1, jet: 1 }, powers: { hearts: 1 } }, seed, { react: 0.8, wobble: 1.3 });
    assert.ok(g.over, `game ${seed} ended`); assert.ok(wave >= 2 && wave < 40, `game ${seed} got to wave ${wave}`); assert.ok(coins > 20 && Number.isInteger(coins)); assert.ok(t > 30); assert.ok(g.n >= 1 && g.n <= TOUGH.maxSquad); assert.ok(Math.abs(g.x) <= ROAD); for (const z of g.zombies) assert.ok(z.d <= FAR + 1 && Number.isFinite(z.x));
  }
});
test('a long boss fight gets easier', () => { const g = calm(); g.wave = 15; g.fire = 1e9; g.boss = { kind: 'yeti', name: 'x', throws: 'snowball', hp: 1e5, max: 1e5, x: 0, d: 15, hold: 15, r: 1.5, t: 0, next: 1e9, calls: 1e9, help: 1e9, act: 'fight', angry: 1 }; const hit = () => { const was = g.boss.hp; g.shots.push({ gun: 'zapper', x: g.boss.x, d: 14, vx: 0, dmg: 10 }); tick(g, 0.2); return was - g.boss.hp; }; const early = hit(); g.boss.t = 80; assert.ok(early > 0 && hit() > early * 2); });
test('the same seed gives the same game', () => { const a = play({}, 7), b = play({}, 7); assert.deepEqual([a.wave, a.coins, a.t], [b.wave, b.coins, b.t]); });
test('buying things gets you further', () => { const far = (gear) => [1, 2, 3, 4, 5, 6, 7].map((s) => play(gear, s).wave).sort((a, b) => a - b)[3]; assert.ok(far({ powers: { power: 4, buddies: 3, hearts: 2 }, gadgets: { shield: 2 }, blaster: 'goo', levels: { goo: 3 } }) >= far({}) + 4); });
