import { describe, expect, it } from 'vitest';
import { PAIRS } from '../src/content/pairs';
import { ENDING } from '../src/content/endings';
import { FUSIONS, fusedTitle } from '../src/content/fusions';
import { PET, PETS, type PetId } from '../src/content/pets';
import { advance, generalBonus, goAway, hire, moveCandle, press, price, rates, worth } from '../src/core/engine';
import { N } from '../src/core/num';
import { TOP, bringOut, calls, climbs, feed, feedBook, fuse, leaning, levelPart, levelXp, nourish, onDesk, part, petLevel, petPower, petsMet, snack, stageOf, sunlit, third, tierOf, xpFor } from '../src/core/pets';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, keepable } from '../src/core/shelves';
import { newGame } from '../src/core/state';
import type { GameState } from '../src/core/types';
import { game, near, staff } from './helpers';

const open = (out: PetId | '' = '', level = 20, shelf: (string | [string, string])[] = ['miser']) => { const s = game(shelf, staff); s.shelves.burns = 9; s.stats.reveal.pets = s.stats.reveal.shelves = true; if (out) { s.pets.met[out] = { xp: xpFor(level) + 1e-6, taste: '' }; s.pets.out = out; } touch(s); return s; };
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
    toad: s => { const p = PAIRS[0]; s.shelves.slots = [{ a: p.of[0], b: p.of[1] }]; for (const i of p.of) s.shelves.owned[i] = { edition: 1, at: 0 }; s.desk.books = 10; }, phoenix: s => { s.shelves.slots = [null]; for (const i of ['mouse', 'crab', 'moth', 'owl']) s.pets.met[i] = { xp: 0, taste: '' }; s.desk.books = 5; },
  };
  for (const p of PETS) it(`${p.title}: playing its way brings it for certain`, () => {
    const s = open(); s.desk.clock = 400; for (const q of PETS) if (q.id !== p.id) s.pets.met[q.id] = { xp: 0, taste: '' }; if (p.id === 'phoenix') s.pets.met = {}; s.pets.out = '';
    how[p.id](s); touch(s); expect(calls(s, p.id)).toBe(1); expect(leaning(s)).toEqual({ id: p.id, ready: true }); expect(fire(s).pet?.found).toBe(p.id); expect(s.pets.eggs.map(e => e.id)).toContain(p.id);
  });
  it('the phoenix hatches in the third fire around it, and only there', () => { const s = open(); s.pets.eggs = [{ id: 'phoenix', warm: 0 }]; finish(s, 9); expect(s.pets.eggs[0].warm).toBe(0); for (let i = 0; i < 3; i++) { expect(s.pets.met.phoenix).toBeFalsy(); if (s.phase === 'shelving') { beginLibrary(s); s.desk.books = 6; } fire(s); } expect(s.pets.met.phoenix).toBeTruthy(); });
  it('there’s room for three eggs, and each takes longer', () => { const s = open(); s.pets.eggs = [{ id: 'mouse', warm: 0 }, { id: 'owl', warm: -1e9 }, { id: 'toad', warm: -1e9 }]; s.desk.books = 12; s.desk.clock = 400; expect(leaning(s)).toBe(null); expect(fire(s).pet!.found).toBe(null); beginLibrary(s); advance(s, 200); expect(petsMet(s).length).toBe(1); s.pets.eggs = []; s.desk.books = 12; s.desk.clock = 400; expect(fire(s).pet!.found).toBe('crab'); beginLibrary(s); advance(s, 3000); expect(petsMet(s).length).toBe(1); advance(s, 9000); expect(petsMet(s).length).toBe(2); });
  it('fires nobody lit leave nothing', () => { const s = open(); s.desk.books = 12; s.desk.clock = 200; expect(burn(s, null, () => {}, true)!.pet!.found).toBe(null); expect(s.pets.lit).toBe(0); });
  it('luck finds every one of them in the end', () => { const s = open(); let n = 0; while (petsMet(s).length + s.pets.eggs.length < 10 && n++ < 900) { if (s.phase === 'shelving') beginLibrary(s); s.desk.books = 3; s.desk.clock = 400; s.desk.presses = 0; s.stats.totalTime += 1000; fire(s); for (const e of s.pets.eggs) s.pets.met[e.id] = { xp: 0, taste: '' }; s.pets.eggs = []; } expect(petsMet(s).length).toBe(10); expect(n).toBeGreaterThan(60); });
  it('level up, grow, climb, and swap between libraries only', () => {
    const s = open('mouse', 9), seen: string[] = []; s.pets.met.crab = { xp: 0, taste: '' }; expect(stageOf(s, 'mouse')).toBe(1); expect(bringOut(s, 'crab')).toBe(false); const to = (n: number) => { s.pets.met.mouse.xp = xpFor(n) - 0.001; nourish(s, 'mouse', 1, e => seen.push(e.type)); };
    to(10); expect(stageOf(s, 'mouse')).toBe(2); expect(petPower(s, 'mouse')).toBeCloseTo(0.75); to(20); expect(stageOf(s, 'mouse')).toBe(3); expect(petPower(s, 'mouse')).toBeCloseTo(1); to(30); expect(climbs(s, 'mouse')).toBe(1); expect(rulesOf(s).survivors).toBe(0); to(40); expect(tierOf(s, 'mouse')).toBe(2); expect(rulesOf(s).survivors).toBeGreaterThan(0.05); expect(seen.filter(x => x === 'grown').length).toBe(2); expect(seen.filter(x => x === 'petclimb').length).toBe(2);
    s.pets.met.mouse.xp = 1e9; nourish(s, 'mouse', 1e9, () => {}); expect(petLevel(s, 'mouse')).toBe(TOP); expect(tierOf(s, 'mouse')).toBe(3); s.desk.books = 3; fire(s); expect(bringOut(s, 'crab')).toBe(true); expect(rulesOf(s).survivors).toBe(0);
  });
  const meals: Record<PetId, (s: GameState) => void> = {
    mouse: s => { s.desk.words = N(1e9); hire(s, 'quill', 5); }, crab: s => { s.desk.books = 9; fire(s); }, moth: s => finish(s, 2), octopus: s => { for (let i = 0; i < 20; i++) press(s); }, worm: s => { finish(s, 1); expect(feedBook(s, () => {})).toBe(true); }, snail: s => { s.desk.clock = 7200; s.desk.books = 3; fire(s); },
    fox: s => { s.desk.clock = 10; finish(s, 2); }, owl: s => { s.phase = 'shelving'; goAway(s, 7200); }, toad: s => finish(s, 2), phoenix: s => { s.desk.books = 6; fire(s); },
  };
  for (const p of PETS) it(`${p.title} grows from its own thing, and only on the desk`, () => { const s = open(p.id, 1), q = open('', 1); q.pets.met[p.id] = { xp: 0, taste: '' }; if (p.id === 'worm') s.desk.books = 3; meals[p.id](s); expect(s.pets.met[p.id].xp).toBeGreaterThan(0.25); if (p.id !== 'worm') meals[p.id](q); expect(q.pets.met[p.id].xp).toBe(0); });
  it('a book fed to the worm takes its ash with it, once', () => { const s = open('worm'); finish(s, 2); const was = s.desk.ash, b = snack(s)!; expect(feedBook(s, () => {})).toBe(true); expect(s.desk.ash.toNumber()).toBeCloseTo(was.minus(b.worth).toNumber()); expect(feedBook(s, () => {})).toBe(false); });
  it('creatures raised before levels keep their size and rarity', () => { const s = open('mouse'); for (const [age, deeds, lv, st, tier] of [[0, 0, 1, 1, 0], [6, 0, 10, 2, 0], [30, 0, 20, 3, 0], [2, 4, 30, 3, 1], [50, 12, 40, 3, 2], [99, 30, 50, 3, 3]]) { const raw = JSON.parse(serialize(s)); raw.pets.met.mouse = { age: age * 3600, deeds, taste: 'miser' }; const t = deserialize(JSON.stringify(raw)); expect(petLevel(t, 'mouse')).toBe(lv); expect(stageOf(t, 'mouse')).toBe(st); expect(tierOf(t, 'mouse')).toBe(tier); expect(t.pets.met.mouse.taste).toBe('miser'); expect(petLevel(deserialize(serialize(t)), 'mouse')).toBe(lv); } });
  it('a grown one takes on a story it has eaten, and the story stays', () => { const s = open('moth'); s.shelves.slots = [null]; s.shelves.owned.tide_table = { edition: 5, at: 0 }; s.phase = 'shelving'; touch(s); expect(feed(s, 'moth', 'miser')).toBe(false); expect(feed(s, 'moth', 'tide_table')).toBe(true); expect(rulesOf(s).tide).toBeGreaterThan(0); expect(s.shelves.owned.tide_table.edition).toBe(5); s.pets.met.moth.xp = 10; expect(feed(s, 'moth', 'tide_table')).toBe(false); });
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
  for (const p of PETS) { expect(p.loves.length).toBe(4); for (const l of p.loves) expect(ENDING[l], l).toBeTruthy(); expect(petPower(open(p.id, 1), p.id)).toBe(0.5); }
  const raw = JSON.parse(serialize(newGame())); delete raw.pets; delete raw.desk.thickest; delete raw.desk.slept; const s = deserialize(JSON.stringify(raw)); expect(s.pets.eggs).toEqual([]); expect(s.desk.thickest).toBe(0); s.pets.out = 'dragon'; s.pets.met.dragon = { xp: 1, taste: '' }; s.pets.eggs = [{ id: 'dragon', warm: 9 }]; touch(s); advance(deserialize(serialize(s)), 60); expect(PET.dragon).toBeUndefined();
});
describe('two in one body', () => {
  const pair = (a: PetId, b: PetId, level = 40, on = true) => { const s = open(a, level); s.pets.met[b] = { xp: xpFor(level) + 1e-6, taste: '' }; s.rail.trips = 1; s.phase = 'shelving'; if (on) expect(fuse(s, a, b)).toBe(true); s.phase = 'writing'; touch(s); return s; };
  it('only after a journey, grown, between libraries, and one at a time', () => {
    const s = pair('mouse', 'owl', 20, false); expect(fuse(s, 'mouse', 'owl')).toBe(false); s.phase = 'shelving'; s.rail.trips = 0; expect(fuse(s, 'mouse', 'owl')).toBe(false); s.rail.trips = 1; expect(fuse(s, 'mouse', 'mouse')).toBe(false); s.pets.met.owl.xp = 1; expect(fuse(s, 'mouse', 'owl')).toBe(false); s.pets.met.owl.xp = xpFor(21); s.pets.met.crab = { xp: 1e4, taste: '' }; s.pets.out = 'owl';
    expect(fuse(s, 'mouse', 'owl')).toBe(true); expect(onDesk(s)).toEqual(['mouse', 'owl']); expect(s.pets.made).toEqual(['post']); expect(fuse(s, 'owl', 'crab')).toBe(false); expect(rulesOf(s).away).toBeCloseTo(1 + 0.35 * 0.8 * petPower(s, 'owl')); expect(rulesOf(s).prices).toBeLessThan(1);
    const t = deserialize(serialize(s)); expect(onDesk(t)).toEqual(['mouse', 'owl']); const xp = s.pets.met.owl.xp; expect(part(s, 'owl')).toBe(true); expect(onDesk(s)).toEqual(['mouse']); expect(s.pets.met.owl.xp).toBe(xp); expect(rulesOf(s).away).toBe(1);
  });
  it('both halves grow from either’s thing, and the third ability needs both Rare', () => { const s = pair('mouse', 'owl', 21); const a = s.pets.met.mouse.xp, b = s.pets.met.owl.xp; nourish(s, 'owl', 3, () => {}); expect(s.pets.met.mouse.xp - a).toBeCloseTo(s.pets.met.owl.xp - b); expect(s.pets.met.mouse.xp).toBeGreaterThan(a); expect(third(s, 'post')).toBe(false); s.pets.met.mouse.xp = xpFor(41); expect(third(s, 'post')).toBe(true); });
  it('every pair has a name, and every creature two special ones', () => { const names = new Set<string>(); for (const p of PETS) { expect(FUSIONS.filter(f => f.of.includes(p.id)).length).toBe(2); for (const q of PETS) if (p !== q) { const n = fusedTitle(p.id, q.id); expect(n).toMatch(/^[A-Z][a-z]+ [A-Za-z]+$/); names.add(n); } } expect(names.size).toBe(80); });
  it('lantern crab lights the next library', () => { const s = pair('crab', 'moth'), q = pair('crab', 'moth', 39); for (const x of [s, q]) { x.desk.books = 9; fire(x); beginLibrary(x); } expect(s.desk.kept).toBeGreaterThan(1); expect(rulesOf(s).all / rulesOf(q).all).toBeCloseTo(1 + 0.08 * s.desk.kept); });
  it('sun moth lights everything after a blaze, for one library', () => { const s = pair('moth', 'phoenix'); s.pets.fires = 4; s.desk.books = 6; fire(s); beginLibrary(s); expect(sunlit(s)).toBe(1.2); s.desk.books = 6; fire(s); beginLibrary(s); expect(sunlit(s)).toBe(1); });
  it('everlight snail keeps the library’s age', () => { const s = pair('phoenix', 'snail'); s.desk.books = 6; s.desk.clock = 7200; fire(s); beginLibrary(s); expect(s.desk.age).toBe(7200); expect(s.desk.clock).toBe(0); const g = generalBonus(s, rulesOf(s)); s.desk.age = 0; expect(g).toBeGreaterThan(generalBonus(s, rulesOf(s)) * 1.3); });
  it('archive snail’s books gain with time', () => { const s = pair('snail', 'toad'); s.desk.clock = 0; const w = worth(s); s.desk.clock = 3600; expect(worth(s).div(w).toNumber()).toBeCloseTo(1.222, 2); });
  it('octotoad earns lamplight by hand', () => { const s = pair('toad', 'octopus'); s.stats.reveal.town = true; const was = s.town.light; press(s); expect(s.town.light).toBeGreaterThan(was); });
  it('kraken’s carried ash grows', () => { const s = pair('octopus', 'crab'); s.desk.books = 9; s.desk.ash = N(10000); fire(s); const was = s.desk.ash.toNumber(); expect(was).toBeGreaterThan(1000); beginLibrary(s); expect(s.desk.ash.toNumber()).toBe(Math.floor(was * 1.5)); });
  it('wildfire fox doubles hires in the rush only', () => { const s = pair('fox', 'mouse'); s.desk.clock = 10; s.desk.words = N(1e9); const was = s.desk.helpers.quill; hire(s, 'quill', 3); expect(s.desk.helpers.quill).toBe(was + 6); s.desk.clock = 999; hire(s, 'quill', 3); expect(s.desk.helpers.quill).toBe(was + 9); });
  it('night post comes after a night', () => { const s = pair('mouse', 'owl'), got: string[] = []; goAway(s, 3600, e => got.push(e.type)); expect(got).not.toContain('nightpost'); goAway(s, 7 * 3600, e => got.push(e.type)); expect(got).toContain('nightpost'); });
  it('professor loses nothing while you’re out', () => { const s = pair('owl', 'worm'), got: number[] = []; s.stats.away = true; for (let i = 0; i < 6; i++) { const w = worth(s), a = s.desk.ash; finish(s); got.push(s.desk.ash.minus(a).div(w).toNumber()); } for (const g of got) expect(near(g, 1.5, 0.05)).toBe(true); });
  it('smoke wyrm rushes after a meal', () => { const s = pair('worm', 'fox'); s.desk.clock = 5000; finish(s, 1); expect(s.desk.sprintExtra).toBeLessThan(1000); feedBook(s, () => {}); expect(s.desk.sprintExtra + rulesOf(s).sprintFor - s.desk.clock).toBeCloseTo(45, 0); });
});

describe('the numbers on the bar', () => {
  it('match the bar, and never read as full', () => {
    const s = newGame();
    for (const level of [1, 2, 9, 20, 49]) for (const part of [0, 0.5, 0.9999]) {
      s.pets.met.mouse = { xp: xpFor(level) + 1e-6 + part * (xpFor(level + 1) - xpFor(level) - 2e-6), taste: '' };
      const { has, need } = levelXp(s, 'mouse');
      expect(petLevel(s, 'mouse')).toBe(level); expect(has).toBeLessThan(need); expect(Math.abs(has / need - levelPart(s, 'mouse'))).toBeLessThan(1.5 / need + 0.001);
    }
  });
});
