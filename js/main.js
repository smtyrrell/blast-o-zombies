// Screens, buttons and taps. The rules are in sim.js, the drawing is in view.js, the numbers are in data.js.
import { BLASTERS, BLASTER_LEVELS, COLORS, GADGETS, HAIR_COLORS, LOOKS, PLACES, POWERS, SKINS, WAVES_A_PLACE, blasterUp, isBossWave } from './data.js';
import { newRun, regear, step, useGadget } from './sim.js';
import { gear, owns, save, store } from './store.js';
import { setSong, setSound, sfx, wake } from './audio.js';
import { Photos, View } from './view.js';
import { BOSSES, blaster, hero } from './models.js';
import { blockModel, crateModel } from './places.js';
import { Kit } from './kit.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
let view, photos, run = null, paused = false, screen = '', back = 'title', turn = 0.35, spin = 0; const pose = { turn, place: store.place }, keys = new Set();

// ---------------------------------------------------------------- moving between screens
function show(name) {
  screen = name; for (const id of ['title', 'build', 'shop', 'how', 'hud', 'card']) $('#' + id).hidden = id !== name && !(id === 'hud' && run && name === 'card'); purse();
  if (['title', 'build', 'hud'].includes(name)) view.setMode(name === 'hud' ? 'run' : name === 'build' ? 'build' : 'title'); if (name !== 'hud') turn = 0.35;
}
const purse = () => { for (const e of $$('[data-coins]')) e.textContent = store.coins.toLocaleString('en-US'); $('#best').textContent = store.best ? `Best: wave ${store.best}` : 'New hero!'; for (const e of $$('[data-sound]')) e.textContent = store.sound ? 'Sound on' : 'Sound off'; };
function goHome() { run = null; paused = false; pose.place = store.place; view.setPlace(store.place, 0); view.setHero(store.look); setSong(store.place, false); show('title'); }
function goBack() { sfx.tap(); if (back === 'card' && run) { regear(run, gear()); view.arm(run.gun.id); hud(true); show('card'); view.setMode('run'); return; } if (screen === 'build' && back === 'shop') { back = 'title'; openShop('blasters'); return; } goHome(); }
function card(title, big, say, buttons) {
  const c = $('#card'); c.querySelector('h2').textContent = title; c.querySelector('.big').textContent = big || ''; c.querySelector('.say').textContent = say || '';
  c.querySelector('.buttons').replaceChildren(...buttons.map(([word, style, fn]) => { const b = document.createElement('button'); b.className = 'btn ' + style; b.textContent = word; b.onclick = () => { sfx.tap(); fn(); }; return b; })); paused = true; show('card');
}

// ---------------------------------------------------------------- playing
const HINT = { school: 'Zombies at school!', park: 'Who let the clowns out?', snow: 'Brrr! Bring a blaster.', volcano: 'The floor is lava. Almost.' };
function play() {
  store.games++; save(); run = newRun(gear(), (Math.random() * 1e9) | 0); run.seen = -1; paused = false; back = 'title'; view.feet = []; view.arm(run.gun.id); show('hud'); $('#hint').hidden = store.games > 2; hud(true);
}
const go = () => { paused = false; show('hud'); };
function pause() { if (!run || paused || run.over || screen !== 'hud') return; sfx.tap(); const again = () => card('Paused', '', '', [['Keep going', 'go', go], [store.sound ? 'Turn sound off' : 'Turn sound on', '', () => { flipSound(); again(); }], ['Stop playing', '', () => { bank(); goHome(); }]]); again(); }
function flipSound() { store.sound = !store.sound; save(); setSound(store.sound); purse(); }
function bank() { if (run) { store.best = Math.max(store.best, run.wave); store.place = Math.floor((run.wave - 1) / WAVES_A_PLACE) % PLACES.length; } save(); }

function banner(text, small = '') { const b = $('#banner'); b.textContent = text; if (small) { const s = document.createElement('small'); s.textContent = small; b.append(s); } b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
function hud(all) {
  const g = run, h = $('#hearts'); if (all || h.dataset.k !== `${g.hearts}/${g.maxHearts}`) { h.dataset.k = `${g.hearts}/${g.maxHearts}`; h.replaceChildren(...Array.from({ length: g.maxHearts }, (_, i) => { const e = document.createElement('i'); e.className = i < g.hearts ? 'on' : ''; return e; })); h.ariaLabel = `${g.hearts} hearts`; }
  const w = $('#wave'); if (all || w.dataset.k !== String(g.wave)) { w.dataset.k = g.wave; w.textContent = `Wave ${g.wave}`; const s = document.createElement('span'); for (let i = 1; i <= WAVES_A_PLACE; i++) { const e = document.createElement('i'); e.className = i <= ((g.wave - 1) % WAVES_A_PLACE) + 1 ? 'on' : ''; s.append(e); } w.append(s); }
  $('#runcoins').textContent = store.coins.toLocaleString('en-US'); const bar = $('#bossbar'); bar.hidden = !g.boss; if (g.boss) { bar.querySelector('b').textContent = g.boss.name; bar.querySelector('u').style.width = `${Math.max(0, g.boss.hp / g.boss.max * 100)}%`; }
  const box = $('#gadgets'), ids = Object.keys(GADGETS).filter((k) => g.gadgets[k]); if (all) box.replaceChildren(...ids.map((id) => { const b = document.createElement('button'); b.className = 'gadget'; b.style.setProperty('--c', GADGETS[id].color); b.ariaLabel = GADGETS[id].name; const i = new Image(); i.src = pic('gadget', id); i.alt = ''; b.append(i); b.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); gadget(id); }; b.onclick = (e) => { if (e.detail === 0) gadget(id); }; return b; }));
  ids.forEach((id, i) => { const u = g.gadgets[id], b = box.children[i]; b.style.setProperty('--k', (u.wait / GADGETS[id].wait[u.lvl - 1]).toFixed(3)); b.classList.toggle('ready', u.wait <= 0); b.classList.toggle('on', u.on > 0); });
}
const gadget = (id) => { if (run && !paused) { if (useGadget(run, id)) return; sfx.nope(); } };

const HEAR = { fire: (e) => sfx.fire(e.gun), splat: () => sfx.splat(), boing: () => sfx.boing(), burst: (e) => sfx.burst(e.gun), smash: () => sfx.smash(), gun: () => sfx.gun(), ouch: () => sfx.ouch(), heart: () => sfx.heart(), heal: () => sfx.heal(), backup: () => sfx.more(), gadget: (e) => sfx[e.id](), roar: () => sfx.roar(), throw: () => sfx.whoosh(), crash: () => sfx.smash(), aim: () => sfx.warn(), charge: () => sfx.roar(), win: () => sfx.win(), flip: () => sfx.more() };
function hear(e) {
  HEAR[e.type]?.(e); view.happen(e, run);
  if (e.type === 'coins') { store.coins += e.coins; sfx.coin(); }
  if (e.type === 'gate') (e.op === '-' ? sfx.minus : e.small ? sfx.plus : sfx.more)();
  if (e.type === 'heart') { const h = $('#hurt'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); navigator.vibrate?.(120); }
  if (e.type === 'boss') { banner(e.name, 'Dodge the red circles!'); sfx.warn(); }
  if (e.type === 'angry') banner('He\'s mad now!'); if (e.type === 'tired') banner('He\'s getting tired!', 'Blast him!');
  if (e.type === 'wave') {
    setSong(e.place, e.boss); bank(); const p = PLACES[e.place];
    if (e.fresh && e.wave > 1) card(p.name, e.lap ? 'It\'s night time now...' : HINT[p.id], 'You beat the boss! Want to spend some coins first?', [['Keep going', 'go', () => { go(); banner(`Wave ${e.wave}`, p.name); sfx.wave(); }], ['Shop', 'pink', () => { back = 'card'; openShop('blasters'); }]]);
    else { banner(`Wave ${e.wave}`, e.boss ? 'Boss coming!' : e.wave === 1 ? p.name : ''); sfx.wave(); if (Math.random() < 0.6) setTimeout(() => sfx.groan(80 + Math.random() * 50), 700); }
  }
  if (e.type === 'over') { const old = store.best, got = run.coins; bank(); sfx.over(); setTimeout(() => { if (run?.over) card(run.wave > old ? 'New best!' : 'You got gooed!', `You made it to wave ${run.wave}`, `You won ${got.toLocaleString('en-US')} coins, and you keep all your stuff.`, [['Play again', 'go', play], ['Shop', 'pink', () => { run = null; paused = false; back = 'title'; goHome(); openShop('blasters'); }], ['Home', '', goHome]]); }, 1500); }
}

// ---------------------------------------------------------------- pictures for the buttons
const plain = () => ({ ...store.look, blaster: 'zapper' });
const ICONS = {
  shield: (k) => k.ball([0, 0, 0], 0.9, '#4fd0ff', { rough: 0.05, glow: 0.25 }).ball([-0.3, 0.42, 0.72], [0.2, 0.12, 0.08], '#ffffff', { glow: 0.8 }).ring([0, 0, 0], 0.95, 0.09, '#ffffff', { rough: 0.2 }),
  trap: (k) => { k.box([0, 0.35, 0], [1.9, 0.2, 1.2], '#ff5da2', { round: 0.8 }).box([0, -0.75, 0], [1.9, 0.2, 1.2], '#7a4be0', { round: 0.8 }); for (const x of [-0.55, 0.55]) for (let i = 0; i < 4; i++) k.ring([x, -0.52 + i * 0.23, 0], 0.28, 0.07, '#dfe6f7', { r: [Math.PI / 2, 0, 0], rough: 0.2 }); },
  robot: (k) => { k.ball([0, 0, 0], [0.8, 0.7, 0.72], '#ffd23c', { rough: 0.25 }).ball([0, 0.05, 0.45], [0.58, 0.42, 0.36], '#22305e', { rough: 0.1 }).rod([0, 0.65, 0], [0, 1.0, 0], 0.06, '#8d9bb3').ball([0, 1.05, 0], 0.13, '#ff3f4f', { glow: 1 }); for (const s of [-1, 1]) k.ball([s * 0.22, 0.08, 0.78], 0.11, '#7df3ff', { glow: 1.6 }).rod([s * 0.9, -0.1, -0.3], [s * 0.9, -0.1, 0.5], 0.17, '#8d9bb3', { rough: 0.2 }); },
  jet: (k) => { for (const s of [-1, 1]) k.rod([s * 0.42, -0.2, 0], [s * 0.42, 0.5, 0], 0.34, '#ff8a1f', { rough: 0.25 }).spike([s * 0.42, 0.7, 0], [s * 0.42, 1.2, 0], 0.32, '#ffd23c', { rough: 0.3 }).spike([s * 0.42, -0.5, 0], [s * 0.42, -0.65, 0], 0.18, '#24143f', { r2: 0.28 }).spike([s * 0.42, -0.65, 0], [s * 0.42, -1.35, 0], 0.24, '#ff5a2a', { glow: 1.4 }); k.box([0, 0.15, 0], [0.5, 0.3, 0.3], '#24143f'); },
  hearts: (k) => { for (const s of [-1, 1]) k.ball([s * 0.38, 0.3, 0], [0.52, 0.5, 0.36], '#ff3d63', { rough: 0.2 }); k.spike([0, 0.12, 0], [0, -0.95, 0], 0.8, '#ff3d63', { rough: 0.2, sides: 16 }); }, 
  power: (k) => { for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; k.spike([Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0], [Math.cos(a) * (i % 2 ? 1.15 : 0.85), Math.sin(a) * (i % 2 ? 1.15 : 0.85), 0], 0.28, i % 2 ? '#ff5a2a' : '#ffb21f', { glow: 0.4 }); } k.ball([0, 0, 0.1], 0.5, '#fff3a0', { glow: 0.8 }); },
  speed: (k) => { k.box([0.15, -0.2, 0], [1.3, 0.5, 0.6], '#2f8bff', { round: 0.8 }).box([-0.25, 0.25, 0], [0.55, 0.8, 0.55], '#2f8bff', { round: 0.7 }).box([0.15, -0.5, 0], [1.4, 0.16, 0.66], '#ffffff', { round: 0.8 }).ball([0.62, -0.12, 0], [0.3, 0.25, 0.3], '#ffffff'); for (const y of [0.3, 0, -0.3]) k.rod([-1.15, y, 0], [-0.75, y, 0], 0.06, '#ffd23c', { glow: 0.6 }); },
  gate: (k) => k.box([0, 0, 0], [1.9, 1.3, 0.12], '#ffffff', { round: 0.6 }).box([0, 0, 0.05], [1.7, 1.1, 0.12], '#2fa4ff', { round: 0.6, glow: 0.2 }).box([-0.4, 0, 0.14], [0.55, 0.17, 0.1], '#fff', { glow: 0.3 }).box([-0.4, 0, 0.14], [0.17, 0.55, 0.1], '#fff', { glow: 0.3 }).box([0.4, 0, 0.14], [0.18, 0.62, 0.1], '#fff', { glow: 0.3 }),
  coin: (k) => k.tube([0, 0, 0], 0.95, 0.24, '#ffc21f', { r: [Math.PI / 2, 0, 0], sides: 20, rough: 0.2 }).ring([0, 0, 0.12], 0.8, 0.09, '#ffe27a', { rough: 0.2 }).ball([0, 0, 0.12], [0.42, 0.42, 0.1], '#ffe27a', { rough: 0.2 }),
};
function pic(kind, id) {
  photos ??= new Photos(); const look = plain(), icon = (n) => photos.take('i' + n, () => { const k = new Kit(2); ICONS[n](k); return k.build(); }, { from: [0, 0.5, 5.6], at: [0, 0, 0], turn: 0.35 });
  const ZOOM = { hair: [[0, 1.75, 4.1], [0, 1.6, 0], 0.5], hat: [[0, 1.8, 4.6], [0, 1.75, 0], 0.4], suit: [[0, 1.0, 4.3], [0, 0.95, 0], 0.45], back: [[0, 1.3, 4.6], [0, 0.95, 0], 2.5] };
  if (ZOOM[kind]) { const l = { ...look, [kind]: id, ...(kind === 'hair' ? { hat: 'none', suit: 'hero' } : kind === 'suit' ? { hat: 'none', back: 'none' } : kind === 'hat' ? { suit: 'hero' } : {}) }, [from, at, t] = ZOOM[kind]; return photos.take(kind + id + JSON.stringify(l), () => hero(l, 1), { from, at, turn: t, who: true }); }
  if (kind === 'gun') return photos.take('gun' + id + look.blasterCol, () => blaster(id, look.blasterCol, 2), { turn: 0.95, fit: true });
  if (id === 'buddies' || id === 'move') return photos.take(id + JSON.stringify(look), () => hero(look, 1), { from: [0, 1.4, 5.6], at: [0, 1.1, 0], turn: id === 'move' ? Math.PI + 0.5 : 0.4, who: true });
  if (id === 'crate') return photos.take(id, crateModel, { from: [0, 2.4, 6], at: [0, 0.75, 0], turn: 0.5 }); if (id === 'block') return photos.take(id, () => blockModel('park'), { from: [0, 2.4, 8.5], at: [0, 1.5, 0], turn: -0.3 });
  if (id === 'boss') return photos.take(id, () => { const h = BOSSES.trex().head; h.geo.translate(0, -0.6, -0.6); return h.geo; }, { from: [0, 0.9, 7.5], at: [0, 0.1, 0], turn: 0.5 });
  return icon(id);
}

// ---------------------------------------------------------------- the hero builder
const TABS = { hair: 'Hair', suit: 'Outfit', hat: 'Hat', back: 'Back', gun: 'Blaster', skin: 'Face' }; let tab = 'hair';
const COLOR_OF = { hair: [['hairCol', 'Hair color', HAIR_COLORS]], suit: [['suitCol', 'Main color', COLORS], ['trimCol', 'Second color', COLORS]], hat: [['hatCol', 'Hat color', COLORS]], back: [['backCol', 'Color', COLORS]], gun: [['blasterCol', 'Blaster color', COLORS]], skin: [['skin', 'Skin', SKINS], ['eyeCol', 'Eyes', ['#1d8a4a', '#2673e8', '#7a4a22', '#6a4be0', '#e8343f', '#2a2440']]] };
function openBuild(from) { back = from; view.setHero(store.look); show('build'); buildTab(tab); }
const tabs = (box, list, now, pick) => box.replaceChildren(...Object.entries(list).map(([id, name]) => { const b = document.createElement('button'); b.textContent = name; b.className = id === now ? 'on' : ''; b.onclick = () => { sfx.tap(); pick(id); }; return b; }));
function wear(change) { Object.assign(store.look, change); save(); view.setHero(store.look); sfx.wear(); buildTab(tab, true); }
function buildTab(id, stay) {
  tab = id; tabs($('#buildtabs'), TABS, id, buildTab); const body = $('#buildbody'), top = stay ? body.scrollTop : 0, out = [];
  if (LOOKS[id] || id === 'gun') {
    const g = document.createElement('div'); g.className = 'grid'; const list = id === 'gun' ? Object.keys(BLASTERS).map((k) => [k, BLASTERS[k].name, store.levels[k] ? 0 : BLASTERS[k].price]) : Object.entries(LOOKS[id]).map(([k, [name, price]]) => [k, name, owns(id, k) ? 0 : price]), key = id === 'gun' ? 'blaster' : id;
    for (const [k, name, price] of list) { const b = document.createElement('button'), i = new Image(); b.className = 'item' + (store.look[key] === k ? ' on' : '') + (price ? ' locked' : ''); i.alt = ''; i.src = pic(id, k); b.append(i, name); if (price) { const p = document.createElement('span'); p.className = 'price'; p.textContent = price; b.append(p); } b.onclick = () => { if (price) { if (!pay(price)) return; if (id === 'gun') store.levels[k] = 1; else store.owned.push(`${id}:${k}`); } wear({ [key]: k }); }; g.append(b); }
    out.push(g);
  }
  for (const [key, name, list] of COLOR_OF[id]) { if ((id === 'hat' || id === 'back') && store.look[id] === 'none') continue; const d = document.createElement('div'), s = document.createElement('span'); d.className = 'dots'; s.textContent = name; d.append(s, ...list.map((c, i) => { const b = document.createElement('button'); b.className = 'dot' + ((store.look[key] || '#1d8a4a') === c ? ' on' : ''); b.style.background = c; b.ariaLabel = `${name} ${i + 1}`; b.onclick = () => wear({ [key]: c }); return b; })); out.unshift(d); }
  if (id !== 'skin') out.reverse(); body.replaceChildren(...out); body.scrollTop = top;
}

// ---------------------------------------------------------------- the shop
function pay(price) { if (store.coins < price) { sfx.nope(); const c = $(`#${screen} [data-coins]`); c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)', background: '#ff3d63' }, { transform: 'scale(1)' }], 320); return false; } store.coins -= price; save(); sfx.buy(); purse(); return true; }
let aisle = 'blasters';
function openShop(which) { show('shop'); shopTab(which); }
function shopTab(which, stay) {
  if (which === 'outfits') { tab = 'suit'; if (back === 'card') { sfx.nope(); return; } openBuild('shop'); return; } aisle = which; const list = { blasters: 'Blasters', gadgets: 'Gadgets', powers: 'Stronger' }; if (back !== 'card') list.outfits = 'Outfits'; tabs($('#shoptabs'), list, which, shopTab); const body = $('#shopbody'), top = stay ? body.scrollTop : 0;
  const row = (kind, id, name, about, lvl, max, price, buy, use) => {
    const d = document.createElement('div'), i = new Image(), t = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'), pips = document.createElement('div'), side = document.createElement('div'); d.className = 'good'; i.alt = ''; i.src = pic(kind, id); b.textContent = name; p.textContent = about; pips.className = 'pips'; for (let k = 0; k < max; k++) { const e = document.createElement('i'); e.className = k < lvl ? 'on' : ''; pips.append(e); } t.append(b, p, pips); side.className = 'buy';
    if (use) { const u = document.createElement('button'); u.className = 'btn ' + (use.on ? 'off' : 'blue'); u.textContent = use.on ? 'Using it' : 'Use it'; u.onclick = () => { if (!use.on) { use.fn(); sfx.wear(); shopTab(which, true); } }; side.append(u); }
    const c = document.createElement('button'); if (lvl < max) { c.className = 'btn price' + (store.coins < price ? ' poor' : ' go'); c.textContent = price; c.ariaLabel = `${lvl ? 'Make better' : 'Buy'} ${name} for ${price} coins`; c.onclick = () => { if (pay(price)) { buy(); save(); shopTab(which, true); } }; } else { c.className = 'btn off'; c.textContent = 'Best!'; } side.append(c); d.append(i, t, side); return d;
  }, out = [];
  if (which === 'blasters') for (const [id, b] of Object.entries(BLASTERS)) { const l = store.levels[id] || 0; out.push(row('gun', id, b.name, b.about, l, BLASTER_LEVELS, l ? blasterUp(id, l) : b.price, () => { store.levels[id] = l + 1; if (!l) store.look.blaster = id; }, l ? { on: store.look.blaster === id, fn: () => { store.look.blaster = id; save(); } } : null)); }
  if (which === 'gadgets') for (const [id, b] of Object.entries(GADGETS)) { const l = store.gadgets[id] || 0; out.push(row('gadget', id, b.name, b.about, l, 3, b.prices[l], () => { store.gadgets[id] = l + 1; })); }
  if (which === 'powers') for (const [id, b] of Object.entries(POWERS)) { const l = store.powers[id] || 0; out.push(row('power', id, b.name, b.about, l, b.prices.length, b.prices[l], () => { store.powers[id] = l + 1; })); }
  body.replaceChildren(...out); body.scrollTop = top;
}

// ---------------------------------------------------------------- fingers, mouse and keys
const LEFT = ['ArrowLeft', 'a', 'A'], RIGHT = ['ArrowRight', 'd', 'D']; let drag = null;
function listen() {
  const c = $('#game'), scale = () => (view.spot(run.x, 0, 0)?.[2] || 60);
  c.addEventListener('pointerdown', (e) => { wake(); drag = { id: e.pointerId, x: e.clientX, goal: run?.goal ?? 0, turn }; c.setPointerCapture?.(e.pointerId); });
  c.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x; if (run && screen === 'hud') { run.goal = Math.max(-4, Math.min(4, drag.goal + dx / scale() * 1.2)); if (Math.abs(dx) > 25) $('#hint').hidden = true; if (Math.abs(run.goal) === 4) drag = { ...drag, x: e.clientX, goal: run.goal }; } else { turn = drag.turn + dx * 0.012; spin = 2.5; } });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, (e) => { if (drag?.id === e.pointerId) drag = null; });
  addEventListener('keydown', (e) => { wake(); keys.add(e.key); if (screen !== 'hud') return; if (e.key === 'p' || e.key === 'Escape') pause(); const k = Object.keys(GADGETS).filter((q) => run.gadgets[q])[+e.key - 1]; if (k) gadget(k); }); addEventListener('keyup', (e) => keys.delete(e.key));
  addEventListener('pointerdown', wake, true); addEventListener('resize', () => view.resize()); document.addEventListener('visibilitychange', () => { if (document.hidden) { bank(); pause(); } }); document.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('gesturestart', (e) => e.preventDefault());
  $('#play').onclick = () => { sfx.tap(); play(); }; $('#tobuild').onclick = () => { sfx.tap(); openBuild('title'); }; $('#toshop').onclick = () => { sfx.tap(); back = 'title'; openShop(aisle); }; $('#tohow').onclick = () => { sfx.tap(); back = 'title'; for (const i of $$('[data-pic]')) i.src = pic('tip', i.dataset.pic); show('how'); }; $('#pause').onclick = pause; for (const b of $$('[data-back]')) b.onclick = goBack; for (const b of $$('[data-sound]')) b.onclick = () => { flipSound(); sfx.tap(); };
}

// ---------------------------------------------------------------- 60 times a second
let last = 0, left = 0; const TICK = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000 || 0); last = now;
  if (screen === 'shop' || screen === 'how') return;                          // nothing to see behind these
  if (run && !paused && screen === 'hud') {
    const push = (LEFT.some((k) => keys.has(k)) ? -1 : 0) + (RIGHT.some((k) => keys.has(k)) ? 1 : 0); if (push) { run.goal = Math.max(-4, Math.min(4, run.goal + push * dt * 10)); $('#hint').hidden = true; }
    left = Math.min(left + dt, 0.1); while (left >= TICK) { left -= TICK; step(run, TICK); const list = run.events.splice(0); for (const e of list) { if (!run) return; hear(e); } if (paused || !run) break; } if (run) hud();
  }
  spin = Math.max(0, spin - dt); if (!drag && !spin) turn += (0.35 + Math.sin(now / 1400) * 0.25 - turn) * dt * 1.5; pose.turn = turn;
  view.draw(run || pose, paused && run ? 0 : dt, now);
}
async function start() {
  try { view = new View($('#game'), $('#labels')); } catch (e) { console.error(e); $('#oops').hidden = false; return; }
  await Promise.race([document.fonts.load('40px "Titan One"'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  setSound(store.sound); listen(); goHome(); requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
}
start();
if (new URLSearchParams(location.search).has('test')) window.game = { get run() { return run; }, get view() { return view; }, store, play, step, hear };   // for the browser checks
