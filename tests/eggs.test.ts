import { expect, it } from 'vitest';
import { PLANT, wrapRate } from '../src/content/garden';
import { advance } from '../src/core/engine';
import { coldEgg, tuckPlant } from '../src/core/garden';
import { petTime, petsMet, warmFor } from '../src/core/pets';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, keepable } from '../src/core/shelves';
import { game, staff } from './helpers';
const nest = (warm = 0) => { const s = game([], staff); s.shelves.burns = 7; s.stats.reveal.pets = s.stats.reveal.garden = true; s.pets.met = { mouse: { xp: 0, taste: '' }, crab: { xp: 0, taste: '' } }; s.pets.out = 'mouse'; s.pets.eggs = [{ id: 'moth', warm }]; s.garden.plots = [{ id: 'fire', grown: 600, ready: true, picked: false }, { id: 'moon', grown: 1800, ready: true, picked: false }, { id: 'key', grown: 1, ready: false, picked: false }]; return s; };
const quiet = () => {};
it('a proper fire warms the egg by a tenth, a tiny one by less, and it hatches in the next library', () => {
  const fire = (s: ReturnType<typeof nest>, books: number) => { s.phase = 'writing'; s.desk.books = books; s.desk.clock = 400; burn(s, keepable(s).find(k => k.ok)?.id ?? null); };
  const s = nest(), need = warmFor(s); fire(s, 6); expect(s.pets.eggs[0].warm).toBeCloseTo(need * 0.1); const t = nest(); fire(t, 1); expect(t.pets.eggs[0].warm).toBeCloseTo(need * 0.02);
  const u = nest(need - 60); fire(u, 6); expect(petsMet(u).length).toBe(2); beginLibrary(u); u.desk.helpers.quill = 5; advance(u, 5); expect(petsMet(u).length).toBe(3);
});
it('a plant warms it for as long as it took to grow, keeps its roots, and only one fits', () => {
  const s = nest(); expect(tuckPlant(s, 2)).toBe(false); expect(tuckPlant(s, 0)).toBe(true); expect(s.garden.plots[0]).toMatchObject({ id: 'fire', ready: false, picked: true }); expect(tuckPlant(s, 1)).toBe(false); expect(coldEgg(s)).toBe(false);
  petTime(s, 1000, quiet); expect(s.pets.eggs[0].warm).toBeCloseTo(1000 + PLANT.fire.minutes * 60 * (wrapRate('fire') - 1)); expect(s.pets.wrap).toBe(null);
  const a = nest(), b = nest(); tuckPlant(a, 1); tuckPlant(b, 1); petTime(a, 3000, quiet); for (let i = 0; i < 3000; i++) petTime(b, 1, quiet); expect(a.pets.eggs[0].warm).toBeCloseTo(b.pets.eggs[0].warm, 3); expect(deserialize(serialize(a)).pets).toEqual(a.pets);
});
it('hatching clears the nest, and the too-hot egg takes no plants', () => {
  const s = nest(); tuckPlant(s, 1); s.pets.eggs[0].warm = warmFor(s); petTime(s, 1, quiet); expect(s.pets.eggs).toEqual([]); expect(s.pets.wrap).toBe(null);
  const p = nest(); p.pets.eggs = [{ id: 'phoenix', warm: 0 }]; expect(tuckPlant(p, 0)).toBe(false);
});
