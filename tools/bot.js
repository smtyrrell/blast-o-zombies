// A pretend player, to check how hard the game is. Run: node tools/bot.js
import { newRun, step, useGadget, squadSize, LANES } from '../js/sim.js';
export function play(gear, seed, { react = 0.45, wobble = 0.5, limit = 1500 } = {}) {
  const g = newRun(gear, seed); let think = 0; const seen = { squad: {}, time: {}, boss: {} };
  while (!g.over && g.t < limit) {
    think -= 1 / 30; if (think <= 0) { think = react * (0.6 + g.rnd() * 0.8); g.goal = choose(g) + (g.rnd() - 0.5) * wobble * 2; const close = g.zombies.filter((z) => z.d < 8).length; for (const id of Object.keys(g.gadgets)) if (close > 3 || (g.boss && g.boss.act !== 'walk')) { if (g.rnd() < 0.35) useGadget(g, id); } }
    step(g, 1 / 30); for (const e of g.events) { if (e.type === 'wave') { seen.squad[e.wave] = g.n; seen.time[e.wave] = g.t; } if (e.type === 'boss') seen.boss[g.wave] = -g.t; if (e.type === 'win') seen.boss[g.wave] += g.t; } g.events.length = 0;
  }
  return { wave: g.wave, coins: g.coins, t: g.t, seen, g };
}
function choose(g) {
  let best = 0, top = -1e9; const size = squadSize(g.n);
  for (let x = -3.4; x <= 3.4; x += 0.4) {
    let s = -Math.abs(x - g.x) * 0.25;
    for (const e of g.gates) if (!e.used && e.d < 16 && Math.abs(e.x - x) < e.w / 2) s += (e.op === '-' ? -e.v : e.op === 'x' ? g.n : e.v) * (e.small ? 0.9 : 1.2) * (1 - e.d / 24);
    for (const c of [...g.crates, ...g.blocks]) if (Math.abs(c.x - x) < c.r + size * 0.55) s += c.d < 7 ? -9 : c.gun ? 2.5 : 0.6;
    for (const z of g.zombies) if (z.d < 24) { const o = Math.abs(z.x - x); if (o < size + 0.5) s += (z.d < 4 ? -0.6 : 0.8) * z.bite * (1 - z.d / 30); }
    for (const o of g.booms) if (Math.abs(o.x - x) < o.r + size * 0.5) s -= 10; if (g.boss) { if (Math.abs(g.boss.x - x) < 1.6) s += 3; if (g.boss.act === 'aim' || g.boss.act === 'charge') if (Math.abs(g.boss.aim - x) < 1.6 + size * 0.5) s -= 14; }
    if (s > top) { top = s; best = x; }
  }
  return best;
}
const mid = (a, q = 0.5) => [...a].sort((x, y) => x - y)[Math.floor(a.length * q)];
const GEAR = {
  'first game': {}, 'a few upgrades': { powers: { power: 2, buddies: 1, hearts: 1 }, gadgets: { shield: 1 }, blaster: 'triple', levels: { triple: 1 } },
  'half the shop': { powers: { power: 4, buddies: 3, hearts: 2, speed: 2 }, gadgets: { shield: 2, trap: 2, robot: 1 }, blaster: 'goo', levels: { goo: 3 } },
  'whole shop': { powers: { power: 6, buddies: 5, hearts: 3, speed: 3 }, gadgets: { shield: 3, trap: 3, robot: 3, jet: 3 }, blaster: 'rocket', levels: { rocket: 5 } },
};
const WHO = { 'little kid': { react: 0.8, wobble: 1.3 }, 'good player': { react: 0.3, wobble: 0.35 } };
if (process.argv[1]?.endsWith('bot.js')) {
  if (!process.argv[2]) {                                   // no names given: test everybody, side by side
    const { spawn } = await import('node:child_process'); const jobs = Object.keys(GEAR).reverse().flatMap((g) => Object.keys(WHO).map((w) => [w, g])), out = {};
    const next = async () => { for (let j; (j = jobs.shift());) await new Promise((done) => { const c = spawn('node', [process.argv[1], ...j], { stdio: ['ignore', 'pipe', 'inherit'] }); c.stdout.on('data', (d) => { out[j] = (out[j] || '') + d; }); c.on('exit', done); }); };
    await Promise.all([next(), next(), next(), next()]); for (const w of Object.keys(WHO)) for (const g of Object.keys(GEAR)) process.stdout.write(out[[w, g]]);
  } else {
    const [who, name] = process.argv.slice(2), r = [], until = Date.now() + 4500;
    for (let i = 1; i <= 60 && Date.now() < until; i++) r.push(play(GEAR[name], i, WHO[who]));
    const w = r.map((v) => v.wave), at = (k, n) => mid(r.map((v) => v.seen[k][n]).filter((v) => v > 0)) ?? '-';
    console.log(`${who}, ${name} (${r.length} games): wave ${mid(w, 0.1)} / ${mid(w)} / ${mid(w, 0.9)}, ${(mid(r.map((v) => v.t)) / 60).toFixed(1)} min, ${mid(r.map((v) => v.coins))} coins | squad at wave 2,3,5,8,12,16: ${[2, 3, 5, 8, 12, 16].map((n) => at('squad', n)).join(' ')} | boss ${[5, 10, 15, 20].map((n) => (at('boss', n) === '-' ? '-' : Math.round(at('boss', n)))).join(' ')} s`);
  }
}
