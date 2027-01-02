import { describe, expect, it } from 'vitest';
import { ENDINGS } from '../src/content/endings';
import { READERS } from '../src/content/readers';
import { STORIES } from '../src/content/stories';
import { PAGES, pagePieces, pageRule, wholeText } from '../src/content/pages';
import { WORD, WORDS } from '../src/content/words';
import { CHAR, STOCK, allPages, charredBy, drawWords, fillAll, fillGap, inkPage, knownWords, nextWord, openPages, pinPage } from '../src/core/charred';
import { canGrow } from '../src/core/garden';

import { advance, moveCandle, press, rates, worth } from '../src/core/engine';
import { N } from '../src/core/num';
import { LOAN, READER_GAP, canLend, lend, readerFor, sendAway } from '../src/core/readers';
import { rulesOf, strengthIn, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { burn, keepable } from '../src/core/shelves';
import type { GameEvent, GameState } from '../src/core/types';
import { game, staff } from './helpers';

const whole = (key: string, helpers = staff) => { const s = game(['miser'], helpers); s.charred.done = { [key]: 0 }; touch(s); return s; }; // one page restored
const fire = (s: GameState, books = 20) => { s.phase = 'writing'; s.desk.books = books; s.desk.clock = 1000; s.desk.ash = N(100); return burn(s, keepable(s).find(k => k.ok)?.id ?? null)!; };
describe('burnt pages', () => {
  it('24 pages, each with its own rule, and gaps that grow from two to five', () => {
    expect(PAGES.length).toBe(24); expect(new Set(PAGES.map(p => p.key)).size).toBe(24); expect(new Set(PAGES.map(p => p.bonus)).size).toBe(24);
    const used: Record<string, number> = {}; let before = 2;
    for (const p of PAGES) {
      expect(p.gaps.length, p.key).toBeGreaterThanOrEqual(before); before = p.gaps.length; expect(p.key.split(' '), p.key).toContain(p.bonus);
      for (const w of [...p.gaps, ...p.key.split(' ')]) expect(WORD[w], `${p.key}: ${w}`).toBeTruthy();
      for (const w of p.gaps) used[w] = (used[w] ?? 0) + 1;
      expect(pageRule(p.key)).not.toMatch(/undefined|NaN|\d\.\d{3}/); expect(pageRule(p.key, 30)).not.toMatch(/undefined|NaN|\d\.\d{3}/); expect(pagePieces(p.key).length).toBe(1); expect(wholeText(p.key)).not.toMatch(/[{}]/);
    }
    expect(before).toBe(5); for (const w of WORDS) expect(used[w.id], w.id).toBeGreaterThanOrEqual(2);
  });
  it('words first turn up at the third fire, and the first one fits the first page', () => {
    const s = game(['miser'], staff); s.shelves.burns = 1;
    expect(fire(s).words).toEqual([]); const w = fire(s).words; expect(w.length).toBe(3); expect(new Set(w).size).toBe(3); expect(PAGES[0].gaps).toContain(w[0]);
    expect(fire(s, 2).words).toEqual([]); expect(fire(s, 12).words.length).toBe(2); expect(fire(s, 30).words.length).toBe(1); expect(fire(s, 30).words).toEqual([]);
  });
  it('words take time, however many fires there are, and a day’s worth waits', () => {
    const s = game(['miser']); s.shelves.burns = 5; s.stats.totalTime = 1e6; let n = 0; for (let i = 0; i < 50; i++) { s.shelves.burns++; n += drawWords(s, 30).length; } expect(n).toBe(STOCK);
    s.stats.totalTime += CHAR - 1; expect(charredBy(s)).toBe(0); expect(nextWord(s)).toBeCloseTo(1, 3); s.stats.totalTime += 1; expect(charredBy(s)).toBe(1); expect(drawWords(s, 4)).toEqual([]); expect(drawWords(s, 30).length).toBe(1);
    s.stats.totalTime += CHAR * 100; expect(charredBy(s)).toBe(STOCK); drawWords(s, 30); expect(charredBy(s)).toBe(STOCK - 3);
  });
  it('a pinned page always gets a word it lacks', () => {
    for (let i = 0; i < 40; i++) { const s = game(['miser']); s.shelves.burns = 5 + i; s.charred.words = { soup: 1 }; expect(pinPage(s, 'quiet bell')).toBe(true); expect(pinPage(s, 'patient chair')).toBe(false); expect(['quiet', 'bell']).toContain(drawWords(s, 5)[0]); }
  });
  it('filling a gap uses the word up, and the last one restores the story for good', () => {
    const s = game(['miser']), seen: GameEvent[] = [], e = (x: GameEvent) => seen.push(x); s.charred.words = { patient: 1, fire: 2, moon: 1 };
    expect(fillGap(s, 'patient fire', 'moon', e)).toBe(false); expect(fillGap(s, 'patient chair', 'patient', e)).toBe(false); expect(fillGap(s, 'nope', 'moon', e)).toBe(false); expect(fillGap(s, 'patient fire', 'fire', e)).toBe(true); expect(fillGap(s, 'patient fire', 'fire', e)).toBe(false); expect(s.charred.words.fire).toBe(1); expect(rulesOf(s).lastWords).toBe(0);
    expect(fillGap(s, 'patient fire', 'patient', e)).toBe(true); expect(seen).toEqual([{ type: 'page', id: 'patient fire' }]); expect(s.charred.done).toEqual({ 'patient fire': 0 }); expect(rulesOf(s).lastWords).toBeCloseTo(0.2);
    expect(s.charred.words).toEqual({ patient: 0, fire: 1, moon: 1 }); expect(knownWords(s).length).toBe(3); expect(canGrow(s, 'patient')).toBe(true); expect(openPages(s).map(p => p.key)).toEqual(['moth moon', 'quiet bell', 'hungry door']);
  });
  it('fill all puts the pinned page first and carries on into pages it uncovers', () => {
    const s = game(['miser']); s.charred.words = { bell: 1, quiet: 1, clock: 1, patient: 1 }; pinPage(s, 'quiet bell'); expect(fillAll(s)).toBe(3); expect(s.charred.done).toEqual({ 'quiet bell': 0 }); expect(s.charred.words.clock).toBe(1);
    for (const w of WORDS) s.charred.words[w.id] = 99; fillAll(s); expect(allPages(s)).toBe(true); expect(openPages(s)).toEqual([]); expect(fillAll(s)).toBe(0); expect(drawWords(Object.assign(s, { shelves: { ...s.shelves, burns: 9 } }), 30).length).toBe(3);
  });
  it('ink waits for every page, costs more each time and adds less', () => {
    const s = game(['miser']); s.charred.words = { fire: 50 }; s.charred.done = { 'patient fire': 0 }; expect(inkPage(s, 'patient fire')).toBe(false);
    s.charred.done = Object.fromEntries(PAGES.map((p, i) => [p.key, i])); let last = 0.2, step = 1; for (let i = 0; i < 6; i++) { expect(inkPage(s, 'patient fire')).toBe(true); touch(s); const now = rulesOf(s).lastWords; expect(now).toBeGreaterThan(last); expect(now - last).toBeLessThan(step); step = now - last; last = now; }
    expect(s.charred.words.fire).toBe(50 - (2 + 3 + 4 + 5 + 6 + 7)); expect(last).toBeLessThan(0.3); s.charred.words.fire = 1; expect(inkPage(s, 'patient fire')).toBe(false);
  });
  it('an older save keeps its words, and the titles that were always books arrive whole', () => {
    const raw = JSON.parse(serialize(game(['miser'], staff))); raw.charred = { words: { fire: 7, zeppelin: 1 }, title: ['fire', 'moon'], made: { 'salt drowned': 2, 'fire moon': 1, 'moth moon': 0 }, last: [] };
    const s = deserialize(JSON.stringify(raw)); expect(s.charred.done).toEqual({ 'moth moon': 0, 'salt drowned': 1 }); expect(s.charred.words).toEqual({ fire: 7, zeppelin: 1 }); expect('title' in s.charred).toBe(false); expect(rates(s).letters.gt(0)).toBe(true); expect(charredBy(s)).toBe(STOCK);
    expect(deserialize(serialize(s)).charred).toEqual(s.charred);
  });
  it('ladder: every second book leaves the next one started', () => { const s = whole('brave ladder'); let seen = 0; for (let i = 0; i < 400 && seen < 1; i++) { const n = s.desk.books; advance(s, 0.25); if (s.desk.books === n + 1 && s.desk.books % 2 === 0) { expect(s.desk.book.done.div(s.desk.book.need).toNumber()).toBeGreaterThanOrEqual(0.2); seen++; } } expect(seen).toBe(1); });
  it('fire: a half-written book makes the fire richer', () => { const s = whole('patient fire'); s.desk.book.done = s.desk.book.need.times(0.7); expect(fire(s).ash.toNumber()).toBe(120); const t = whole('patient fire'); expect(fire(t).ash.toNumber()).toBe(100); });
  it('bell: the 25th press rings', () => { const s = whole('quiet bell'); moveCandle(s, 'pages'); for (let i = 0; i < 24; i++) press(s); const before = s.desk.pages, q = rates(s).pages; press(s); expect(s.desk.pages.minus(before).div(q).toNumber()).toBeGreaterThan(1.5); });
  it('no page runs away, and nor does the whole set', () => {
    const run = (s: GameState) => { moveCandle(s, 'books'); advance(s, 1800); return s.desk.ash.toNumber(); }, base = run(game(['miser'], staff));
    for (const p of PAGES) { const x = run(whole(p.key)) / base; expect(x, p.key).toBeGreaterThan(0.95); expect(x, p.key).toBeLessThan(2); }
  });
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
  it('somebody who wants a burnt page has it the moment it’s whole', () => {
    const s = host(); s.charred.words = { patient: 1, fire: 1, moth: 1, salt: 1 }; s.readers.helped = 2; s.readers.visit = null; s.readers.next = 0; advance(s, 1);
    const want = s.readers.visit!.want; expect(openPages(s).map(p => p.key)).toContain(want); expect(readerFor('patient fire').ask).toContain('doesn’t mind waiting'); expect(canLend(s)).toBe(false); advance(s, 5); expect(s.readers.visit!.want).toBe(want);
    s.readers.visit!.want = 'patient fire'; fillAll(s); advance(s, 0.1); expect(s.readers.visit).toBe(null); expect(s.readers.loan!.want).toBe('patient fire');
    const old = host(); old.readers.visit = { want: 'fire moon', shown: [], wrong: [], wait: 0, who: 1 }; advance(old, 1); expect(old.readers.visit?.want).not.toBe('fire moon'); // a title from before there were pages
    const seen: GameEvent[] = []; s.desk.helpers.quill = 0; const w = worth(s); advance(s, LOAN + 1, e => seen.push(e)); const got = seen.find(e => e.type === 'returned'); expect(got && got.type === 'returned' && got.ash.gte(w)).toBe(true);
  });
  it('sending somebody away only means a wait', () => { const s = host(); expect(sendAway(s)).toBe(true); expect(s.readers.visit).toBe(null); advance(s, READER_GAP + 1); expect(s.readers.visit).toBeTruthy(); expect(sendAway(host(1))).toBe(false); });
  it('visits, loans and notes survive saving', () => { const s = host(); let t = deserialize(serialize(s)); expect(t.readers).toEqual(s.readers); lend(s, s.readers.visit!.want); t = deserialize(serialize(s)); expect(t.readers).toEqual(s.readers); });
  it('with every story returned and no words, nobody knocks', () => { const s = host(5); for (const id of Object.keys(s.shelves.owned)) s.readers.notes[id] = 1; s.readers.visit = null; advance(s, 5); expect(s.readers.visit).toBe(null); });
});
