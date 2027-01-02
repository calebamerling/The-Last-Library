import { describe, expect, it } from 'vitest';
import { PAIRS } from '../src/content/pairs';
import { ENDING } from '../src/content/endings';
import { PET, PETS, type PetId } from '../src/content/pets';
import { advance, goAway, moveCandle, price, rates, worth } from '../src/core/engine';
import { N } from '../src/core/num';
import { bringOut, calls, climbs, feed, leaning, petPower, petsMet, stageOf, tierOf } from '../src/core/pets';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, keepable } from '../src/core/shelves';
import { newGame } from '../src/core/state';
import type { GameState } from '../src/core/types';
import { game, near, staff } from './helpers';

const open = (out: PetId | '' = '', hours = 40, shelf: (string | [string, string])[] = ['miser']) => { const s = game(shelf, staff); s.shelves.burns = 9; s.stats.reveal.pets = s.stats.reveal.shelves = true; if (out) { s.pets.met[out] = { age: hours * 3600, deeds: 0, taste: '' }; s.pets.out = out; } touch(s); return s; };
const fire = (s: GameState) => { if (s.desk.clock < 6) s.desk.clock = 6; const r = burn(s, keepable(s).find(k => k.ok)?.id ?? null); expect(r).toBeTruthy(); return r!; };
const finish = (s: GameState, n = 1) => { for (let i = 0; i < n; i++) { s.desk.book.done = s.desk.book.need.times(s.desk.book.thick * 1.001); advance(s, 0.001); } };
describe('creatures', () => {
  it('appear with the third fire, and the first one is certain', () => {
    const s = newGame(); s.desk.books = 6; fire(s); expect(s.pets.eggs.length).toBe(0); beginLibrary(s); s.desk.books = 6; fire(s); beginLibrary(s); s.desk.books = 6; fire(s);
    expect(s.stats.reveal.pets).toBe(true); expect(s.pets.eggs.length).toBe(1); beginLibrary(s); s.desk.helpers.quill = 5; advance(s, 200); expect(petsMet(s).length).toBe(1); expect(s.pets.out).toBe(petsMet(s)[0].id);
  });
  const how: Record<PetId, (s: GameState) => void> = {
    mouse: s => { s.desk.books = 4; s.desk.clock = 200; }, crab: s => { s.desk.books = 12; }, moth: s => { s.stats.reveal.candle = true; moveCandle(s, 'words'); s.desk.books = 4; }, octopus: s => { s.desk.books = 3; s.desk.presses = 150; }, worm: s => { s.desk.books = 3; s.desk.thickest = 3; },
    snail: s => { s.desk.books = 3; s.desk.clock = 18000; }, fox: s => { s.desk.books = 4; s.pets.litAt = 1000; s.stats.totalTime = 1500; }, owl: s => { s.desk.books = 3; goAway(s, 7 * 3600); s.desk.candle = null; },
    toad: s => { const p = PAIRS[0]; s.shelves.slots = [{ a: p.of[0], b: p.of[1] }]; for (const i of p.of) s.shelves.owned[i] = { edition: 1, at: 0 }; s.desk.books = 10; }, phoenix: s => { s.shelves.slots = [null]; for (const i of ['mouse', 'crab', 'moth', 'owl']) s.pets.met[i] = { age: 0, deeds: 0, taste: '' }; s.desk.books = 5; },
  };
  for (const p of PETS) it(`${p.title}: playing its way brings it for certain`, () => {
    const s = open(); s.desk.clock = 400; for (const q of PETS) if (q.id !== p.id) s.pets.met[q.id] = { age: 0, deeds: 0, taste: '' }; if (p.id === 'phoenix') s.pets.met = {}; s.pets.out = '';
    how[p.id](s); touch(s); expect(calls(s, p.id)).toBe(1); expect(leaning(s)).toEqual({ id: p.id, ready: true }); expect(fire(s).pet?.found).toBe(p.id); expect(s.pets.eggs.map(e => e.id)).toContain(p.id);
  });
  it('the phoenix hatches in the third fire around it, and only there', () => { const s = open(); s.pets.eggs = [{ id: 'phoenix', warm: 0 }]; finish(s, 9); expect(s.pets.eggs[0].warm).toBe(0); for (let i = 0; i < 3; i++) { expect(s.pets.met.phoenix).toBeFalsy(); if (s.phase === 'shelving') { beginLibrary(s); s.desk.books = 6; } fire(s); } expect(s.pets.met.phoenix).toBeTruthy(); });
  it('there’s room for one egg, and each takes longer', () => { const s = open(); s.pets.eggs = [{ id: 'mouse', warm: 0 }]; s.desk.books = 12; s.desk.clock = 400; expect(leaning(s)).toBe(null); expect(fire(s).pet!.found).toBe(null); beginLibrary(s); advance(s, 200); expect(petsMet(s).length).toBe(1); s.desk.books = 12; s.desk.clock = 400; expect(fire(s).pet!.found).toBe('crab'); beginLibrary(s); advance(s, 3000); expect(petsMet(s).length).toBe(1); advance(s, 9000); expect(petsMet(s).length).toBe(2); });
  it('fires nobody lit leave nothing', () => { const s = open(); s.desk.books = 12; s.desk.clock = 200; expect(burn(s, null, () => {}, true)!.pet!.found).toBe(null); expect(s.pets.lit).toBe(0); });
  it('luck finds every one of them in the end', () => { const s = open(); let n = 0; while (petsMet(s).length + s.pets.eggs.length < 10 && n++ < 900) { if (s.phase === 'shelving') beginLibrary(s); s.desk.books = 3; s.desk.clock = 400; s.desk.presses = 0; s.stats.totalTime += 1000; fire(s); for (const e of s.pets.eggs) s.pets.met[e.id] = { age: 0, deeds: 0, taste: '' }; s.pets.eggs = []; } expect(petsMet(s).length).toBe(10); expect(n).toBeGreaterThan(60); });
  it('grow beside you, climb by their own kind of fire, and swap between libraries only', () => {
    const s = open('mouse', 5.9); s.pets.met.crab = { age: 0, deeds: 0, taste: '' }; expect(stageOf(s, 'mouse')).toBe(1); advance(s, 400); expect(stageOf(s, 'mouse')).toBe(2); expect(bringOut(s, 'crab')).toBe(false);
    for (let i = 0; i < 12; i++) { s.desk.books = 5 + s.desk.kept; s.desk.clock = 100; fire(s); beginLibrary(s); } expect(climbs(s, 'mouse')).toBe(2); expect(tierOf(s, 'mouse')).toBe(2); expect(rulesOf(s).survivors).toBeGreaterThan(0.05); s.desk.books = 3; fire(s); expect(bringOut(s, 'crab')).toBe(true); expect(rulesOf(s).survivors).toBe(0);
  });
  it('a grown one takes on a story it has eaten, and the story stays', () => { const s = open('moth'); s.shelves.slots = [null]; s.shelves.owned.tide_table = { edition: 5, at: 0 }; s.phase = 'shelving'; touch(s); expect(feed(s, 'moth', 'miser')).toBe(false); expect(feed(s, 'moth', 'tide_table')).toBe(true); expect(rulesOf(s).tide).toBeGreaterThan(0); expect(s.shelves.owned.tide_table.edition).toBe(5); s.pets.met.moth.age = 50000; expect(feed(s, 'moth', 'tide_table')).toBe(false); });
});
describe('what each one does', () => {
  it('mouse hires, and haggles', () => { const s = open('mouse'), q = open(); expect(price(s, 'quill').lt(price(q, 'quill'))).toBe(true); s.desk.words = N(1e7); const was = s.desk.helpers.quill + s.desk.helpers.typesetter + s.desk.helpers.scribe + s.desk.helpers.binder; advance(s, 60); expect(s.desk.helpers.quill + s.desk.helpers.typesetter + s.desk.helpers.scribe + s.desk.helpers.binder).toBeGreaterThan(was); });
  it('crab carries books that don’t count twice', () => { const s = open('crab'); s.desk.books = 8; s.desk.ash = N(1000); fire(s); expect(s.desk.books).toBe(3); expect(s.desk.kept).toBe(3); expect(s.desk.ash.toNumber()).toBeGreaterThan(200); expect(calls(s, 'crab')).toBe(0); });
  it('moth lights what the candle doesn’t', () => { const s = open('moth'), q = open(); expect(near(rates(s).books.div(rates(q).books).toNumber(), 1.35)).toBe(true); s.desk.candle = q.desk.candle = 'books'; expect(rates(s).books.gt(rates(q).books)).toBe(true); });
  it('octopus presses by itself', () => { const s = open('octopus'), q = open('crab'); advance(s, 30); advance(q, 30); expect(s.desk.letters.gt(q.desk.letters.times(1.05))).toBe(true); });
  it('worm is worth feeding', () => { const s = open('worm'), q = open('crab'); s.desk.book.done = q.desk.book.done = N(0); finish(s, 15); finish(q, 15); expect(s.desk.ash.gt(q.desk.ash.times(1.02))).toBe(true); });
  it('snail, fox, owl and toad change their own rules', () => { expect(rulesOf(open('snail')).patience).toBeCloseTo(0.12); expect(rulesOf(open('fox')).sprint).toBeCloseTo(0.8); expect(rulesOf(open('owl')).away).toBeCloseTo(1.35); const t = open('toad'), q = open(); expect(worth(t).div(worth(q)).toNumber()).toBeCloseTo(1.15); });
  it('phoenix blazes on the fifth fire', () => { const s = open('phoenix'); let paid = 0; for (let i = 1; i <= 5; i++) { s.desk.books = 5; s.desk.ash = N(1000); const r = fire(s); paid = r.pet!.blaze.toNumber(); expect(paid > 0).toBe(i === 5); beginLibrary(s); } expect(paid).toBeGreaterThan(1000); expect(s.pets.blazes).toBe(1); });
  it('pays the same watched or away', () => { for (const p of PETS) { const a = open(p.id), b = open(p.id); for (const s of [a, b]) Object.assign(s.desk.helpers, { quill: 300, typesetter: 150, scribe: 80, binder: 40 }); for (let i = 0; i < 3000; i++) advance(a, 1); advance(b, 3000); expect(near(a.desk.ash.toNumber(), b.desk.ash.toNumber(), 0.08), p.id).toBe(true); } });
});
it('content is whole, and old saves open without any', () => {
  for (const p of PETS) { expect(p.loves.length).toBe(4); for (const l of p.loves) expect(ENDING[l], l).toBeTruthy(); expect(petPower(open(p.id, 0), p.id)).toBe(0.5); }
  const raw = JSON.parse(serialize(newGame())); delete raw.pets; delete raw.desk.thickest; delete raw.desk.slept; const s = deserialize(JSON.stringify(raw)); expect(s.pets.eggs).toEqual([]); expect(s.desk.thickest).toBe(0); s.pets.out = 'dragon'; s.pets.met.dragon = { age: 1, deeds: 1, taste: '' }; s.pets.eggs = [{ id: 'dragon', warm: 9 }]; touch(s); advance(deserialize(serialize(s)), 60); expect(PET.dragon).toBeUndefined();
});
