import { expect, it } from 'vitest';
import { PLANT, wrapRate } from '../src/content/garden';
import { advance } from '../src/core/engine';
import { coldEgg, tuckPlant } from '../src/core/garden';
import { afterFire } from '../src/ui/pets';
import { bringOut, calls, eggNeed, fuse, leaning, nestFull, nourish, onDesk, places, seats, sendHome, third, petTime, petsMet, warmFor } from '../src/core/pets';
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
it('one long book is enough for the bookworm, and nobody commoner gets in its way', () => {
  const s = nest(); s.pets.eggs = []; s.pets.met = { crab: { xp: 0, taste: '' } }; s.phase = 'writing'; s.desk.clock = 200; s.desk.books = 1; s.desk.book.thick = 10;
  expect(leaning(s)).toEqual({ id: 'worm', ready: false }); s.desk.thickest = 10; expect(leaning(s)).toEqual({ id: 'worm', ready: true });
  s.desk.books = 6; expect(calls(s, 'mouse')).toBe(1); s.desk.presses = 160; expect(calls(s, 'octopus')).toBe(1); expect(leaning(s)).toEqual({ id: 'worm', ready: true });
  expect(burn(s, keepable(s).find(k => k.ok)?.id ?? null)!.pet!.found).toBe('worm');
});
it('the fire says what it did for every egg', () => {
  const s = nest(); s.pets.eggs.push({ id: 'snail', warm: 0, need: 9000 }); s.phase = 'writing'; s.desk.books = 6; s.desk.clock = 400; const was = s.pets.eggs.map(e => e.warm), pet = burn(s, keepable(s).find(k => k.ok)?.id ?? null)!.pet!;
  expect(pet.warmed.map(x => x.id)).toEqual(['moth', 'snail']); pet.warmed.forEach((x, i) => { expect(x.by).toBeGreaterThan(100); expect(s.pets.eggs[i].warm - was[i]).toBe(x.by); });
  expect(afterFire(s, pet)).toMatch(/first is .*closer.*second is .*closer/s);
});
it('there’s a second place on the desk at three creatures, and a third at six', () => {
  const s = nest(), xp = () => ({ xp: 50, taste: '' }); s.phase = 'writing'; s.pets.met = { mouse: xp(), crab: xp() }; s.pets.out = 'mouse'; s.pets.more = [];
  expect(places(s)).toBe(1); expect(bringOut(s, 'crab')).toBe(false); s.pets.met.worm = xp(); expect(places(s)).toBe(2);
  expect(bringOut(s, 'crab')).toBe(true); expect(onDesk(s)).toEqual(['mouse', 'crab']); expect(bringOut(s, 'worm')).toBe(false); expect(sendHome(s, 'crab')).toBe(false);
  const was = s.pets.met.crab.xp; nourish(s, 'mouse', 9, () => {}); expect(s.pets.met.crab.xp).toBe(was); expect(s.pets.met.mouse.xp).toBeGreaterThan(50);
  s.phase = 'shelving'; expect(bringOut(s, 'worm')).toBe(true); expect(seats(s)).toEqual(['crab', 'worm']); expect(seats(deserialize(serialize(s)))).toEqual(['crab', 'worm']);
  for (const i of ['owl', 'fox', 'toad']) s.pets.met[i] = xp(); expect(places(s)).toBe(3); expect(bringOut(s, 'owl')).toBe(true); expect(seats(s).length).toBe(3);
  expect(sendHome(s, 'crab')).toBe(true); expect(seats(s)).toEqual(['worm', 'owl']);
});
it('a fused pair takes one place, and still does its own trick beside somebody else', () => {
  const s = nest(); s.phase = 'shelving'; s.rail.trips = 1; for (const i of ['mouse', 'owl', 'crab']) s.pets.met[i] = { xp: 1e9, taste: '' }; s.pets.out = 'mouse'; s.pets.more = ['owl'];
  expect(fuse(s, 'mouse', 'owl')).toBe(true); expect(seats(s)).toEqual(['mouse']); expect(bringOut(s, 'crab')).toBe(true); expect(onDesk(s)).toEqual(['mouse', 'owl', 'crab']); expect(third(s, 'post')).toBe(true);
});
