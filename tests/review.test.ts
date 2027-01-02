import { describe, expect, it } from 'vitest';
import { CURSES } from '../src/content/curses';
import { ENDINGS } from '../src/content/endings';
import { POWERS } from '../src/content/rail';
import { BUILDINGS } from '../src/content/town';
import { advance, closeBook, goAway, hire, moveCandle, press, toggleLamp } from '../src/core/engine';
import { goals } from '../src/core/goals';
import { N, type Num } from '../src/core/num';
import { dismiss, seatChoices, sit, tempt, type Seat } from '../src/core/powers';
import { PETS } from '../src/content/pets';
import { bringOut, feed, feedBook, fuse, menuFor, part } from '../src/core/pets';
import { depart, offer } from '../src/core/rail';
import { buyDeep, buyLater, forget, toggleCurse, unwrite } from '../src/core/resets';
import { offers } from '../src/core/people';
import { touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, buyNode, halfBurn, keepable, placeEnding, takeEnding } from '../src/core/shelves';
import { newGame } from '../src/core/state';
import { build, moveBuilding, raise } from '../src/core/town';
import { HELPER_IDS, STAGES, type GameState } from '../src/core/types';

describe('books that came through a fire are only books', () => {
  const s0 = () => { const s = newGame(); s.stats.reveal.candle = true; s.shelves.burns = 9; s.characters.forgets = 3; s.wing.unwrites = 2; s.rail.powers = ['fireproof', 'twin_fire']; s.desk.books = s.desk.side = s.desk.kept = 10; touch(s); return s; };
  const finish = (s: GameState, n = 1) => { for (let i = 0; i < n; i++) { s.desk.book.done = s.desk.book.need.times(1.001); advance(s, 0.01); } };
  it('they don’t beat cursed books', () => { const s = s0(), c = CURSES.find(x => x.goal === 16)!; s.wing.open = [c.id]; touch(s); finish(s, 7); expect(s.desk.books).toBe(17); expect(s.wing.beaten[c.id]).toBeFalsy(); finish(s, 9); expect(s.wing.beaten[c.id]).toBe(true); });
  it('they don’t earn endings', () => { const s = s0(); s.desk.presses = 0; s.shelves.slots = [null]; finish(s, 5); expect(s.desk.books).toBe(15); for (const id of ['silence', 'understudy', 'letter_never_sent', 'mirror']) expect(s.desk.found, id).not.toContain(id); });
  it('they don’t write the library for you', () => { const s = s0(); s.author.ended = true; s.author.library = 1; s.author.decree = ['helpers_quick', 'candles_out']; touch(s); const was = s.author.library; s.desk.clock = 400; finish(s, 8); burn(s, keepable(s).find(k => k.ok)?.id ?? null, () => {}, true); expect(s.author.library).toBe(was); });
});
describe('anything, in any order', () => {
  const play = (seed: number) => {
    let x = seed; const r = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32; }, pick = <T,>(l: readonly T[]): T => l[Math.floor(r() * l.length)];
    let s = newGame(), what = ''; s.stats.reveal.town = true; for (const k of ['shelves', 'candle', 'burn', 'quill', 'typesetter', 'scribe', 'binder', 'characters', 'wing']) s.stats.reveal[k] = true;
    s.shelves.burns = 20; s.characters.forgets = 2; s.wing.unwrites = 1; s.stats.reveal.pets = true; for (const e of ENDINGS) if (r() < 0.7) s.shelves.owned[e.id] = { edition: 1 + Math.floor(r() * 5), at: 1 }; s.rail.powers = POWERS.map(p => p.id as string).filter(() => r() < 0.6); s.rail.trips = Math.floor(r() * 5); touch(s);
    const own = () => pick(Object.keys(s.shelves.owned)), keep = () => keepable(s).filter(k => k.ok).map(k => k.id)[0] ?? null;
    const acts: Record<string, () => unknown> = {
      wait: () => advance(s, r() * 600), away: () => goAway(s, r() * 30000), press: () => { for (let i = 0; i < 20; i++) press(s); }, hire: () => hire(s, pick(HELPER_IDS), pick([1, 10])), candle: () => moveCandle(s, pick([...STAGES, null]), pick(['candle', 'wander'] as const)), lamp: () => toggleLamp(s), close: () => closeBook(s),
      burn: () => burn(s, keep()), half: () => halfBurn(s, keep()), begin: () => beginLibrary(s), place: () => placeEnding(s, own(), Math.floor(r() * 4)), take: () => takeEnding(s, own()), node: () => { s.shelves.ash = s.shelves.ash.plus(1e6); buyNode(s, pick(['k1', 's1', 'e1', 'e2', 's2', 'k2'])); }, deep: () => buyDeep(s),
      sit: () => { const seat = pick(['phoenix', 'blank', 'next0', 'next1'] as Seat[]), l = seatChoices(s, seat); if (l.length) sit(s, seat, pick(l)); }, tempt: () => tempt(s), dismiss: () => dismiss(s, pick([...s.rail.runaways, ''])), build: () => { s.town.light += 500; build(s, pick(BUILDINGS).id, Math.floor(r() * 8)); }, raise: () => raise(s, pick(BUILDINGS).id), move: () => moveBuilding(s, Math.floor(r() * 9) - 1, Math.floor(r() * 9) - 1),
      bring: () => bringOut(s, pick(PETS).id), feed: () => { const p = pick(PETS).id, l = menuFor(s, p); if (l.length) feed(s, p, pick(l)); }, lunch: () => feedBook(s, () => {}), fuse: () => fuse(s, pick(PETS).id, pick(PETS).id), part: () => r() < 0.3 && part(s, pick(PETS).id), warm: () => { for (const e of s.pets.eggs) e.warm += 90000; for (const m of Object.values(s.pets.met)) m.xp += 60; },
      curse: () => toggleCurse(s, pick(CURSES).id), forget: () => { s.characters.last = { ash: N(0), books: 0, deep: 0 }; s.shelves.eraAsh = N('1e40'); s.shelves.eraBooks = 90; s.shelves.deep += 20; forget(s, offers(s)[0] ?? null); }, later: () => { s.characters.memories = s.characters.memories.plus(99); buyLater(s, pick(['m1', 'r1', 'c1', 'w1'])); }, unwrite: () => { if (r() < 0.3) { s.characters.eraForgets = 30; s.characters.eraMemories = N(1e9); s.shelves.eraBooks = 90; unwrite(s); } },
      train: () => { if (r() < 0.2) { s.rail.eraUnwrites = 1; s.readers.helped += 20; for (const o of Object.values(s.shelves.owned)) o.edition = 5; for (const b of BUILDINGS) if (s.town.plots.includes(b.id)) s.town.levels[b.id] = 10; for (const c of CURSES) s.wing.beaten[c.id] = true; depart(s, offer(s)[0] ?? null); } }, save: () => { s = deserialize(serialize(s)); }, goals: () => goals(s),
    };
    const fine = (n: Num) => Number.isFinite(n.mantissa) && Number.isFinite(n.exponent) && n.mantissa >= 0;
    for (let i = 0; i < 260; i++) {
      what = pick(Object.keys(acts)); const ed = Object.values(s.shelves.owned).reduce((n, o) => n + o.edition, 0), trail = `seed ${seed} step ${i} ${what}`; acts[what](); const d = s.desk;
      if (![s.shelves.ash, s.shelves.totalAsh, d.ash, d.letters, d.words, d.pages, d.book.done, s.characters.memories].every(fine)) throw new Error(`${trail}: bad number`);
      if (![d.clock, s.town.light, s.stats.totalTime, d.books, s.rail.nextAt].every(n => Number.isFinite(n) && n >= 0)) throw new Error(`${trail}: bad clock`);
      if (d.kept > d.books || d.side > d.books) throw new Error(`${trail}: more kept than there are`); if (d.second && !fine(d.second.done)) throw new Error(`${trail}: second desk`);
      if (s.pets.eggs.length > 4 || s.pets.eggs.some(e => s.pets.met[e.id]) || !fine(s.pets.hoard) || new Set(s.pets.bonds.flat()).size !== s.pets.bonds.length * 2 || (s.pets.out && !s.pets.met[s.pets.out])) throw new Error(`${trail}: creatures`);
      if (new Set(s.town.plots.filter(Boolean)).size !== s.town.plots.filter(Boolean).length || s.town.plots.length !== 8) throw new Error(`${trail}: street`); if (s.rail.runaways.length > 5 || new Set(s.rail.runaways).size !== s.rail.runaways.length) throw new Error(`${trail}: runaways`);
      if (new Set(s.rail.powers).size !== s.rail.powers.length) throw new Error(`${trail}: same power twice`); if (Object.values(s.shelves.owned).reduce((n, o) => n + o.edition, 0) < ed) throw new Error(`${trail}: lost editions`); if (Object.values(s.shelves.owned).some(o => o.edition > 5)) throw new Error(`${trail}: too many editions`);
    }
  };
  for (let g = 0; g < 4; g++) it(`120 random games, part ${g + 1}`, () => { for (let i = 0; i < 30; i++) play(g * 1000 + i * 7 + 1); });
});
it('every power in every place pays the same, watched or away', () => {
  const bad: string[] = [];
  for (const trip of [0, 1, 2, 3]) for (const p of ['none', ...POWERS.map(x => x.id)]) {
    const mk = () => { const s = newGame(); s.stats.reveal.town = true; s.shelves.burns = 30; for (const e of ENDINGS) s.shelves.owned[e.id] = { edition: 3, at: 1 }; s.rail.trips = trip; s.rail.powers = [p]; s.rail.phoenix = s.rail.blank = 'miser'; s.rail.postAt = 1e9; s.shelves.bestBurn = N(1e4); s.shelves.slots = [{ a: 'miser' }]; Object.assign(s.desk.helpers, { quill: 400, typesetter: 200, scribe: 100, binder: 50 }); touch(s); return s; };
    const a = mk(), b = mk(), sum = (s: GameState) => s.desk.ash.plus(s.shelves.totalAsh).toNumber(); for (let i = 0; i < 3700; i++) advance(a, 1); advance(b, 3700); // not a multiple of 12 minutes, so nobody burns on the last second
    if (Math.abs(sum(b) / sum(a) - 1) > 0.05 || Math.abs(a.desk.books - b.desk.books) > 1) bad.push(`${trip} ${p}`);
  }
  expect(bad).toEqual([]);
});
