import { describe, expect, it } from 'vitest';
import { N } from '../src/core/num';
import { advance, bookFill, canHireKind, canMoveCandle, closeBook, goAway, hire, moveCandle, press, price, rates, toggleLamp, worth } from '../src/core/engine';
import { beginLibrary, burn, buyNode, canBurn, editionNeed, keepable, placeEnding, refundTree, takeEnding } from '../src/core/shelves';
import { strengthIn } from '../src/core/rules';
import { ENDINGS } from '../src/content/endings';
import { PAIRS } from '../src/content/pairs';
import { BALANCE } from '../src/core/state';
import type { GameState } from '../src/core/types';
import { game, presses, rich, staff } from './helpers';

const has = (s: GameState, id: string) => s.desk.found.includes(id);
const ready = (s: GameState, books = 30) => { s.desk.books = books; s.desk.clock = 1000; s.desk.ash = N(50); return s; };
const general = (s: GameState) => rates(s).general;

describe('earning each ending', () => {
  it('The Ordinary Fire', () => { const s = ready(game()); expect(keepable(s).map(k => k.id)).toContain('ordinary_fire'); });
  it('The Insistent Hand', () => { const s = game(); presses(s, 499); expect(has(s, 'insistent_hand')).toBe(false); press(s); expect(has(s, 'insistent_hand')).toBe(true); });
  it('The House With No Hands', () => { const s = game([], staff); advance(s, 30); expect(has(s, 'no_hands')).toBe(true); });
  it('The Faithful Moth', () => { const s = game([], staff); moveCandle(s, 'books'); advance(s, 60); expect(has(s, 'faithful_moth')).toBe(true); });
  it('The Faithful Moth is lost by moving', () => { const s = game([], staff); moveCandle(s, 'books'); moveCandle(s, 'words'); advance(s, 60); expect(has(s, 'faithful_moth')).toBe(false); });
  it('The Restless Light', () => { const s = game([], { quill: 2 }); for (const st of ['letters', 'words', 'pages', 'books'] as const) moveCandle(s, st); advance(s, 900); expect(has(s, 'restless_light')).toBe(true); });
  it('The Dark Chapter', () => { const s = game([], staff); advance(s, 30); expect(has(s, 'dark_chapter')).toBe(true); });
  it('Unfinished', () => { const s = ready(game([], staff)); s.desk.book.done = s.desk.book.need.times(0.95); expect(keepable(s).map(k => k.id)).toContain('unfinished'); });
  it('The Short Goodbye', () => { const s = ready(game(['ordinary_fire'])); s.desk.clock = 200; expect(keepable(s).map(k => k.id)).toContain('short_goodbye'); });
  it('The Book That Would Not Close', () => { const s = game([], staff); moveCandle(s, 'pages'); advance(s, 30); expect(has(s, 'would_not_close')).toBe(true); });
  it("The Miser's Dictionary", () => { const s = rich(game([], staff)); advance(s, 1); expect(has(s, 'miser')).toBe(true); });
  it('A Staff of One', () => { const s = game([], { quill: 60 }); advance(s, 900); expect(has(s, 'staff_of_one')).toBe(true); });
  it('The Locked Door', () => { const s = game(['miser']); goAway(s, 3601); expect(has(s, 'locked_door')).toBe(true); });
});

describe('what each rule does', () => {
  const relib = (s: GameState) => { ready(s); burn(s, keepable(s).find(k => k.ok)?.id ?? null); beginLibrary(s); return s; };
  it('ordinary_fire: helpers survive', () => { expect(relib(game(['ordinary_fire'], staff)).desk.helpers.quill).toBe(9); expect(relib(game(['miser'], staff)).desk.helpers.quill).toBe(0); });
  it('insistent_hand: presses push the lit stage', () => { const s = game(['insistent_hand'], staff); moveCandle(s, 'pages'); const p = s.desk.pages; press(s); expect(s.desk.pages.minus(p).toNumber()).toBeGreaterThan(rates(s).pages.toNumber() * 0.45); });
  it('no_hands: stillness helps until a press', () => { const s = game(['no_hands'], staff); advance(s, 21); const g = general(s); press(s); expect(g).toBeGreaterThan(2 * general(s)); });
  it('faithful_moth: fixed and brighter', () => { const s = game(['faithful_moth'], staff); moveCandle(s, 'words'); expect(canMoveCandle(s)).toBe(false); const a = rates(s).light.words; advance(s, 600); expect(rates(s).light.words).toBeGreaterThan(1.9 * a); });
  it('restless_light: a glow is left behind', () => { const s = game(['restless_light'], staff); moveCandle(s, 'pages'); moveCandle(s, 'books'); const a = rates(s).pages; advance(s, 91); expect(a.gt(rates(s).pages)).toBe(true); });
  it('dark_chapter: helpers prefer the dark', () => { const s = game(['dark_chapter'], staff); expect(rates(s).letters.div(rates(game([], staff)).letters).toNumber()).toBeCloseTo(2.5); });
  it('unfinished: the book survives and is worth more (second edition)', () => { const s = game(['unfinished'], staff); ready(s); s.desk.book.index = 6; s.desk.book.done = s.desk.book.need.times(0.5); relib(s); expect(s.desk.book.fires).toBe(1); expect(s.desk.book.index).toBe(6); expect(bookFill(s)).toBeCloseTo(0.5); expect(worth(s).toNumber()).toBeCloseTo(BALANCE.worthGrowth ** 6 * 1.72 * s.desk.book.thick ** BALANCE.thickPower); });
  it('short_goodbye: fast, then slow', () => { const s = game(['short_goodbye'], staff); const a = general(s); advance(s, 301); expect(a / general(s)).toBeCloseTo(8); });
  it('would_not_close: only you close it', () => { const s = game(['would_not_close'], staff); advance(s, 600); expect(s.desk.books).toBe(0); expect(closeBook(s)).toBe(true); expect(s.desk.books).toBe(1); });
  it('miser: unspent words help', () => { const s = game(['miser'], staff); const a = general(s); rich(s); expect(general(s)).toBeGreaterThan(2 * a); });
  it('staff_of_one: one kind, every job', () => { const s = game(['staff_of_one'], { quill: 40 }); expect(rates(s).books.gt(rates(game([], { quill: 40 })).books.times(5))).toBe(true); expect(canHireKind(s, 'scribe')).toBe(false); });
  it('locked_door: oil for bursts', () => { const s = game(['locked_door'], staff); goAway(s, 7200); expect(s.shelves.oil).toBe(120); const a = general(s); toggleLamp(s); expect(general(s)).toBeCloseTo(4 * a); advance(s, 121); expect(s.desk.lampOn).toBe(false); });
});

describe('special pairs', () => {
  const pair = (id: string, h = staff) => game([PAIRS.find(p => p.id === id)!.of], h);
  it('has 11, each from real endings, covering all 12', () => { const t1 = ENDINGS.filter(e => !e.tier).map(e => e.id), p1 = PAIRS.filter(p => p.of.every(i => t1.includes(i))); expect(t1).toHaveLength(12); expect(p1).toHaveLength(11); expect(new Set(p1.flatMap(p => p.of)).size).toBe(12); expect(ENDINGS).toHaveLength(30); expect(PAIRS).toHaveLength(30); expect(PAIRS.every(p => p.of.every(i => ENDINGS.some(e => e.id === i)))).toBe(true); });
  it('two_flames', () => { const s = pair('two_flames'); moveCandle(s, 'words'); expect(moveCandle(s, 'books', 'wander')).toBe(true); expect(rates(s).light.books).toBeGreaterThan(2); expect(canMoveCandle(s, 'wander')).toBe(true); });
  it('ghost_writer', () => { const s = pair('ghost_writer'); moveCandle(s, 'books'); advance(s, 25); const b = s.desk.pages; expect(s.desk.still).toBeGreaterThan(20); expect(b.gt(0)).toBe(true); });
  it('the_long_book', () => { const s = pair('the_long_book'); s.desk.clock = 100; s.desk.book.done = N(5); expect(canBurn(s)).toBe(true); burn(s, keepable(s).find(k => k.ok)?.id ?? null); beginLibrary(s); expect(s.desk.book.past).toBeCloseTo(5); expect(s.desk.book.fires).toBe(1); });
  it('loyal_staff', () => { const s = pair('loyal_staff', { ...staff, quill: 100 }); ready(s); burn(s, keepable(s).find(k => k.ok)?.id ?? null); beginLibrary(s); expect(s.desk.helpers.quill).toBe(65); });
  it('moths_dark', () => { const s = pair('moths_dark'); const a = rates(s).letters; advance(s, 3600); expect(rates(s).letters.div(a).toNumber()).toBeGreaterThan(2); });
  it('running_out', () => { const s = pair('running_out'); advance(s, 60); expect(s.desk.sprintExtra).toBeGreaterThan(0); });
  it('compound_interest', () => { const a = pair('compound_interest'), b = game(['miser', 'locked_door'], staff); goAway(a, 28800); goAway(b, 28800); expect(a.desk.totalWords.gt(b.desk.totalWords.times(1.8))).toBe(true); });
  it('running_lantern', () => { const s = pair('running_lantern'); const b = s.desk.pages; moveCandle(s, 'pages'); expect(s.desk.pages.gt(b)).toBe(true); });
  it('nobody_home', () => { const s = pair('nobody_home'); advance(s, 620); expect(s.shelves.oil).toBeGreaterThan(80); });
  it('buried_hoard', () => { const s = pair('buried_hoard'); const a = price(s, 'quill'); moveCandle(s, 'words'); expect(price(s, 'quill').gt(a.times(2))).toBe(true); });
  it('the_apprentice', () => { const s = pair('the_apprentice', { quill: 5 } as typeof staff); presses(s, 30); expect(s.desk.helpers.quill).toBe(6); });
  it('ordinary pairs keep 60% of each rule, special pairs all of it', () => {
    const s = game([['miser', 'unfinished'], ['dark_chapter', 'faithful_moth']]);
    expect(strengthIn(s, s.shelves.slots[0]!, 'miser')).toBe(0.6); expect(strengthIn(s, s.shelves.slots[1]!, 'faithful_moth')).toBe(1);
  });
});

describe('burning', () => {
  it('needs five books the first time, then one', () => { const s = game(); s.desk.clock = 99; s.desk.books = 4; expect(canBurn(s)).toBe(false); s.desk.books = 5; expect(canBurn(s)).toBe(true); });
  it('keeps one ending and piles the rest', () => {
    const s = ready(game()); s.desk.found = ['miser', 'faithful_moth']; burn(s, 'miser');
    expect(Object.keys(s.shelves.owned)).toEqual(['miser']); expect(s.shelves.pile.sort()).toEqual(['faithful_moth', 'ordinary_fire']); expect(s.shelves.ash.toNumber()).toBe(50);
  });
  it('sends new endings from small fires to the pile', () => {
    const s = game(['miser']); ready(s, 2); s.desk.found = ['faithful_moth']; expect(keepable(s)[0].ok).toBe(false); expect(burn(s, null)).not.toBeNull(); expect(s.shelves.pile).toEqual(['faithful_moth']);
  });
  it('refuses to burn past a waiting choice', () => { const s = ready(game()); expect(burn(s, null)).toBeNull(); expect(s.phase).toBe('writing'); });
  it('offers editions when nothing is new, for big enough libraries', () => {
    const s = game(['miser']); ready(s, 3); expect(editionNeed(s, 'miser')).toBe(10); expect(keepable(s)[0].ok).toBe(false); expect(burn(s, null)).not.toBeNull();
    beginLibrary(s); ready(s, 10); burn(s, 'miser'); expect(s.shelves.owned.miser.edition).toBe(2);
  });
  it('binds once the shelf is full, and unbinds', () => {
    const s = game(['miser']); s.shelves.owned.dark_chapter = { edition: 1, at: 1 }; expect(placeEnding(s, 'dark_chapter', 0)).toBe(false);
    s.phase = 'shelving'; expect(placeEnding(s, 'dark_chapter', 0)).toBe(true); s.shelves.owned.unfinished = { edition: 1, at: 1 };
    expect(placeEnding(s, 'unfinished', 0)).toBe(false); expect(takeEnding(s, 'miser')).toBe(true); expect(s.shelves.slots).toEqual([{ a: 'dark_chapter' }]);
  });
  it('banks time away while the shelf is being arranged', () => {
    const s = ready(game()); burn(s, 'ordinary_fire'); placeEnding(s, 'ordinary_fire', 0); s.desk.helpers.quill = 10;
    const a = goAway(s, 7200)!; expect(a.banked).toBe(true); expect(s.desk.totalWords.toNumber()).toBe(0); beginLibrary(s); expect(s.desk.totalWords.toNumber()).toBeGreaterThan(1000);
  });
  it('spends and refunds ash', () => {
    const s = ready(game()); burn(s, 'ordinary_fire'); expect(buyNode(s, 's2')).toBe(false); expect(buyNode(s, 's1')).toBe(true); expect(s.shelves.slots).toHaveLength(2);
    expect(refundTree(s)).toBe(true); expect(s.shelves.slots).toHaveLength(1); expect(s.shelves.ash.toNumber()).toBe(50); beginLibrary(s); expect(refundTree(s)).toBe(false);
  });
  it('never leaves a Moth or One Kind library stuck', () => {
    const s = game([['faithful_moth', 'staff_of_one']], staff); ready(s); moveCandle(s, 'words'); burn(s, keepable(s).find(k => k.ok)?.id ?? null); beginLibrary(s);
    expect(canMoveCandle(s)).toBe(true); rich(s); expect(hire(s, 'scribe')).toBe(true);
  });
});
