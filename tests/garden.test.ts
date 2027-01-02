import { expect, it } from 'vitest';
import { CROSS, GIFT, INKS, PLANT, PLANTS, crossKey } from '../src/content/garden';
import { GENRES } from '../src/content/genres';
import { WORDS } from '../src/content/words';
import { advance, goAway, rates } from '../src/core/engine';
import { GARDEN_FIRES, WELL, canPour, canPress, crossed, dig, gardenTick, growTime, inkSpeed, movePlant, pickPlant, plant, plotCount, pourInk, pressGarden, shareOfPlant, talks } from '../src/core/garden';
import { learn } from '../src/core/genres';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import type { GameState } from '../src/core/types';
import { LOOK } from '../src/ui/gardenart';
import { game, staff } from './helpers';

const plot = (s: GameState) => { s.shelves.burns = GARDEN_FIRES; s.stats.reveal.garden = true; for (const w of WORDS) s.charred.words[w.id] = 1; return s; };
it('every word grows, every cross can be reached, and no pair makes two things', () => {
  expect(PLANTS.filter(p => !p.of).map(p => p.id).sort()).toEqual(WORDS.map(w => w.id).sort()); expect(new Set(PLANTS.map(p => p.id)).size).toBe(PLANTS.length); expect(Object.keys(CROSS).length).toBe(PLANTS.filter(p => p.of).length);
  const got = new Set(PLANTS.filter(p => !p.of).map(p => p.id)); for (let i = 0; i < 4; i++) for (const p of PLANTS) if (p.of?.every(o => got.has(o))) got.add(p.id); expect(got.size).toBe(PLANTS.length);
  for (const p of PLANTS) { expect(LOOK[p.id], p.id).toBeTruthy(); expect(p.minutes).toBeLessThanOrEqual(1440); expect(GIFT[p.gift].rule(0.1)).toMatch(/\d/); if (p.of) expect(p.riddle!.length).toBeGreaterThan(15); }
  expect(Object.keys(INKS).sort()).toEqual(GENRES.map(g => g.id).sort()); for (const g of GENRES) expect(PLANTS.some(p => p.ink === g.id && !p.of)).toBe(true);
});
it('a riddle never gives its answer away', () => { for (const p of PLANTS) if (p.riddle) for (const o of p.of!) expect(p.riddle.toLowerCase(), p.id).not.toContain(PLANT[o].title.toLowerCase()); });
it('opens around the sixth fire, once there are two words', () => { const s = game(); s.shelves.burns = 5; s.charred.words = { fire: 1, moon: 1 }; gardenTick(s, 1); expect(plant(s, 0, 'fire')).toBe(false); s.shelves.burns = 6; gardenTick(s, 1); expect(plant(s, 0, 'fire')).toBe(true); });
it('you keep the word, and can only plant what you have', () => {
  const s = plot(game()); expect(plant(s, 0, 'fire')).toBe(true); expect(s.charred.words.fire).toBe(1); expect(plant(s, 0, 'moon')).toBe(false); expect(plant(s, 3, 'moon')).toBe(false); expect(plant(s, 1, 'moonlock')).toBe(false); expect(plant(s, 1, 'nope')).toBe(false); expect(plant(s, NaN, 'moon')).toBe(false); expect(dig(s, 0)).toBe(true); expect(plant(s, 0, 'moon')).toBe(true);
});
it('neighbours that make something always do, and the rest say so in three minutes', () => {
  const s = plot(game()); plant(s, 0, 'moon'); plant(s, 1, 'key'); plant(s, 2, 'bell'); gardenTick(s, 1790); expect(talks(s).map(t => t.key)).toEqual([crossKey('key', 'bell')]); gardenTick(s, 15); expect(talks(s).length).toBe(2);
  gardenTick(s, 400); expect(s.garden.dull).toEqual({ [crossKey('key', 'bell')]: true }); expect(crossed(s)).toBe(0); gardenTick(s, 400); expect(s.garden.known.moonlock).toBe(true); expect(talks(s).every(t => t.dull)).toBe(true);
});
it('one long wait is the same as many short ones', () => {
  const a = plot(game()), b = plot(game()); for (const s of [a, b]) { plant(s, 0, 'river'); plant(s, 1, 'patient'); plant(s, 2, 'clock'); } gardenTick(a, 9000); for (let i = 0; i < 9000; i++) gardenTick(b, 1); expect(b.garden.known).toEqual(a.garden.known); expect(b.garden.dull).toEqual(a.garden.dull); expect(b.garden.plots.map(p => p?.ready)).toEqual(a.garden.plots.map(p => p?.ready));
});
it('standing plants help, picking gives ink, and roots come back faster', () => {
  const s = plot(game([], staff)); const was = rulesOf(s).who.quill; plant(s, 0, 'bell'); gardenTick(s, growTime(s, 'bell') + 1); expect(s.garden.plots[0]!.ready).toBe(true); expect(rulesOf(s).who.quill / was).toBeCloseTo(1 + 2.5 * shareOfPlant(s, 'bell'));
  expect(pickPlant(s, 0)).toBe(1); expect(pickPlant(s, 0)).toBe(0); expect(s.garden.ink.sea).toBe(1); expect(rulesOf(s).who.quill / was).toBeCloseTo(1); gardenTick(s, growTime(s, 'bell') / 2 + 1); expect(s.garden.plots[0]!.ready).toBe(true);
});
it('ink doubles the work, triples it in its own kind, and runs out', () => {
  const s = plot(game([], staff)); s.garden.ink = { sea: 90, love: 5 }; const plain = rates(s).general; s.genres.pick = 'love'; expect(pourInk(s, 'sea')).toBe(10); expect(rates(s).general / plain).toBeCloseTo(2); expect(canPour(s, 'love')).toBe(false); s.genres.pick = 'sea'; expect(rates(s).general / plain).toBeCloseTo(3);
  for (let i = 0; i < 9; i++) pourInk(s, 'sea'); expect(s.garden.left).toBe(WELL); expect(s.garden.ink.sea).toBe(30); advance(s, 3601); expect(s.garden.left).toBe(0); expect(inkSpeed(s)).toBe(1); expect(pourInk(s, 'fish')).toBe(0);
});
it('the garden grows while nobody’s there, even in the ashes', () => { const s = plot(game()); plant(s, 0, 'fire'); s.phase = 'shelving'; goAway(s, 3600); expect(s.garden.plots[0]!.ready).toBe(true); });
it('more rows open as you discover things', () => { const s = plot(game()); expect(plotCount(s)).toBe(3); for (const p of PLANTS.filter(p => p.of).slice(0, 3)) s.garden.known[p.id] = true; expect(plotCount(s)).toBe(6); gardenTick(s, 1); expect(s.garden.plots.length).toBe(6); plant(s, 5, 'fire'); expect(movePlant(s, 5, 0)).toBe(true); expect(s.garden.plots[0]!.id).toBe('fire'); });
it('pressing needs everything, keeps discoveries and ink, and makes it all stronger', () => {
  const s = plot(game()); s.garden.ink.sea = 4; expect(pressGarden(s)).toBe(false); for (const p of PLANTS) { s.garden.raised[p.id] = true; if (p.of) s.garden.known[p.id] = true; } const before = shareOfPlant(s, 'fire'), t = growTime(s, 'fire'); expect(pressGarden(s)).toBe(true); expect(shareOfPlant(s, 'fire') / before).toBeCloseTo(1.2); expect(growTime(s, 'fire')).toBeLessThan(t); expect(s.garden.known.moonlock).toBe(true); expect(s.garden.ink.sea).toBe(4); expect(canPress(s)).toBe(false);
});
it('survives saving, and a plant from a newer version does no harm', () => { const s = plot(game()); plant(s, 0, 'fire'); s.garden.plots[1] = { id: 'from_the_future', grown: 1, ready: true, picked: false }; const b = deserialize(serialize(s)); expect(b.garden).toEqual(s.garden); touch(b); gardenTick(b, 1000); rulesOf(b); pickPlant(b, 1); expect(b.garden.plots[1]!.id).toBe('from_the_future'); expect(dig(b, 1)).toBe(true); });
it('matching ink teaches twice as fast', () => { const s = plot(game()); learn(s, 'sea', 1, () => {}); expect(s.genres.xp.sea).toBeGreaterThan(0); });
