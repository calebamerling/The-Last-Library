import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { advance, moveCandle, rates } from '../src/core/engine';
import { secondsToBook } from '../src/core/goals';
import { importCode } from '../src/core/save';
import { newGame } from '../src/core/state';
import { HELPER_IDS, STAGES } from '../src/core/types';
import { TERMS, gauge, guide, tipFor, tipHtml, without } from '../src/ui/tips';
import { game, staff } from './helpers';

it('the timer is right wherever the candle is', () => {
  for (const at of [null, ...STAGES]) { const s = game([], staff); s.stats.reveal.candle = true; s.desk.vocab = 1e6; if (at) moveCandle(s, at); const want = secondsToBook(s), n = s.desk.books; let t = 0; while (s.desk.books === n && t < want * 4) { advance(s, want / 200); t += want / 200; } expect(Math.abs(t / want - 1), String(at)).toBeLessThan(0.1); }
});
it('looking at what the candle would do doesn’t move it, and tells the truth', () => {
  for (const st of STAGES) { const s = game([], staff); s.stats.reveal.candle = true; s.desk.candle = 'letters'; const before = JSON.stringify(s), g = gauge(s, st); without(s, st); expect(JSON.stringify(s)).toBe(before); s.desk.candle = st; expect(g.book).toBe(secondsToBook(s)); expect(g.rate.eq(rates(s)[st])).toBe(true); }
});
it('everything has a sensible explanation at every point of the game, and early players see only what they’ve met', () => {
  const keys = [...TERMS.map(t => t.id), ...STAGES.flatMap(x => [`candle:${x}`, `row:${x}`]), ...HELPER_IDS.map(h => `helper:${h}`), ...['town', 'desk', 'shelves', 'pets', 'characters', 'wing', 'author'].map(r => `room:${r}`)];
  for (const s of [newGame(), ...['day2', 'day4', 'day10', 'day20', 'day27', 'day30'].map(d => importCode(readFileSync(`public/jumps/${d}.txt`, 'utf8')))]) { for (const k of keys) { const t = tipFor(s, k); expect(t, k).toBeTruthy(); expect(tipHtml(t!), k).not.toMatch(/NaN|undefined|Infinity|\[object/); } guide(s); }
  expect(guide(newGame())).not.toMatch(/Whispers|Lamplight|Memories|Authority|Scorched|Ash creatures/); expect(tipFor(newGame(), 'nonsense')).toBe(null);
});
