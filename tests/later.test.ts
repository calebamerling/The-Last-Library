import { describe, expect, it } from 'vitest';
import { CLAUSES } from '../src/content/author';
import { CURSES } from '../src/content/curses';
import { ENDINGS } from '../src/content/endings';
import { JOBS, PEOPLE } from '../src/content/people';
import { LAST_PAGE } from '../src/content/lastpage';
import { PAIRS } from '../src/content/pairs';
import { SETS } from '../src/content/sets';
import { LONGEST, advance, awayWork, goAway, hire, press, thickness, worth } from '../src/core/engine';
import { N } from '../src/core/num';
import { assign, lessons, setFire, skill } from '../src/core/people';
import { buyDeep, buyLater, decreeProblem, endStory, forget, forgetReady, forgetSigns, lastReady, toggleClause, toggleCurse, unwrite, unwriteReady } from '../src/core/resets';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, buyNode, canBurn, pairBlock, shelvePair } from '../src/core/shelves';
import { newGame } from '../src/core/state';
import { HELPER_IDS, type GameState } from '../src/core/types';

/** A game that has reached the first Forget. */
function ready(): GameState {
  const s = newGame();
  for (const e of ENDINGS.slice(0, 12)) s.shelves.owned[e.id] = { edition: 1, at: 0 } as never;
  for (const h of HELPER_IDS) s.stats.reveal[h] = true;
  Object.assign(s.stats.reveal, { shelves: true, candle: true, words: true, burn: true });
  for (let i = 0; i < 9; i++) s.shelves.pairs[`p${i}`] = i;
  s.shelves.burns = 20; s.shelves.eraAsh = N(1e6); s.shelves.ash = N(5e5); touch(s);
  return s;
}
const begin = (s: GameState) => expect(beginLibrary(s)).toBe(true);

describe('forget', () => {
  it('needs three signs and somebody chosen', () => {
    expect(forgetReady(newGame())).toBe(false);
    const s = ready(); expect(forgetReady(s)).toBe(true);
    expect(forget(s, null)).toBeNull(); expect(forget(s, 'nell-who-is-not-offered')).toBeNull();
  });
  it('counts a sign as done at any size', () => { for (let f = 0; f < 12; f++) { const s = ready(); s.characters.forgets = s.characters.eraForgets = f; s.shelves.eraAsh = N(1e300); const g = forgetSigns(s)[2]; expect(g.have).toBe(g.need); } });
  it('takes ash and keeps discoveries', () => {
    const s = ready(); s.shelves.tree.k1 = true;
    const gain = forget(s, 'wick')!;
    expect(gain).toBeGreaterThan(0); expect(s.characters.memories.toNumber()).toBe(gain);
    expect(s.shelves.ash.toNumber()).toBe(0); expect(s.shelves.tree.k1).toBeUndefined();
    expect(Object.keys(s.shelves.owned)).toHaveLength(12); expect(Object.keys(s.shelves.pairs)).toHaveLength(9);
    expect(s.characters.met.wick.level).toBe(1); expect(s.phase).toBe('shelving'); begin(s);
  });
  it('sells embers without end', () => { const s = ready(); forget(s, 'wick'); s.shelves.ash = N(1e6); expect(buyDeep(s)).toBe(true); expect(buyDeep(s)).toBe(true); expect(s.shelves.deep).toBe(2); });
});
describe('people', () => {
  const staff = (jobs: Record<string, string>) => { const s = ready(); forget(s, 'wick'); for (const n of ['m1', 'm2', 'm3']) s.characters.tree[n] = true; for (const [j, id] of Object.entries(jobs)) { s.characters.met[id] ??= { level: 1, work: 0, scene: 0, tenure: 0 }; expect(assign(s, id, j as never)).toBe(true); } return s; };
  it('can only sit at open desks, one each', () => {
    const s = staff({ writing: 'wick' }); assign(s, 'wick', 'hiring'); expect(s.characters.jobs).toEqual({ hiring: 'wick' });
    s.characters.tree = {}; expect(assign(s, 'wick', 'fire')).toBe(false);
  });
  it('neighbours matter', () => { const near = staff({ hiring: 'osric', lights: 'juno' }), far = staff({ writing: 'osric', lights: 'juno' }); far.characters.jobs = { shelves: 'osric', lights: 'juno' }; expect(skill(near, 'lights') / skill(far, 'lights')).toBeCloseTo(1.6); });
  it('a writer writes and a hirer hires', () => { const s = staff({ writing: 'pell', hiring: 'pip' }); begin(s); advance(s, 120); expect(s.desk.helpers.quill).toBeGreaterThan(0); });
  it('fire and shelves run libraries on their own, and new endings wait in the pile', () => {
    const s = staff({ writing: 'pell', hiring: 'pip', fire: 'wick', shelves: 'vane' }); s.characters.fireAt = 3; begin(s);
    const before = s.shelves.burns; awayWork(s, 8 * 3600); expect(s.shelves.burns).toBeGreaterThan(before + 10); expect(s.shelves.ash.toNumber()).toBeGreaterThan(0); expect(s.phase).toBe('writing');
  });
  it('batching a night away gives about what playing it through would', () => {
    const a = staff({ writing: 'pell', hiring: 'pip', fire: 'wick', shelves: 'vane' }); a.characters.fireAt = 4; begin(a); advance(a, 1800);
    const b = deserialize(serialize(a)), a0 = a.shelves.totalAsh; awayWork(a, 6 * 3600); advance(b, 6 * 3600);
    const ratio = a.shelves.totalAsh.minus(a0).div(b.shelves.totalAsh.minus(a0)).toNumber(); expect(ratio).toBeGreaterThan(0.7); expect(ratio).toBeLessThan(1.3);
  });
  it('tell their stories while they work', () => { const s = staff({ writing: 'pell' }); begin(s); const seen: string[] = []; advance(s, 3 * 3600, e => { if (e.type === 'scene') seen.push(e.id); }); expect(seen).toContain('pell'); });
});
/** Plays with no cleverness: press, hire what you can. */
function plod(s: GameState, seconds: number) { for (let t = 0; t < seconds; t += 2) { for (let i = 0; i < 6; i++) press(s); advance(s, 2); for (const h of [...HELPER_IDS].reverse()) while (hire(s, h, 1)); } }
function wing() { const s = ready(); forget(s, 'wick'); s.wing.unwrites = 2; s.wing.tree.w2 = true; s.wing.tree.w3 = true; touch(s); return s; }
describe('no dead ends', () => {
  for (const c of CURSES) it(`${c.id} can be played from nothing`, () => { const s = wing(); expect(toggleCurse(s, c.id)).toBe(true); begin(s); plod(s, 400); expect(HELPER_IDS.some(h => s.desk.helpers[h] > 0)).toBe(true); expect(canBurn(s)).toBe(true); });
  for (const c of CLAUSES.filter(c => c.points > 0)) it(`decree ${c.id} can be played from nothing`, () => { const s = wing(); s.author.ended = true; s.author.decree = [c.id]; touch(s); begin(s); plod(s, 400); expect(s.desk.totalWords.toNumber()).toBeGreaterThan(0); expect(canBurn(s)).toBe(true); });
  it('even the cruellest mix can be given up', () => { const s = wing(); s.author.ended = true; s.author.decree = ['button_mute', 'helpers_dear', 'quills_idle']; touch(s); begin(s); plod(s, 400); expect(canBurn(s)).toBe(true); expect(burn(s, null, () => {}, true)).not.toBeNull(); });
});
describe('endings stay possible late in the game', () => {
  it('free helpers from the ash tree don’t spoil endings about hiring', () => {
    const s = ready(); forget(s, 'wick'); for (const id of ['letter_never_sent', 'staff_of_one']) delete s.shelves.owned[id]; s.shelves.pile = []; s.shelves.tree.k4 = true; touch(s); begin(s); expect(s.desk.helpers.quill).toBe(10);
    s.desk.books = 7; s.desk.words = N(1e6); hire(s, 'scribe', 5); s.desk.book.need = N(1); s.desk.book.index = 0; advance(s, 60);
    expect(s.desk.found).toContain('letter_never_sent'); expect(s.desk.found).toContain('staff_of_one');
  });
});
describe('a book carried out of the fire', () => {
  it('opens the next library at once, even if it barely grew', () => {
    const s = ready(); s.desk.book = { ...s.desk.book, index: 14, need: N(1), fires: 0 }; s.phase = 'shelving'; begin(s); expect(s.desk.book.need.toNumber()).toBe(1);
  });
});
describe('unwrite, last page, author', () => {
  it('unwrite keeps people and their stories', () => {
    const s = ready(); forget(s, 'wick'); Object.assign(s.characters, { eraForgets: 9, eraMemories: N(500), memories: N(500) }); Object.assign(s.characters.met.wick, { scene: 3, level: 5 }); for (const e of ENDINGS) s.shelves.owned[e.id] = { edition: 2 } as never; touch(s);
    expect(unwriteReady(s)).toBe(true); expect(unwrite(s)!).toBeGreaterThan(0); expect(s.characters.met.wick).toMatchObject({ scene: 3, level: 1 }); expect(s.characters.memories.toNumber()).toBe(0); expect(s.stats.reveal.wing).toBe(true);
  });
  it('beating a curse pays for good', () => { const s = wing(); toggleCurse(s, 'hymnal'); begin(s); const x = rulesOf(s).all; s.desk.books = 18; s.desk.book.done = s.desk.book.need; s.desk.helpers.binder = 50; advance(s, 5); expect(s.wing.beaten.hymnal).toBe(true); expect(rulesOf(s).all).toBeCloseTo(x * 1.33); });
  it('the story ends once, then decrees take over', () => {
    const s = wing(); s.wing.unwrites = 4; for (const c of CURSES) s.wing.beaten[c.id] = true; for (const e of ENDINGS) s.shelves.owned[e.id] = { edition: 5 } as never; touch(s);
    expect(lastReady(s)).toBe(false); s.rail.trips = 3; touch(s); // the story can't end until you've left three towns
    expect(lastReady(s)).toBe(true); expect(endStory(s)).toBe(true); expect(endStory(s)).toBe(false); expect(forgetReady(s)).toBe(false);
    expect(toggleClause(s, 'helpers_quick')).toBe(true); expect(decreeProblem(s, s.author.decree)).toMatch(/Too kind/); expect(beginLibrary(s)).toBe(false);
    expect(toggleClause(s, 'candles_out')).toBe(true); expect(decreeProblem(s, s.author.decree)).toBeNull(); begin(s);
    s.desk.books = 30; s.desk.clock = 100; burn(s, null, () => {}, true); expect(s.author.library).toBe(2); expect(s.author.authority.toNumber()).toBeGreaterThan(5);
  });
  it('buying a wing node needs whispers', () => { const s = wing(); expect(buyLater(s, 'w1')).toBe(false); s.wing.whispers = N(9); expect(buyLater(s, 'w1')).toBe(true); });
});
describe('saves', () => {
  it('a Stage 1 save opens with the later rooms empty', () => { const raw = JSON.parse(serialize(ready())); const g = raw.state ?? raw; g.characters = {}; g.wing = {}; g.author = {}; delete g.shelves.deep; delete g.shelves.eraAsh; const s = deserialize(JSON.stringify(raw)); expect(s.characters.memories.toNumber()).toBe(0); expect(s.shelves.deep).toBe(0); expect(Object.keys(s.shelves.owned)).toHaveLength(12); s.desk.books = 6; s.desk.clock = 50; expect(goAway(s, 3600)).toBeTruthy(); });
  it('later progress survives a round trip', () => { const s = wing(); toggleCurse(s, 'debts'); const t = deserialize(serialize(s)); expect(t.wing.open).toEqual(['debts']); expect(t.characters.memories.eq(s.characters.memories)).toBe(true); expect(serialize(t)).toBe(serialize(s)); });
});
describe('content', () => {
  it('has what was promised, and it all connects', () => {
    expect(PEOPLE).toHaveLength(10); expect(CURSES).toHaveLength(10); expect(SETS).toHaveLength(8); expect(CLAUSES).toHaveLength(30); expect(JOBS).toHaveLength(5);
    const ids = ENDINGS.map(e => e.id); expect(PEOPLE.every(p => ids.includes(p.from))).toBe(true); expect(SETS.every(x => x.of.every(i => ids.includes(i)))).toBe(true); expect(LAST_PAGE.length).toBeGreaterThan(300);
  });
});

describe('the Overseer', () => {
  const staff = (jobs: Record<string, string>) => { const s = ready(); forget(s, 'wick'); for (const n of ['m1', 'm2', 'm3']) s.characters.tree[n] = true; for (const [j, id] of Object.entries(jobs)) { s.characters.met[id] ??= { level: 1, work: 0, scene: 0, tenure: 0 }; expect(assign(s, id, j as never)).toBe(true); } return s; };
  const office = (jobs: Record<string, string>) => { const s = staff(jobs); s.shelves.burns = 9; for (const h of ['quill', 'typesetter'] as const) { s.staff[h].met = s.staff[h].on = true; s.staff[h].hires = 5000; } begin(s); s.desk.words = N(1e6); return s; };
  it('keeps managers hiring while you’re away, covers empty rows, and leaves a stopped manager alone', () => {
    const s = office({ hiring: 'pip' }); s.staff.typesetter.on = false; const was = { ...s.desk.hired }; advance(s, 600);
    expect(s.desk.hired.quill).toBeGreaterThan(was.quill); expect(s.desk.hired.typesetter).toBe(was.typesetter); expect(s.desk.hired.scribe).toBeGreaterThan(was.scribe);
    const none = office({}), before = none.desk.hired.quill; advance(none, 600); expect(none.desk.hired.quill).toBe(before);
  });
  it('teaches managers faster, up to three times, but nobody gets noticed sooner', () => {
    const a = office({ hiring: 'pip' }), b = office({}), from = a.staff.quill.hires, empty = a.staff.binder.hires; hire(a, 'quill', 10); hire(b, 'quill', 10); expect(b.staff.quill.hires - from).toBe(10);
    expect((a.staff.quill.hires - from) / 10).toBeCloseTo(lessons(a), 6); expect(lessons(a)).toBeGreaterThan(1); a.characters.met.pip.level = 200; expect(lessons(a)).toBe(3);
    a.desk.words = N(1e12); a.stats.reveal.binder = true; if (hire(a, 'binder', 1)) expect(a.staff.binder.hires).toBe(empty + 1);
  });
});

describe('the + on a special pair', () => {
  const p = PAIRS[0], [a, b] = p.of, other = PAIRS.flatMap(x => x.of).filter(x => x !== a && x !== b)[0];
  const at = (slots: unknown[]) => { const s = newGame(); s.phase = 'shelving'; s.shelves.burns = 9; s.stats.reveal.binding = true; for (const i of [a, b, other]) s.shelves.owned[i] = { edition: 1, at: 1 }; s.shelves.pairs[p.id] = 0; s.shelves.slots = slots as never; return s; };
  it('fills an empty place', () => { const s = at([{ a: other }, null]); expect(shelvePair(s, p.id)).toBe(true); expect(s.shelves.slots).toEqual([{ a: other }, { a, b }]); expect(pairBlock(s, p.id)).toBe('up'); expect(shelvePair(s, p.id)).toBe(false); });
  it('joins whichever is up there alone, even on a full shelf', () => { const s = at([{ a: other }, { a: b }]); expect(shelvePair(s, p.id)).toBe(true); expect(s.shelves.slots).toEqual([{ a: other }, { a, b }]); const t = at([{ a: b }, { a }]); shelvePair(t, p.id); expect(t.shelves.slots).toEqual([null, { a, b }]); });
  it('says why when it can’t', () => { expect(pairBlock(at([{ a: other }]), p.id)).toBe('full'); expect(pairBlock(at([{ a: other, b: a }, null]), p.id)).toBe('bound'); const s = at([null]); s.phase = 'writing'; expect(pairBlock(s, p.id)).toBe('writing'); expect(shelvePair(s, p.id)).toBe(false); const u = at([null]); delete u.shelves.pairs[p.id]; expect(pairBlock(u, p.id)).toBe('missing'); });
});
it('a book can’t get so long that it’s worth nothing', () => {
  const s = newGame(); s.desk.book.thick = 1e300; s.desk.candle = 'pages'; s.desk.helpers.quill = 9000; s.stats.reveal.quill = true; advance(s, 30); expect(s.desk.book.thick).toBeLessThanOrEqual(LONGEST); expect(worth(s).toNumber()).toBeGreaterThan(1);
  s.desk.book.thick = 1; s.shelves.owned.would_not_close = { edition: 1, at: 0 }; s.shelves.slots = [{ a: 'would_not_close' }]; touch(s); s.desk.book.done = s.desk.book.need.times('1e900'); expect(thickness(s)).toBe(LONGEST); expect(worth(s).toNumber()).toBeGreaterThan(1);
});
it('a shelf place bought mid-library doesn’t appear early after a reload', () => { const s = newGame(); s.shelves.slots = [null]; s.shelves.ash = N(1e9); expect(buyNode(s, 's1')).toBe(true); expect(deserialize(serialize(s)).shelves.slots.length).toBe(1); s.phase = 'shelving'; expect(deserialize(serialize(s)).shelves.slots.length).toBe(2); });

it('the Fire desk burns by books, minutes or ash, and holds when told', () => {
  const mk = () => { const s = newGame(); s.characters.forgets = 1; s.characters.tree = { m1: true, m2: true, m3: true }; s.characters.met = { ada: { level: 1, work: 0, scene: 0, tenure: 0 }, pip: { level: 1, work: 0, scene: 0, tenure: 0 } }; s.characters.jobs = { fire: 'ada', shelves: 'pip' }; s.shelves.burns = 5; s.phase = 'writing'; s.desk.books = 3; s.desk.ash = N(50); s.desk.clock = 200; s.shelves.bestBurn = N(100); touch(s); return s; }, go = (f: (s: GameState) => void) => { const s = mk(); f(s); advance(s, 0.1); return s.shelves.burns - 5; };
  expect(go(s => { s.characters.fireAt = 3; })).toBe(1); expect(go(s => { s.characters.fireAt = 4; })).toBe(0); expect(go(s => { s.characters.fireAt = 3; s.characters.fireHold = true; })).toBe(0);
  expect(go(s => { s.characters.fireBy = 'minutes'; s.characters.fireMin = 3; })).toBe(1); expect(go(s => { s.characters.fireBy = 'minutes'; s.characters.fireMin = 4; })).toBe(0);
  expect(go(s => { s.characters.fireBy = 'ash'; s.characters.fireAsh = 50; })).toBe(1); expect(go(s => { s.characters.fireBy = 'ash'; s.characters.fireAsh = 75; })).toBe(0);
  const s = mk(); s.characters.fireBy = 'minutes'; setFire(s, -999); expect(s.characters.fireMin).toBe(2); setFire(s, 5); expect(s.characters.fireMin).toBe(7); expect(deserialize(serialize(s)).characters.fireBy).toBe('minutes');
});
