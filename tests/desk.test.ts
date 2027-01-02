// The desk as a room: what turns up in it, and when.
import { expect, it } from 'vitest';
import { fmtTime } from '../src/core/num';
import { newGame } from '../src/core/state';
import type { Stage } from '../src/core/types';
import { SHELF, TABLE } from '../src/ui/deskart';
import { candleSpot, crewNow, crowd, furniture, shelfNow, soot, spotsNow } from '../src/ui/deskroom';
import { game } from './helpers';

const STAGES: Stage[] = ['letters', 'words', 'pages', 'books'];
it('a crowd grows quickly at first, then slowly, and never past what fits', () => {
  expect([0, 2, 3, 5, 8, 14, 24, 40, 1e6].map(crowd)).toEqual([0, 0, 1, 2, 3, 4, 5, 6, 6]);
});
it('a new game is a bare room: nothing in it gives away what’s coming', () => {
  const s = newGame(0), f = furniture(s);
  expect(f).toMatchObject({ kept: [], cabinet: false, lamps: false, rug: '', clock: false, cards: 0, chain: false, gold: false });
  expect(spotsNow(s)).not.toContain('data-act'); expect(soot(s)).toBe(0); expect(crewNow(s).match(/class="dust /g)).toHaveLength(4); expect(crewNow(s)).not.toContain('fig ');
});
it('people sit down as you hire them, and dust sheets come off for good', () => {
  const s = newGame(0); s.stats.reveal.quill = s.stats.reveal.words = s.stats.reveal.typesetter = true; s.desk.helpers.typesetter = 1;
  const one = crewNow(s).match(/fig near/g)?.length ?? 0; s.desk.helpers.typesetter = 9; expect(crewNow(s).match(/fig (near|far)/g)!.length).toBeGreaterThan(one);
  s.desk.helpers.typesetter = 0; expect(crewNow(s).match(/class="dust off/g)!.length).toBeGreaterThan(0);
});
it('the candle stands on the table it’s helping', () => {
  const s = game([], { quill: 5, typesetter: 5, scribe: 5, binder: 5 });
  STAGES.forEach((st, i) => { const at = candleSpot(s, st)!; expect(at.x).toBeGreaterThan(TABLE.x[i]); expect(at.x).toBeLessThan(TABLE.x[i] + TABLE.w); expect(at.y).toBeLessThan(TABLE.y); });
  expect(candleSpot(s, null)).toBeNull();
});
it('soot is thick after a fire, and gone in eight minutes', () => {
  const s = game(); s.shelves.burns = 1; s.desk.clock = 0; expect(soot(s)).toBeCloseTo(0.85); s.desk.clock = 240; expect(soot(s)).toBeCloseTo(0.425); s.desk.clock = 480; expect(soot(s)).toBe(0); s.desk.clock = 9e9; expect(soot(s)).toBe(0);
  s.phase = 'shelving'; expect(soot(s)).toBeCloseTo(0.85);
});
it('every book in the library is on the shelf until it’s full, and then it stays full', () => {
  const s = game(), count = () => shelfNow(s, () => '#888').match(/<i data-k/g)?.length ?? 0;
  for (const n of [0, 1, 7, SHELF.length, SHELF.length + 500]) { s.desk.books = n; expect(count()).toBe(Math.min(n, SHELF.length)); }
});
it('very long waits read as words, not as a computer’s number', () => {
  expect(fmtTime(90)).toBe('1m 30s'); expect(fmtTime(3 * 86400 + 7200)).toBe('3d 2h'); expect(fmtTime(86400 * 5000)).toBe('5.00Kd'); expect(fmtTime(1e92)).toMatch(/^\d\.\d\de\d+d$/); expect(fmtTime(Infinity)).toBe('a very long time');
});
