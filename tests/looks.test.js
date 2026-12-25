import test from 'node:test';
import assert from 'node:assert/strict';
import { BLASTERS, BLASTER_LEVELS, FIRST_LOOK, GADGETS, LOOKS, PLACES, POWERS, blasterUp } from '../js/data.js';
import { BOSSES, blaster, hero, zombieModel } from '../js/models.js';
import { blockModel, skyline, stretch, thrownModel } from '../js/places.js';

const good = (geo, name) => { const p = geo.attributes.position.array; assert.ok(p.length > 300, `${name} has a shape`); assert.ok(p.every(Number.isFinite), `${name} has no broken points`); };
test('every hair, hat, outfit, back thing and blaster can be worn', () => { for (const [kind, list] of Object.entries(LOOKS)) for (const id of Object.keys(list)) good(hero({ ...FIRST_LOOK, [kind]: id }, 1), `${kind} ${id}`); for (const id of Object.keys(BLASTERS)) { good(blaster(id), id); good(hero({ ...FIRST_LOOK, blaster: id }, 0.62), id); } });
test('every place has its zombies, boss, road and thing to dodge', () => { for (const p of PLACES) { for (const z of p.zombies) good(zombieModel(z, 0.62), z); for (const [n, b] of Object.entries(BOSSES[p.boss]())) good(b.geo, `${p.boss} ${n}`); good(stretch(p.id, 0, false), p.id); good(stretch(p.id, 1, true), p.id); good(skyline(p.id), p.id); good(blockModel(p.id), p.id); good(thrownModel(p.throws), p.throws); } });
test('everything in the shop has a sensible price', () => {
  const ok = (n) => assert.ok(Number.isInteger(n) && n > 0 && n < 5000, String(n)); assert.equal(BLASTERS.zapper.price, 0);
  for (const [id, b] of Object.entries(BLASTERS)) { if (id !== 'zapper') ok(b.price); for (let l = 1; l < BLASTER_LEVELS; l++) ok(blasterUp(id, l)); } for (const g of [...Object.values(GADGETS), ...Object.values(POWERS)]) g.prices.forEach(ok);
  for (const [kind, list] of Object.entries(LOOKS)) { assert.equal(list[FIRST_LOOK[kind]][1], 0, `the first ${kind} is free`); for (const [, price] of Object.values(list)) assert.ok(price >= 0 && price <= 1000); }
});
