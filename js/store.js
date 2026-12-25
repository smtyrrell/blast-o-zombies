// Coins, everything you own, and your hero. Kept on this device only.
import { BLASTERS, FIRST_LOOK, LOOKS } from './data.js';
const KEY = 'blast-o-zombies:v1';
const fresh = () => ({ coins: 0, best: 0, games: 0, place: 0, sound: true, look: { ...FIRST_LOOK }, levels: { zapper: 1 }, gadgets: {}, powers: {}, owned: [] });
function load() {
  let s; try { s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return fresh(); }
  s.look = { ...FIRST_LOOK, ...s.look }; for (const k of Object.keys(LOOKS)) if (!LOOKS[k][s.look[k]]) s.look[k] = FIRST_LOOK[k];      // a saved thing that no longer exists
  if (!BLASTERS[s.look.blaster] || !s.levels[s.look.blaster]) s.look.blaster = 'zapper'; s.coins = Math.max(0, Math.round(+s.coins) || 0); return s;
}
export const store = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* storage is blocked: play on without it */ } }
export const owns = (kind, id) => LOOKS[kind][id][1] === 0 || store.owned.includes(`${kind}:${id}`);
export const gear = () => ({ blaster: store.look.blaster, levels: store.levels, gadgets: store.gadgets, powers: store.powers });
