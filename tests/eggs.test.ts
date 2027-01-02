import { expect, it } from 'vitest';
import { PLANT, wrapRate } from '../src/content/garden';
import { advance } from '../src/core/engine';
import { coldEgg, tuckPlant } from '../src/core/garden';
import { eggNeed, nestFull, petTime, petsMet, warmFor } from '../src/core/pets';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, keepable } from '../src/core/shelves';
import { game, staff } from './helpers';
const nest = (warm = 0) => { const s = game([], staff); s.shelves.burns = 7; s.stats.reveal.pets = s.stats.reveal.garden = true; s.pets.met = { mouse: { xp: 0, taste: '' }, crab: { xp: 0, taste: '' } }; s.pets.out = 'mouse'; s.pets.eggs = [{ id: 'moth', warm }]; s.garden.plots = [{ id: 'fire', grown: 600, ready: true, picked: false }, { id: 'moon', grown: 1800, ready: true, picked: false }, { id: 'key', grown: 1, ready: false, picked: false }]; return s; };
const quiet = () => {};
it('a proper fire warms the egg by a tenth, a tiny one by less, and it hatches in the next library', () => {
  const fire = (s: ReturnType<typeof nest>, books: number) => { s.phase = 'writing'; s.desk.books = books; s.desk.clock = 400; burn(s, keepable(s).find(k => k.ok)?.id ?? null); };
  const s = nest(), need = warmFor(s, 0); fire(s, 6); expect(s.pets.eggs[0].warm).toBeCloseTo(need * 0.1); const t = nest(); fire(t, 1); expect(t.pets.eggs[0].warm).toBeCloseTo(need * 0.02);
  const u = nest(need - 60); fire(u, 6); expect(petsMet(u).length).toBe(2); beginLibrary(u); u.desk.helpers.quill = 5; advance(u, 5); expect(petsMet(u).length).toBe(3);
});
it('a plant warms it for as long as it took to grow, keeps its roots, and only one fits', () => {
  const s = nest(); expect(tuckPlant(s, 2)).toBe(false); expect(tuckPlant(s, 0)).toBe(true); expect(s.garden.plots[0]).toMatchObject({ id: 'fire', ready: false, picked: true }); expect(tuckPlant(s, 1)).toBe(false); expect(coldEgg(s)).toBeUndefined();
  petTime(s, 1000, quiet); expect(s.pets.eggs[0].warm).toBeCloseTo(1000 + PLANT.fire.minutes * 60 * (wrapRate('fire') - 1)); expect(s.pets.eggs[0]?.wrap ?? null).toBe(null);
  const a = nest(), b = nest(); tuckPlant(a, 1); tuckPlant(b, 1); petTime(a, 3000, quiet); for (let i = 0; i < 3000; i++) petTime(b, 1, quiet); expect(a.pets.eggs[0].warm).toBeCloseTo(b.pets.eggs[0].warm, 3); expect(deserialize(serialize(a)).pets).toEqual(a.pets);
});
it('hatching clears the nest, and the too-hot egg takes no plants', () => {
  const s = nest(); tuckPlant(s, 1); s.pets.eggs[0].warm = warmFor(s, 0); petTime(s, 1, quiet); expect(s.pets.eggs).toEqual([]); expect(s.pets.eggs[0]?.wrap ?? null).toBe(null);
  const p = nest(); p.pets.eggs = [{ id: 'phoenix', warm: 0 }]; expect(tuckPlant(p, 0)).toBe(false);
});
it('three eggs warm at once, each with its own plant, and one hatching never slows another', () => {
  const s = nest(); const need = (i: number) => eggNeed(s, s.pets.eggs[i]); s.pets.eggs = [{ id: 'moth', warm: 0 }]; expect(nestFull(s)).toBe(false);
  s.pets.eggs.push({ id: 'snail', warm: 0, need: warmFor(s) }); s.pets.eggs.push({ id: 'worm', warm: 0, need: warmFor(s) }); expect(nestFull(s)).toBe(true); expect(need(0)).toBeLessThan(need(1)); expect(need(1)).toBeLessThan(need(2));
  const second = need(1), third = need(2); expect(tuckPlant(s, 0, 'snail')).toBe(true); expect(tuckPlant(s, 1, 'snail')).toBe(false); expect(tuckPlant(s, 1)).toBe(true); expect(s.pets.eggs.map(e => e.wrap?.id)).toEqual(['moon', 'fire', undefined]);
  petTime(s, 100, quiet); expect(s.pets.eggs.map(e => e.warm)).toEqual([300, 500, 100]);
  s.pets.eggs[0].warm = need(0); petTime(s, 1, quiet); expect(petsMet(s).map(p => p.id)).toContain('moth'); expect([need(0), need(1)]).toEqual([second, third]);
  s.phase = 'writing'; s.desk.books = 6; s.desk.clock = 400; const was = s.pets.eggs.map(e => e.warm); burn(s, keepable(s).find(k => k.ok)?.id ?? null); expect(s.pets.eggs[0].warm - was[0]).toBeCloseTo(second / 10); expect(s.pets.eggs[1].warm - was[1]).toBeCloseTo(third / 10);
});
it('a save from when there was room for one keeps its plant', () => {
  const raw = JSON.parse(serialize(nest(50))); raw.pets.wrap = { id: 'moon', left: 600 }; const s = deserialize(JSON.stringify(raw)); expect(s.pets.eggs[0].wrap).toEqual({ id: 'moon', left: 600 }); expect('wrap' in s.pets).toBe(false); petTime(s, 10, quiet); expect(s.pets.eggs[0].warm).toBe(80);
});
