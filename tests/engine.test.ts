import { describe, expect, it } from 'vitest';
import { N, fmt } from '../src/core/num';
import { advance, awaySeconds, bookFill, goAway, hire, moveCandle, press, rates, worth } from '../src/core/engine';
import { BALANCE, newGame } from '../src/core/state';
import { game, near, presses, rich, staff } from './helpers';

describe('numbers', () => {
  it('reads well at every size', () => {
    expect([5, 999, 1234, 45600, 1.5e6].map(v => fmt(v))).toEqual(['5', '999', '1.23K', '45.6K', '1.50M']);
    expect(fmt(N('1e5000'))).toBe('1.00e5000');
  });
});
describe('writing', () => {
  it('makes a word from five presses', () => {
    const s = newGame(); presses(s, 5);
    expect(s.desk.letters.toNumber()).toBe(5); expect(s.desk.words.toNumber()).toBeCloseTo(1);
  });
  it('makes the first book one page long', () => {
    const s = newGame(); presses(s, 300);
    expect(s.desk.books).toBe(1);
  });
  it('shows only what can be used', () => {
    const s = newGame(); expect(s.stats.reveal).toEqual({});
    presses(s, 15); expect(s.stats.reveal.quill).toBe(true); expect(s.stats.reveal.candle).toBeUndefined();
  });
  it('gives the same result in large and small steps', () => {
    for (const shelf of [[], ['faithful_moth'], ['short_goodbye'], ['restless_light'], [['insistent_hand', 'no_hands'] as [string, string]]] as (string | [string, string])[][]) {
      const a = game(shelf, staff), b = game(shelf, staff);
      for (const s of [a, b]) { moveCandle(s, 'words'); if (!shelf.includes('faithful_moth')) moveCandle(s, 'pages'); }
      advance(a, 7200);
      for (let i = 0; i < 72000; i++) advance(b, 0.1);
      expect(near(a.desk.totalWords.toNumber(), b.desk.totalWords.toNumber()), `${shelf} words`).toBe(true);
      expect(near(a.desk.ash.toNumber(), b.desk.ash.toNumber()), `${shelf} ash`).toBe(true);
      expect(a.desk.books).toBe(b.desk.books);
    }
  });
});
describe('the candle has four purposes', () => {
  const lit = (st: 'letters' | 'words' | 'pages' | 'books') => { const s = game([], staff); moveCandle(s, st); return s; };
  it('letters: strongest presses', () => {
    const a = lit('letters'), b = lit('words');
    expect(rates(a).press.div(rates(b).press).toNumber()).toBeGreaterThan(5);
  });
  it('words: a bonus that grows over a long library', () => {
    const a = lit('words'), b = lit('books'); advance(a, 14400); advance(b, 14400);
    expect(rates(a).general).toBeGreaterThan(3 * rates(b).general);
  });
  it('pages: each book is worth more', () => {
    const a = lit('pages'), b = lit('books'); let wa = N(0), wb = N(0);
    advance(a, 3600, e => { if (e.type === 'book') wa = e.worth.div(N(BALANCE.worthGrowth).pow(e.index)); });
    advance(b, 3600, e => { if (e.type === 'book') wb = e.worth.div(N(BALANCE.worthGrowth).pow(e.index)); });
    expect(wa.toNumber()).toBeGreaterThan(1.6 * wb.toNumber());
  });
  it('books: finishes the most books', () => {
    const n = (['letters', 'words', 'pages', 'books'] as const).map(st => { const s = lit(st); advance(s, 600); return s.desk.books + bookFill(s); });
    expect(Math.max(...n)).toBe(n[3]);
  });
});
describe('time away', () => {
  it('tapers without stopping', () => {
    expect(awaySeconds(8 * 3600)).toBe(4 * 3600);
    expect(awaySeconds(24 * 3600)).toBe(8 * 3600);
    expect(awaySeconds(34 * 3600)).toBe(9 * 3600);
  });
  it('ignores a clock that went backwards', () => {
    const s = game([], staff); const w = s.desk.words;
    expect(goAway(s, -5000)).toBeNull(); expect(goAway(s, NaN)).toBeNull(); expect(s.desk.words.eq(w)).toBe(true);
  });
  it('handles a month away quickly and finitely', () => {
    const s = game(['faithful_moth', 'miser', ['locked_door', 'no_hands']], { quill: 400, typesetter: 400, scribe: 400, binder: 400 });
    moveCandle(s, 'books'); const t = performance.now(); goAway(s, 30 * 86400);
    expect(performance.now() - t).toBeLessThan(1000); expect(Number.isFinite(worth(s).mantissa)).toBe(true); expect(s.desk.books).toBeGreaterThan(20);
  });
});
describe('hiring', () => {
  it('takes words and adds work', () => {
    const s = rich(game()); expect(hire(s, 'scribe', 5)).toBe(true); expect(s.desk.helpers.scribe).toBe(5);
    expect(rates(s).pages.toNumber()).toBeGreaterThan(0);
  });
  it('refuses what you cannot afford', () => { const s = game(); expect(hire(s, 'binder')).toBe(false); });
  it('press never goes below one letter', () => { const s = game(); const l = s.desk.letters; press(s); expect(s.desk.letters.minus(l).toNumber()).toBeGreaterThanOrEqual(1); });
});
