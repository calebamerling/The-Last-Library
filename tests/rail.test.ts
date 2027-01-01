import { describe, expect, it } from 'vitest';
import { CURSES } from '../src/content/curses';
import { ENDING, ENDINGS } from '../src/content/endings';
import { DUOS, PLACES, POST, POWER, POWERS, RUNAWAYS } from '../src/content/rail';
import { advance, awayWork, groundSpeed, highTide, rates, worth } from '../src/core/engine';
import { N } from '../src/core/num';
import { canHalf, canTempt, catOn, dismiss, nextDoorShare, phoenixStrength, sit, tempt } from '../src/core/powers';
import { LAMPS, POST_GAP, TRIPS_TO_END, depart, departReady, lampsLit, offer, place, railOpen } from '../src/core/rail';
import { forgetSigns, lastReady } from '../src/core/resets';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, canBurn, fireAsh, halfBurn, keepable } from '../src/core/shelves';
import { newGame } from '../src/core/state';
import { build, spirits } from '../src/core/town';
import type { GameEvent, GameState } from '../src/core/types';

const ready = (): GameState => {
  const s = newGame(); s.stats.reveal.town = true; s.shelves.burns = 40; s.wing.unwrites = 1; s.rail.eraUnwrites = 1; s.readers.helped = 30;
  for (const e of ENDINGS) s.shelves.owned[e.id] = { edition: 5, at: 1 }; for (const c of CURSES) s.wing.beaten[c.id] = true;
  s.town.plots = ['mill', 'inn', 'school', 'bindery', 'chandler', 'station', null, null]; s.town.levels = { mill: 10, inn: 10, school: 10, bindery: 10, chandler: 10, station: 10 }; touch(s); return s;
};
const withPower = (...ids: string[]) => { const s = ready(); s.rail.powers = ids; s.shelves.slots = [{ a: 'faithful_moth' }, { a: 'miser' }]; s.desk.helpers.quill = 300; s.desk.helpers.typesetter = 200; s.desk.helpers.scribe = 100; s.desk.helpers.binder = 50; touch(s); return s; };
const quiet = () => {};
const next = (s: GameState) => { s.phase = 'shelving'; expect(beginLibrary(s)).toBe(true); };

describe('the night train', () => {
  it('needs the Unwrite first, and then any three others', () => {
    const s = ready(); expect(railOpen(s)).toBe(true); expect(departReady(s)).toBe(true); s.rail.trips = 1; s.rail.eraUnwrites = 0; expect(lampsLit(s)).toBe(LAMPS - 1); expect(departReady(s)).toBe(false); expect(depart(s, 'cat')).toBe(false);
    const t = newGame(); expect(railOpen(t)).toBe(false); expect(lampsLit(t)).toBe(0);
  });
  it('offers three you don’t have, and the same three until you choose', () => {
    const s = ready(); s.rail.powers = ['cat', 'blank']; const o = [...offer(s)]; expect(new Set(o).size).toBe(3); expect(o).not.toContain('cat'); expect(offer(deserialize(serialize(s)))).toEqual(o);
    expect(depart(s, 'cat')).toBe(false); expect(depart(s, null)).toBe(false); expect(depart(s, o[1])).toBe(true); expect(s.rail.powers).toEqual(['cat', 'blank', o[1]]);
  });
  it('leaves the ash, memories, whispers and street, and carries the rest', () => {
    const s = ready(); s.shelves.ash = N(1e9); s.characters.memories = N(50); s.wing.whispers = N(20); s.wing.tree.w1 = true; s.characters.met.x = undefined as never; delete s.characters.met.x; s.shelves.pairs.p = 1 as never; s.charred.words.red = 3 as never; const old = [...s.town.plots];
    expect(depart(s, offer(s)[0])).toBe(true);
    expect([s.shelves.ash, s.characters.memories, s.wing.whispers].every(n => n.eq(0))).toBe(true); expect(s.wing.tree).toEqual({}); expect(s.town.plots.every(p => p === null)).toBe(true); expect(s.town.light).toBeGreaterThan(0);
    expect(Object.keys(s.shelves.owned).length).toBe(ENDINGS.length); expect(s.shelves.pairs.p).toBeTruthy(); expect(s.charred.words.red).toBe(3); expect(Object.keys(s.wing.beaten).length).toBe(CURSES.length);
    expect(s.rail.cards[0].plots).toEqual(old); expect(s.rail.cards[0].place).toBe('street'); expect(place(s).id).toBe('harbour'); expect(build(s, 'mill', 7)).toBe(true); expect(departReady(s)).toBe(false);
  });
  it('the ending waits for three towns', () => { const s = ready(); s.wing.unwrites = 5; expect(lastReady(s)).toBe(false); s.rail.trips = TRIPS_TO_END; expect(lastReady(s)).toBe(true); });
  it('goes round again, and still runs when there’s nothing left to learn', () => {
    const s = ready(); s.rail.powers = POWERS.map(p => p.id); s.rail.trips = 7; expect(offer(s)).toEqual([]); expect(depart(s, null)).toBe(true); expect(place(s).id).toBe('street');
    const e = ready(); e.author.ended = true; e.author.library = 9; e.rail.libraryAt = 5; expect(departReady(e)).toBe(true); expect(depart(e, offer(e)[0])).toBe(true);
  });
  it('towns write back in order, and stop when they’ve said it all', () => {
    const s = ready(); depart(s, offer(s)[0]); next(s); const got: GameEvent[] = [], before = s.town.light;
    for (let i = 0; i < 9; i++) { s.stats.totalTime += POST_GAP; advance(s, 1, e => e.type === 'post' && got.push(e)); } expect(got.length).toBe(POST.street.length); expect(got.map(e => e.type === 'post' && e.index)).toEqual([0, 1, 2, 3, 4]); expect(s.town.light).toBeGreaterThan(before);
  });
});
it('a town asks for less the longer it waits, in whole numbers, and never for nothing', () => {
  const s = ready(); depart(s, offer(s)[0]); s.characters.last = { ash: N(1e30), books: 200, deep: 90 }; s.characters.eraForgets = 7; const at = (days: number) => { s.stats.totalTime = s.rail.since + days * 86400; return forgetSigns(s).map(g => g.need); };
  const now = at(0), later = at(6), ages = at(400); later.forEach((n, i) => expect(n).toBeLessThanOrEqual(now[i])); expect(later[2]).toBeLessThan(now[2]); ages.forEach((n, i) => { expect(n).toBeGreaterThan(0); if (i !== 2) expect(Number.isInteger(n)).toBe(true); }); expect(ages[2]).toBeGreaterThan(1e5);
});
describe('each place has its own rule', () => {
  const at = (n: number) => { const s = withPower(); s.rail.trips = n; touch(s); return s; };
  it('the Harbour speeds up with the tide', () => { const s = at(1); s.desk.clock = 10; const low = rates(s).letters; s.desk.clock = 250; expect(highTide(250)).toBe(true); expect(rates(s).letters.div(low).toNumber()).toBeCloseTo(1.75, 1); });
  it('the tide is worth the same whether you watch it or not', () => { const a = at(1), b = at(1); for (let i = 0; i < 720; i++) advance(a, 1); advance(b, 720); expect(b.desk.books).toBeGreaterThan(0); expect(Math.abs(a.desk.books - b.desk.books)).toBeLessThanOrEqual(1); });
  it('the Hill pays more for tall piles', () => { const s = at(2), f = at(0); s.town.plots = []; f.town.plots = []; touch(s); touch(f); s.desk.book.index = f.desk.book.index = 20; expect(worth(s).div(worth(f)).toNumber()).toBeCloseTo(1.08 ** 13); });
  it('the Woods grow, up to twice', () => { const s = at(3); s.desk.clock = 600; expect(groundSpeed(s)).toBeCloseTo(1.2); s.desk.clock = 1e6; expect(groundSpeed(s)).toBe(2); });
  it('the ground suits different buildings', () => { for (const [trip, id, good, bad] of [[1, 'mill', 6, 1], [2, 'school', 3, 0]] as const) { for (const [plot, want] of [[good, 1.35], [bad, 1]] as const) { const s = at(trip); s.town.plots = Array(8).fill(null); s.town.plots[plot] = id; expect(spirits(s, id)).toBeCloseTo(want); } } });
});
describe('the ten powers', () => {
  it('there are ten, each with words and a place to go wrong', () => { expect(POWERS.length).toBe(10); expect(DUOS.every(d => d.of.every(o => POWER[o]))).toBe(true); expect(Object.keys(RUNAWAYS).sort()).toEqual(ENDINGS.map(e => e.id).sort()); expect(PLACES.every(p => POST[p.id].length === 5)).toBe(true); });
  it('Two Desks writes about twice the books, and the first desk doesn’t slow down', () => { const a = withPower(), b = withPower('two_desks'); advance(a, 600); advance(b, 600); expect(b.desk.books).toBeGreaterThan(a.desk.books * 1.5); expect(b.desk.books - b.desk.side).toBeGreaterThanOrEqual(a.desk.books - 2); });
  it('Twin Fire takes the ash, saves a story and keeps the books', () => {
    const s = withPower('twin_fire'); delete s.shelves.owned.miser; s.shelves.slots = [{ a: 'faithful_moth' }]; touch(s); advance(s, 900); s.desk.books = 25; s.desk.found = ['miser']; expect(canHalf(s)).toBe(true); const books = s.desk.books, q = s.desk.helpers.quill, ash = fireAsh(s).floor();
    expect(halfBurn(s, null)).toBe(null); expect(halfBurn(s, 'miser')!.ash.eq(ash)).toBe(true); expect(s.shelves.owned.miser.edition).toBe(1); expect(s.desk.books).toBe(books); expect(s.desk.helpers.quill).toBe(Math.ceil(q / 2)); expect(s.desk.ash.eq(0)).toBe(true); expect(canHalf(s)).toBe(false); expect(halfBurn(s, null)).toBe(null); expect(s.phase).toBe('writing');
    const t = withPower('twin_fire', 'slow_burn'); t.desk.books = 9; halfBurn(t, keepable(t).find(k => k.ok)?.id ?? null); expect(t.desk.helpers.quill).toBe(300);
  });
  it('The Understudy Library sends ash on time, and stories can’t be in two places', () => {
    const s = withPower('understudy_library'); s.shelves.bestBurn = N(1e6); s.phase = 'shelving'; expect(sit(s, 'next0', 'miser')).toBe(false); const low = nextDoorShare(s); expect(sit(s, 'next0', 'census')).toBe(true); expect(sit(s, 'next1', 'census')).toBe(false); expect(nextDoorShare(s)).toBeGreaterThan(low); s.phase = 'writing';
    let n = 0; advance(s, 1); advance(s, 700, e => { if (e.type === 'nextdoor') n++; }); expect(n).toBe(0); advance(s, 30, e => { if (e.type === 'nextdoor') n++; }); expect(n).toBe(1);
  });
  it('The Fireproof Shelf keeps books and a quarter of the ash, and can’t be burned for nothing', () => {
    const s = withPower('fireproof'); advance(s, 900); const k = keepable(s).find(x => x.ok)?.id ?? null, r = burn(s, k)!; expect(s.desk.books).toBe(6); expect(s.desk.ash.eq(r.ash.times(0.25).floor())).toBe(true); next(s); const head = rulesOf(s).headstart; expect(s.desk.books).toBe(6 + head); s.desk.clock = 60; expect(canBurn(s)).toBe(head > 0); expect(keepable(s).some(k => k.ok)).toBe(false); s.desk.helpers.quill = 300; s.desk.helpers.typesetter = 200; s.desk.helpers.scribe = 100; s.desk.helpers.binder = 50; advance(s, 200); expect(s.desk.books).toBeGreaterThan(6); expect(canBurn(s)).toBe(true);
  });
  it('The Slow Burn pays as you go and again at the fire', () => { const s = withPower('slow_burn'); s.shelves.ash = N(0); advance(s, 600); expect(s.shelves.ash.gt(0)).toBe(true); expect(s.desk.ash.gt(s.shelves.ash)).toBe(true); });
  it('The Phoenix Book gets stronger with each real fire', () => { const s = withPower('phoenix'); s.phase = 'shelving'; expect(sit(s, 'phoenix', 'miser')).toBe(true); s.phase = 'writing'; expect(sit(s, 'phoenix', 'census')).toBe(false); expect(phoenixStrength(s, 'miser')).toBe(1); advance(s, 900); burn(s, keepable(s).find(x => x.ok)?.id ?? null); const one = phoenixStrength(s, 'miser'); expect(one).toBeGreaterThan(1); next(s); s.desk.books = 2; s.desk.clock = 99; burn(s, null, quiet, true); expect(phoenixStrength(s, 'miser')).toBe(one); });
  it('Books That Write Books help with each one', () => { const s = withPower('self_writing'); const a = rates(s).letters; s.desk.books = 10; expect(rates(s).letters.div(a).toNumber()).toBeCloseTo(1.5, 1); s.desk.ash = N(1000); s.desk.clock = 540; expect(fireAsh(s).gt(1000)).toBe(true); });
  it('The Cat picks its own place, and can be tempted once', () => {
    const s = withPower('cat'); next(s); s.shelves.slots = [{ a: 'faithful_moth' }, { a: 'miser' }]; touch(s); const i = s.rail.cat.slot; expect(s.shelves.slots[i]).toBeTruthy(); expect(catOn(s, s.shelves.slots[i]!)).toBe(true); s.desk.books = 0; expect(canTempt(s)).toBe(false); s.desk.books = 1; expect(tempt(s)).toBe(true); expect(s.rail.cat.slot).not.toBe(i); expect(tempt(s)).toBe(false);
    s.shelves.slots = [null, null]; touch(s); rulesOf(s); expect(canTempt(s)).toBe(false);
  });
  it('Runaways climb out, stop at four, survive fires, and can leave', () => { const s = withPower('runaways'); for (const h in s.desk.helpers) s.desk.helpers[h as 'quill'] *= 8; const out: string[] = []; for (let i = 0; i < 60; i++) advance(s, 120, e => { if (e.type === 'runaway') out.push(e.id); }); expect(s.rail.runaways.length).toBe(4); expect(new Set(out).size).toBe(out.length); burn(s, keepable(s).find(x => x.ok)?.id ?? null); expect(s.rail.runaways.length).toBe(4); expect(dismiss(s, out[0])).toBe(true); expect(s.rail.runaways.length).toBe(3); });
  it('The Blank Book copies a story from the shelf and nothing else', () => { const s = withPower('blank'), was = JSON.stringify(rulesOf(s)); s.phase = 'shelving'; expect(sit(s, 'blank', 'census')).toBe(false); expect(sit(s, 'blank', 'miser')).toBe(true); expect(JSON.stringify(rulesOf(s))).not.toBe(was); s.shelves.slots = [{ a: 'faithful_moth' }, null]; touch(s); rulesOf(s); });
  it('every power and every combination runs for a night without trouble', () => {
    for (const set of [...POWERS.map(p => [p.id as string]), ...DUOS.map(d => [...d.of] as string[]), POWERS.map(p => p.id as string)]) for (const trip of [1, 2, 3]) {
      const s = withPower(...set); s.rail.trips = trip; s.rail.phoenix = 'miser'; s.rail.blank = 'faithful_moth'; s.rail.next = ['census', 'silence']; touch(s); advance(s, 300); awayWork(s, 8 * 3600); burn(s, keepable(s).find(x => x.ok)?.id ?? null); if (s.phase === 'shelving') next(s); advance(s, 60);
      expect([s.shelves.ash, s.shelves.totalAsh, s.desk.letters].every(n => Number.isFinite(n.e)), set.join()).toBe(true); expect(Number.isFinite(s.town.light)).toBe(true); expect(deserialize(serialize(s)).rail).toEqual(s.rail);
    }
  });
});
describe('saves', () => {
  it('a save from before the train gets an empty ticket book, and odd data does no harm', () => {
    const raw = JSON.parse(serialize(ready())), g = raw.state ?? raw; delete g.rail; for (const k of ['second', 'side', 'kept', 'halved']) delete g.desk[k]; const s = deserialize(JSON.stringify(raw)); expect(s.rail.trips).toBe(0); advance(s, 100); expect(s.desk.side).toBe(0);
    s.rail.powers = ['time_travel', 'cat', 'runaways', 'blank']; s.rail.runaways = ['nobody']; s.rail.blank = 'nobody'; s.rail.cards = [{ place: 'moon', plots: ['x'], levels: {}, stories: ['nobody'], title: [], post: 0 }]; s.rail.postAt = 0; touch(s); advance(s, 100); expect(offer(s).length).toBe(3); expect(ENDING.nobody).toBeUndefined();
  });
});
