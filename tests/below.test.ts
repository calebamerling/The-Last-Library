import { expect, it } from 'vitest';
import { CURSE } from '../src/content/curses';
import { ENDING } from '../src/content/endings';
import { DEPTH, PET_FLOOR, PLACE_FLOOR, STORY_FLOOR, floorAt, goalFor } from '../src/content/floors';
import { belowOpen, comeUp, floorGoal, floorNow, planFloor, settleFloor, storiesBelow, wentDown } from '../src/core/below';
import { advance, bookTarget, canHire, closeBook, hire, rates, roomFor, tierOpen } from '../src/core/engine';
import { onDesk, places } from '../src/core/pets';
import { N } from '../src/core/num';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, canGiveUp, keepable, slotCount } from '../src/core/shelves';
import { newGame } from '../src/core/state';
import type { GameEvent, GameState } from '../src/core/types';
import { game, staff } from './helpers';

/** Two trains gone, and the next library about to be written. */
const ready = (done = 0) => { const s = game(); s.rail.trips = 2; s.below.done = done; s.phase = 'shelving'; touch(s); return s; };
const down = (done = 0) => { const s = ready(done); planFloor(s); expect(beginLibrary(s)).toBe(true); return s; };
/** Finish this many books, honestly. */
const books = (s: GameState, n: number) => { const ev: GameEvent[] = []; for (let i = 0; i < n; i++) { const was = s.desk.books; s.desk.book.done = bookTarget(s); if (!closeBook(s, e => ev.push(e))) advance(s, 0.001, e => ev.push(e)); expect(s.desk.books).toBe(was + 1); } return ev; };

it('the stairs turn up after the second train', () => {
  const s = game(); s.rail.trips = 1; expect(belowOpen(s)).toBe(false); expect(planFloor(s)).toBe(false); advance(s, 1); expect(s.stats.reveal.below).toBeFalsy();
  s.rail.trips = 2; advance(s, 1); expect(belowOpen(s)).toBe(true); expect(s.stats.reveal.below).toBe(true);
});
it('every floor for a long way down has a name, a rule, a gift and a goal that fits', () => {
  for (let n = 1; n <= 200; n++) {
    const f = floorAt(n); expect(f.title && f.say && f.gift.text, String(n)).toBeTruthy(); expect(f.rules.length).toBe(n % 5 === 0 || n > 15 ? 2 : 1); expect(new Set(f.rules).size).toBe(f.rules.length);
    expect(!!f.loose).toBe(n % 5 === 0); if (f.loose) expect(CURSE[f.loose]).toBeTruthy(); expect(goalFor(f, 0)).toBeGreaterThan(9); expect(goalFor(f, 400)).toBeGreaterThan(goalFor(f, 100)); expect(goalFor(f, 300)).toBeLessThan(400);
  }
});
it('you go down after the next fire, and can change your mind', () => {
  const s = ready(); expect(planFloor(s)).toBe(true); expect(s.below.next).toBe(true); planFloor(s); expect(s.below.next).toBe(false); beginLibrary(s); expect(floorNow(s)).toBe(null);
  planFloor(s); expect(floorNow(s)).toBe(null); // it waits for the fire
});
it('each strange rule does what it says', () => {
  const at = (id: string) => { let n = 1; while (floorAt(n).rules[0].id !== id || floorAt(n).loose) n++; const s = down(n - 1); expect(floorNow(s)!.n).toBe(n); return s; }, plain = rulesOf(ready());
  expect(rulesOf(at('dark')).noCandle).toBe(true); expect(rulesOf(at('hush')).noPress).toBe(true); expect(rulesOf(at('shelf')).oneShelf).toBe(true); expect(rulesOf(at('empty')).noStaff).toBe(true);
  expect(rulesOf(at('dear')).prices / plain.prices).toBeGreaterThan(1e5); expect(rulesOf(at('long')).length / plain.length).toBeCloseTo(1000, 0); expect(rulesOf(at('damp')).rot).toBeGreaterThan(0.04);
  const s = at('steep'); s.pets.met.mouse = { xp: 0, taste: '' }; s.pets.out = 'mouse'; touch(s); expect(onDesk(s)).toEqual([]); comeUp(s); expect(onDesk(s)).toEqual(['mouse']);
});
it('a small staffroom is never overfilled', () => {
  const s = down(12); expect(rulesOf(s).cap).toBe(60); s.desk.words = N('1e90'); s.desk.totalWords = N('1e90'); for (const k of ['quill', 'typesetter', 'scribe', 'binder']) s.stats.reveal[k] = true;
  s.desk.helpers.quill = 55; expect(roomFor(s)).toBe(5); expect(canHire(s, 'quill', 10)).toBe(false); expect(hire(s, 'quill', 5)).toBe(true); expect(canHire(s, 'typesetter')).toBe(false);
  comeUp(s); expect(roomFor(s)).toBe(Infinity);
});
it('clearing a floor lifts its rule, leaves its gift, and lets the library go on', () => {
  const s = down(), goal = floorGoal(s); books(s, goal - 1 - s.desk.books); expect(s.below.done).toBe(0); const was = rulesOf(s).all, ev = books(s, 1);
  expect(s.below.done).toBe(1); expect(ev.filter(e => e.type === 'floor')).toHaveLength(1); expect(floorNow(s)).toBe(null); expect(rulesOf(s).noCandle).toBe(false); expect(rulesOf(s).all / was).toBeCloseTo(1.25); expect(s.phase).toBe('writing');
  books(s, 200); expect(s.below.done).toBe(1); // one floor for each library
});
it('the goal holds still while you work at it, and eases a little every day', () => {
  const s = down(3); s.below.most = 100; s.below.goal = 0; settleFloor(s); const g = floorGoal(s); s.below.most = 900; expect(floorGoal(s)).toBe(g); s.stats.totalTime += 10 * 86400; expect(floorGoal(s)).toBeLessThan(g); s.stats.totalTime += 1e4 * 86400; expect(floorGoal(s)).toBe(DEPTH.least);
});
it('coming back up costs nothing, and the floor is still there', () => {
  const s = down(); books(s, 5); const n = s.desk.books; expect(comeUp(s)).toBe(true); expect(s.desk.books).toBe(n); expect(rulesOf(s).noCandle).toBe(false); expect(comeUp(s)).toBe(false); books(s, 60); expect(s.below.done).toBe(0); expect(planFloor(s)).toBe(true);
});
it('burning a library that hasn’t cleared its floor tries the same floor again, and a stuck one can always be given up', () => {
  const s = down(); s.desk.clock = 301; expect(canGiveUp(s)).toBe(true); books(s, 12); expect(burn(s, keepable(s).find(o => o.ok)?.id ?? null)).toBeTruthy(); expect(s.below.on).toBe(0); expect(s.below.next).toBe(true); beginLibrary(s); expect(floorNow(s)!.n).toBe(1);
});
it('a fourth pet, three stories, and a place on the shelf', () => {
  const s = game(), p = places(s), k = slotCount(s); s.below.done = PET_FLOOR; expect(places(s)).toBe(p + 1); expect(storiesBelow(s)).toBe(false); expect(tierOpen(s, 4)).toBe(false);
  s.below.done = STORY_FLOOR; expect(tierOpen(s, 4)).toBe(true); expect(slotCount(s)).toBe(k); s.below.done = PLACE_FLOOR; expect(slotCount(s)).toBe(k + 1);
  for (const id of ['stairwell', 'lost_property', 'smaller_library']) expect(ENDING[id], id).toBeTruthy();
});
it('a decree doesn’t reach down there, and isn’t used up', () => {
  const s = ready(); s.author.ended = true; s.author.library = 9; const up = structuredClone(s); planFloor(s); beginLibrary(s); beginLibrary(up); Object.assign(s.desk.helpers, staff); Object.assign(up.desk.helpers, staff); s.desk.clock = 60; expect(wentDown(s)).toBe(true); expect(rates(s).letters.gt(rates(up).letters)).toBe(true);
  books(s, 60); expect(burn(s, keepable(s).find(o => o.ok)?.id ?? null)).toBeTruthy(); expect(s.author.library).toBe(9);
});
it('a save from before the stairs still opens, and floors survive being saved', () => {
  const s = ready(7); s.below.next = true; s.below.most = 88; const b = deserialize(serialize(s))!; expect(b.below).toEqual(s.below);
  const old = JSON.parse(serialize(newGame())); const raw = old.state ?? old; delete raw.below; const back = deserialize(JSON.stringify(old)); if (back) expect(back.below.done).toBe(0);
});
