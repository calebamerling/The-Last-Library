import { expect, it } from 'vitest';
import { ENDINGS } from '../src/content/endings';
import { PETS } from '../src/content/pets';
import { BUILDINGS } from '../src/content/town';
import { ALL_GENRES, GENRES, GENRE_OF, TOGETHER } from '../src/content/genres';
import { STORIES } from '../src/content/stories';
import { advance, awayWork, inWave, pickStory, press, rates, twistIn, worth } from '../src/core/engine';
import { canBlend, chooseGenre, genreLevel, genrePower, genreXp, learn, leftOpen, shareOf, staysAt, togetherNow, writing } from '../src/core/genres';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary, burn, keepable } from '../src/core/shelves';
import { newGame } from '../src/core/state';
import { moods } from '../src/core/town';
import type { GameState } from '../src/core/types';

const quiet = () => {};
function ready(pick = '', level = 1): GameState {
  const s = newGame(); s.shelves.burns = 2; s.stats.reveal = { words: true, quill: true, typesetter: true, scribe: true, binder: true, candle: true, burn: true, next: true };
  s.phase = 'shelving'; for (const g of GENRES) s.genres.xp[g.id] = genreXp(level);
  if (pick) chooseGenre(s, pick); beginLibrary(s);
  Object.assign(s.desk.helpers, { quill: 30, typesetter: 20, scribe: 10 }); touch(s); return s;
}
it('every story belongs to exactly one genre, and every genre has stories from the start', () => {
  expect(GENRES.flatMap(g => g.of).sort()).toEqual(ENDINGS.map(e => e.id).sort()); expect(Object.keys(GENRE_OF).length).toBe(Object.keys(STORIES).length);
  for (const g of GENRES) expect(ENDINGS.filter(e => g.of.includes(e.id) && !e.tier).length, g.id).toBe(2);
  expect(GENRES.flatMap(g => g.pet).sort()).toEqual(PETS.map(p => p.id).sort()); expect(GENRES.map(g => g.building).sort()).toEqual(BUILDINGS.map(b => b.id).sort());
  for (const g of ALL_GENRES) { expect(g.tales.length).toBeGreaterThan(2); for (const [, t] of g.tales) expect(t.replace(/\s/g, '').length, t).toBeGreaterThan(180); }
});
it('a library writes only the kind it was opened for, and two when they’re blended', () => {
  for (const g of GENRES) { const s = ready(g.id); expect(GENRE_OF[s.desk.book.story]).toBe(g.id); for (let i = 0; i < 12; i++) { expect(GENRE_OF[pickStory(s)]).toBe(g.id); s.story.seen[pickStory(s)] = (s.story.seen[pickStory(s)] ?? 0) + 1; } }
  const s = ready('', 10); s.phase = 'shelving'; expect(canBlend(s)).toBe(true); chooseGenre(s, 'sea'); chooseGenre(s, 'love'); beginLibrary(s); expect(writing(s)).toEqual(['sea', 'love']);
  const seen = new Set<string>(); for (let i = 0; i < 6; i++) { s.desk.books = i; seen.add(GENRE_OF[pickStory(s)]); } expect([...seen].sort()).toEqual(['love', 'sea']); expect(shareOf(s, 'love')).toBeCloseTo(0.6);
});
it('can only be changed between libraries, after the second fire', () => {
  const s = ready('sea'); expect(chooseGenre(s, 'love')).toBe(false); s.phase = 'shelving'; expect(chooseGenre(s, 'nonsense')).toBe(false); expect(chooseGenre(s, 'last')).toBe(false);
  expect(chooseGenre(s, 'love')).toBe(true); expect(s.genres).toMatchObject({ pick: 'love', second: '' }); const n = newGame(); n.phase = 'shelving'; expect(chooseGenre(n, 'sea')).toBe(false);
});
it('no genre ever slows anybody down, and each rule does what its card says', () => {
  const pace = (s: GameState) => rates(s).general, plain = pace(ready());
  const g = ready('ghost'); g.desk.still = 0; expect(pace(g)).toBeCloseTo(plain); g.desk.still = 300; expect(pace(g) / plain).toBeCloseTo(2);
  const w = ready('sea'); expect(inWave(0)).toBe(false); w.desk.clock = 90; expect(pace(w) / plain).toBeCloseTo(2.6);
  const o = ready('office'); o.desk.hired.quill = 50; expect(pace(o) / plain).toBeCloseTo(1 + 0.3 * Math.log2(3.5));
  const t = ready('tall'); expect(pace(t)).toBeCloseTo(plain); press(t); expect(t.desk.spell).toBe(1.5); expect(pace(t) / plain).toBeCloseTo(1.8); advance(t, 2); expect(t.desk.spell).toBe(0); expect(pace(t)).toBeCloseTo(plain);
  const l = ready('love'); l.desk.candle = 'words'; expect(rates(l).light).toMatchObject({ letters: 1.8, words: 3, pages: 1.8, books: 1 });
  const m = ready('mystery'), x = ready(); m.desk.books = x.desk.books = 4; expect(twistIn(m)).toBe(0); expect(worth(m).div(worth(x)).toNumber()).toBeCloseTo(2.2); m.desk.books = 3; expect(worth(m).eq(worth(x))).toBe(true);
});
it('one long step is the same as many short ones', () => {
  for (const g of GENRES) { const a = ready(g.id), b = ready(g.id); a.desk.spell = b.desk.spell = 60; advance(a, 400); for (let i = 0; i < 800; i++) advance(b, 0.5); expect(a.desk.books, g.id).toBe(b.desk.books); expect(Math.abs(a.desk.totalWords.div(b.desk.totalWords).toNumber() - 1), g.id).toBeLessThan(0.01); }
});
it('levels stay through fires, and parts of a rule work everywhere', () => {
  const s = ready('sea', 5); s.desk.books = 9; s.desk.clock = 400; burn(s, keepable(s).find(k => k.ok)?.id ?? null); expect(genreLevel(s, 'sea')).toBe(5); chooseGenre(s, 'love'); beginLibrary(s);
  expect(shareOf(s, 'sea')).toBe(0.1); expect(rulesOf(s).waves).toBeCloseTo(1.6 * genrePower(s, 'sea')); expect([1, 5, 10, 25, 50].map(staysAt)).toEqual([0, 0.1, 0.2, 0.35, 0.5]);
});
it('all six together unlock each reward once, in order', () => {
  const s = ready('sea'), got: number[] = [], tell = (e: { type: string; index?: number }) => { if (e.type === 'together') got.push(e.index!); };
  for (const t of TOGETHER) { GENRES.forEach((g, i) => { learn(s, g.id, genreXp(t.level) - (s.genres.xp[g.id] ?? 0) + 1e-6, tell as never, true); if (i < 5) expect(togetherNow(s)).toBe(TOGETHER.indexOf(t)); }); expect(togetherNow(s)).toBe(TOGETHER.indexOf(t) + 1); }
  expect(got).toEqual([0, 1, 2, 3]); s.phase = 'shelving'; s.genres.at = { ghost: 5, sea: 6, office: 2, love: 9, mystery: 9, tall: 9 }; expect(leftOpen(s)).toBe('office');
  expect(chooseGenre(s, 'last')).toBe(true); beginLibrary(s); for (const g of GENRES) expect(shareOf(s, g.id)).toBe(0.8); advance(s, 3000); expect(s.genres.xp.last).toBeGreaterThan(0);
});
it('levels add up, and every level can be reached exactly', () => { const s = newGame(); for (let l = 1; l <= 100; l++) { s.genres.xp.sea = genreXp(l); expect(genreLevel(s, 'sea'), String(l)).toBe(l); } });
it('a building gets on better while its favourite is being written', () => { const s = ready('ghost'); s.town.plots[0] = 'inn'; s.town.levels.inn = 1; expect(moods(s, 'inn').some(m => m.from === 'genre')).toBe(true); expect(moods(s, 'school').some(m => m.from === 'genre')).toBe(false); });
it('older saves get credit for what they’ve read, once', () => {
  const s = ready(); s.story.seen = { no_hands: 30, dark_chapter: 10, miser: 100000 }; const raw = JSON.parse(serialize(s)); delete raw.genres; const b = deserialize(JSON.stringify(raw));
  expect(b.genres.xp.ghost).toBe(40); expect(genreLevel(b, 'love')).toBe(15); b.genres.xp.ghost = 7; expect(deserialize(serialize(b)).genres.xp.ghost).toBe(7);
});
it('libraries run by other people teach too', () => { const s = ready('sea'); const was = s.genres.xp.sea ?? 0; awayWork(s, 3600, quiet); expect(s.genres.xp.sea).toBeGreaterThan(was); });
