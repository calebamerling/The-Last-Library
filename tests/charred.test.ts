import { describe, expect, it } from 'vitest';
import { ENDINGS } from '../src/content/endings';
import { READERS } from '../src/content/readers';
import { STORIES } from '../src/content/stories';
import { TITLE_COUNT, TRUE_TITLES, WORD, WORDS, depth, titleTale, titleText, titleVoices } from '../src/content/words';
import { MAX_COPIES, drawWords, swapTitle, toggleWord } from '../src/core/charred';

import { advance, moveCandle, press, rates, worth } from '../src/core/engine';
import { N } from '../src/core/num';
import { LOAN, READER_GAP, canLend, lend, readerFor, sendAway } from '../src/core/readers';
import { strengthIn, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, keepable } from '../src/core/shelves';
import type { GameEvent, GameState } from '../src/core/types';
import { game, staff } from './helpers';

const titled = (a: string, b: string, helpers = staff) => { const s = game(['miser'], helpers); s.charred.words = { [a]: 1, [b]: 1 }; s.charred.title = [a, b]; touch(s); return s; };
const fire = (s: GameState, books = 20) => { s.phase = 'writing'; s.desk.books = books; s.desk.clock = 1000; s.desk.ash = N(100); return burn(s, keepable(s).find(k => k.ok)?.id ?? null)!; };
describe('charred words', () => {
  it('every title has a name, two rules and a tale, with nothing missing', () => {
    let n = 0;
    for (const a of WORDS) for (const b of WORDS) if (a !== b) { n++; const all = [titleText(a.id, b.id), titleTale(a.id, b.id), ...titleVoices(a.id, b.id, { [a.id]: 11, [b.id]: 1 }).map(v => v.rule)].join(' '); expect(all).not.toMatch(/undefined|NaN|null|\d\.\d{3}/); expect(titleVoices(a.id, b.id, {}).length).toBe(2); }
    expect(n).toBe(TITLE_COUNT); expect(titleText('patient', 'fire')).toBe('The Patient Fire'); expect(titleText('fire', 'patient')).toBe('The Fire, Patient');
  });
  it('order matters for every pair', () => { for (const a of WORDS) for (const b of WORDS) if (a.id < b.id) expect(JSON.stringify(titleVoices(a.id, b.id, {}).flatMap(v => v.pieces))).not.toBe(JSON.stringify(titleVoices(b.id, a.id, {}).reverse().flatMap(v => v.pieces))); });
  it('true titles use real words and speak louder', () => { for (const k of Object.keys(TRUE_TITLES)) { const [a, b] = k.split(' '); expect(WORD[a] && WORD[b]).toBeTruthy(); expect(titleVoices(a, b, {})[1].rule).toBe(WORD[b].first.rule(1)); } });
  it('words first turn up at the third fire, one of each kind among them', () => {
    const s = game(['miser'], staff); s.shelves.burns = 1;
    expect(fire(s).words).toEqual([]); const w = fire(s).words; expect(w.length).toBe(3); expect(new Set(w).size).toBe(3);
    expect(w.some(x => WORD[x].noun) && w.some(x => !WORD[x].noun)).toBe(true); expect(fire(s, 2).words).toEqual([]); expect(fire(s, 12).words.length).toBe(2);
  });
  it('words deepen with copies, and stop when every one is full', () => {
    expect([1, 2, 3, 4, 7, 11, 50].map(depth)).toEqual([1, 2, 2, 3, 4, 5, 5]);
    const s = game(['miser']); for (const w of WORDS) s.charred.words[w.id] = MAX_COPIES; s.shelves.burns = 5; expect(drawWords(s, 30)).toEqual([]);
    for (const w of WORDS) s.charred.words[w.id] = 1; for (let i = 0; i < 400; i++) { s.shelves.burns++; drawWords(s, 30); } expect(Object.values(s.charred.words).every(n => n === MAX_COPIES)).toBe(true);
  });
  it('a title is changed only between fires, and words you never found are refused', () => {
    const s = game(['miser']); s.charred.words = { fire: 1, patient: 1, moon: 1 };
    expect(toggleWord(s, 'fire')).toBe(false); s.phase = 'shelving'; expect(toggleWord(s, 'bell')).toBe(false); expect(toggleWord(s, 'nonsense')).toBe(false);
    toggleWord(s, 'patient'); toggleWord(s, 'fire'); expect(s.charred.title).toEqual(['patient', 'fire']); swapTitle(s); expect(s.charred.title).toEqual(['fire', 'patient']);
    toggleWord(s, 'moon'); expect(s.charred.title).toEqual(['fire', 'moon']); toggleWord(s, 'fire'); expect(s.charred.title).toEqual(['moon']);
  });
  it('a library opened under a true title announces it once', () => {
    const s = titled('patient', 'fire'), seen: GameEvent[] = []; s.phase = 'shelving'; beginLibrary(s, e => seen.push(e)); fire(s); beginLibrary(s, e => seen.push(e));
    expect(seen.filter(e => e.type === 'title').length).toBe(1); expect(s.charred.made).toEqual({ 'patient fire': 0 });
  });
  it('ladder: every second book leaves the next one started', () => { const s = titled('ladder', 'bell'); let seen = 0; for (let i = 0; i < 400 && seen < 1; i++) { const n = s.desk.books; advance(s, 0.25); if (s.desk.books === n + 1 && s.desk.books % 2 === 0) { expect(s.desk.book.done.div(s.desk.book.need).toNumber()).toBeGreaterThanOrEqual(0.5); seen++; } } expect(seen).toBe(1); });
  it('fire: a half-written book makes the fire richer', () => { const s = titled('fire', 'bell'); s.desk.book.done = s.desk.book.need.times(0.7); expect(fire(s).ash.toNumber()).toBe(150); const t = titled('fire', 'bell'); expect(fire(t).ash.toNumber()).toBe(100); });
  it('bell: the 25th press rings', () => { const s = titled('bell', 'fire'); moveCandle(s, 'pages'); for (let i = 0; i < 24; i++) press(s); const before = s.desk.pages, q = rates(s).pages; press(s); expect(s.desk.pages.minus(before).div(q).toNumber()).toBeGreaterThan(3.9); });
  it('no title runs away: every one stays within four times an untitled library', () => {
    const run = (s: GameState) => { moveCandle(s, 'books'); advance(s, 1800); return s.desk.ash.toNumber(); }, base = run(game(['miser'], staff));
    for (const a of WORDS) { const b = WORDS[(WORDS.indexOf(a) + 7) % 24], s = titled(a.id, b.id); expect(run(s) / base, titleText(a.id, b.id)).toBeLessThan(4); expect(run(titled(a.id, b.id)) / base).toBeGreaterThan(0.95); }
  });
  it('a word from a newer version is kept and does nothing', () => { const s = deserialize(serialize(titled('fire', 'zeppelin'))); expect(rates(s).letters.gt(0)).toBe(true); expect(s.charred.words.zeppelin).toBe(1); expect(titleText('fire', 'zeppelin')).toMatch(/can’t read/); });
});
describe('readers', () => {
  const host = (n = 8) => { const s = game(ENDINGS.slice(0, n).map(e => e.id), staff); s.shelves.slots = [null]; s.shelves.burns = 5; advance(s, 1); return s; };
  it('there is a stranger for every story', () => { for (const e of ENDINGS) { const r = READERS[e.id]; expect(r, e.id).toBeTruthy(); expect(r.ask && r.hint && r.note).toBeTruthy(); expect(r.ask.toLowerCase()).not.toContain(e.title.toLowerCase().replace(/^the /, '')); expect(STORIES[e.id]).toBeTruthy(); } expect(Object.keys(READERS).length).toBe(ENDINGS.length); });
  it('someone knocks, asks for a story you own, and waits for good', () => { const s = host(), v = s.readers.visit!; expect(s.shelves.owned[v.want]).toBeTruthy(); expect(v.shown).toContain(v.want); expect(new Set(v.shown).size).toBe(6); advance(s, 20000); expect(s.readers.visit!.want).toBe(v.want); });
  it('the right story comes back with a note and is a tenth stronger', () => {
    const s = host(), want = s.readers.visit!.want, before = strengthIn(s, { a: want }, want), seen: GameEvent[] = [];
    expect(lend(s, want)).toBe('right'); expect(s.readers.visit).toBe(null); advance(s, LOAN + 1, e => seen.push(e));
    expect(seen.some(e => e.type === 'returned' && e.want === want)).toBe(true); expect(strengthIn(s, { a: want }, want)).toBeCloseTo(before * 1.1); expect(s.readers.visit).toBe(null);
    advance(s, READER_GAP + 1); expect(s.readers.visit!.want).not.toBe(want);
  });
  it('a wrong guess costs nothing but a book’s wait', () => { const s = host(), v = s.readers.visit!, bad = v.shown.find(x => x !== v.want)!; expect(lend(s, bad)).toBe('wrong'); expect(canLend(s)).toBe(false); expect(lend(s, v.want)).toBe(null); s.stats.booksEver++; expect(lend(s, bad)).toBe(null); expect(lend(s, v.want)).toBe('right'); });
  it('a request for a title is answered by opening a library under it, in the right order', () => {
    const s = host(); s.charred.words = { patient: 1, fire: 1, moth: 1, salt: 1 }; s.readers.helped = 2; s.readers.visit = null; s.readers.next = 0; advance(s, 1);
    expect(s.readers.visit!.want).toBe('patient fire'); expect(readerFor('patient fire').ask).toContain('doesn’t mind waiting'); expect(canLend(s)).toBe(false);
    fire(s); s.charred.title = ['fire', 'patient']; beginLibrary(s); expect(s.readers.visit).toBeTruthy(); fire(s); s.charred.title = ['patient', 'fire']; beginLibrary(s); expect(s.readers.visit).toBe(null);
    const seen: GameEvent[] = []; s.desk.helpers.quill = 0; const w = worth(s); advance(s, LOAN + 1, e => seen.push(e)); const got = seen.find(e => e.type === 'returned'); expect(got && got.type === 'returned' && got.ash.gte(w)).toBe(true);
  });
  it('sending somebody away only means a wait', () => { const s = host(); expect(sendAway(s)).toBe(true); expect(s.readers.visit).toBe(null); advance(s, READER_GAP + 1); expect(s.readers.visit).toBeTruthy(); expect(sendAway(host(1))).toBe(false); });
  it('visits, loans and notes survive saving', () => { const s = host(); let t = deserialize(serialize(s)); expect(t.readers).toEqual(s.readers); lend(s, s.readers.visit!.want); t = deserialize(serialize(s)); expect(t.readers).toEqual(s.readers); });
  it('with every story returned and no words, nobody knocks', () => { const s = host(5); for (const id of Object.keys(s.shelves.owned)) s.readers.notes[id] = 1; s.readers.visit = null; advance(s, 5); expect(s.readers.visit).toBe(null); });
});
