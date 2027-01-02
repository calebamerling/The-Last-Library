// Words that wouldn't burn, and the burnt pages they belong in.
import { PAGE, PAGES, pagePieces } from '../content/pages';
import { WORD, WORDS } from '../content/words';
import { touch } from './rules';
import type { Emit } from './engine';
import type { GameState, Piece } from './types';

/** A steady dice roll: the same save always rolls the same number, and every library rolls its own. */
export function roll(s: GameState, salt: number, sides: number): number {
  let h = (Math.floor(s.stats.startedAt) % 2147483647) ^ Math.imul(s.shelves.burns + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) % sides;
}
const quiet: Emit = () => {};
export const MAX_COPIES = 99, OPEN = 3;
/** Words take time to char, whoever lights the fires, and a day's worth waits for you. */
export const CHAR = 4 * 3600, STOCK = 6;
/** The first fires teach burning. Words start turning up at the third. */
export const wordsOpen = (s: GameState) => s.shelves.burns >= 3;
/** Every word you've ever pulled out, even if you've none left. */
export const knownWords = (s: GameState) => WORDS.filter(w => w.id in s.charred.words).map(w => w.id);
export const copies = (s: GameState, id: string) => s.charred.words[id] ?? 0;
export const spareWords = (s: GameState) => WORDS.reduce((n, w) => n + copies(s, w.id), 0);
/** How many words the next fires have to give, and how long until there's another. */
export const charredBy = (s: GameState) => Math.max(0, Math.min(STOCK, Math.floor((s.stats.totalTime - s.charred.from) / CHAR + 1e-9)));
export const nextWord = (s: GameState) => (charredBy(s) >= STOCK ? 0 : CHAR - ((s.stats.totalTime - s.charred.from) % CHAR));
export const wordsFor = (books: number) => (books >= 16 ? 3 : books >= 10 ? 2 : books >= 5 ? 1 : 0);

// ---------- pages ----------
export const isDone = (s: GameState, key: string) => key in s.charred.done;
export const pagesDone = (s: GameState) => PAGES.filter(p => isDone(s, p.key)).sort((a, b) => s.charred.done[a.key] - s.charred.done[b.key]);
/** Three at a time, in the order they were burnt. */
export const openPages = (s: GameState) => PAGES.filter(p => !isDone(s, p.key)).slice(0, OPEN);
export const allPages = (s: GameState) => PAGES.every(p => isDone(s, p.key));
export const pinned = (s: GameState) => { const l = openPages(s); return l.find(p => p.key === s.charred.pin) ?? l[0]; };
export const gapsLeft = (s: GameState, key: string) => PAGE[key].gaps.filter(w => !s.charred.pages[key]?.includes(w));
/** What a page still needs that you haven't got. */
const missing = (s: GameState, key: string) => gapsLeft(s, key).filter(w => !copies(s, w));
export function pinPage(s: GameState, key: string): boolean { if (!openPages(s).some(p => p.key === key)) return false; s.charred.pin = key; return true; }
export const canFill = (s: GameState, key: string, word: string) => openPages(s).some(p => p.key === key) && gapsLeft(s, key).includes(word) && copies(s, word) > 0;
export const fillable = (s: GameState, key: string) => gapsLeft(s, key).filter(w => copies(s, w) > 0);
export function fillGap(s: GameState, key: string, word: string, emit: Emit = quiet): boolean {
  if (!canFill(s, key, word)) return false;
  const c = s.charred; c.words[word]--; (c.pages[key] ??= []).push(word);
  if (!gapsLeft(s, key).length) { delete c.pages[key]; c.done[key] = Object.keys(c.done).length; if (c.pin === key) c.pin = ''; touch(s); emit({ type: 'page', id: key }); }
  return true;
}
/** Everything that fits, the pinned page first. Returns how many words went in. */
export function fillAll(s: GameState, emit: Emit = quiet): number {
  let n = 0;
  for (let again = true; again;) {
    again = false; const first = pinned(s);
    for (const p of first ? [first, ...openPages(s).filter(x => x !== first)] : []) for (const w of fillable(s, p.key)) if (fillGap(s, p.key, w, emit)) { n++; again = true; }
  }
  return n;
}
/** Once every page is whole, spare words go over one of them again in fresh ink. */
export const inkOn = (s: GameState, key: string) => s.charred.ink[key] ?? 0;
export const inkCost = (s: GameState, key: string) => 2 + inkOn(s, key);
export const canInk = (s: GameState, key: string) => allPages(s) && isDone(s, key) && spareWords(s) >= inkCost(s, key);
export function inkPage(s: GameState, key: string): boolean {
  if (!canInk(s, key)) return false;
  for (let n = inkCost(s, key); n > 0; n--) { const most = WORDS.reduce((a, b) => (copies(s, b.id) > copies(s, a.id) ? b : a)); s.charred.words[most.id]--; }
  s.charred.ink[key] = inkOn(s, key) + 1; touch(s); return true;
}
export function* charredPieces(s: GameState): Generator<Piece> { for (const key of Object.keys(s.charred.done)) yield* pagePieces(key, s.charred.ink[key]); }

// ---------- the fire ----------
/** Small libraries leave nothing readable; the biggest leave three words. One of them always belongs on the pinned page. */
export function drawWords(s: GameState, books: number): string[] {
  const c = s.charred, first = !knownWords(s).length;
  c.last = [];
  if (!wordsOpen(s)) return [];
  const n = Math.min(charredBy(s), first ? 3 : wordsFor(books));
  for (let i = 0; i < n; i++) {
    const pin = pinned(s), rest = openPages(s).filter(p => p !== pin), lack = pin ? missing(s, pin.key) : [], also = rest.flatMap(p => missing(s, p.key));
    const pool = i === 0 && lack.length ? lack : i === 0 && also.length ? also : WORDS.map(w => w.id).filter(w => !c.last.includes(w) && copies(s, w) < MAX_COPIES);
    const bag = pool.flatMap(w => (w in c.words && !lack.includes(w) && !also.includes(w) ? [w] : [w, w, w])); // new words, and wanted ones, turn up more often
    if (!bag.length) break;
    const id = bag[roll(s, i, bag.length)];
    c.words[id] = copies(s, id) + 1; c.last.push(id);
  }
  c.from = Math.max(c.from, s.stats.totalTime - STOCK * CHAR) + c.last.length * CHAR;
  touch(s);
  return [...c.last];
}
/** Saves from when two words made a title: the ones that were always books arrive whole. */
export function pagesBefore(s: GameState) {
  const c = s.charred as typeof s.charred & { title?: unknown };
  for (const key of Object.keys(c.made).sort((a, b) => c.made[a] - c.made[b])) if (PAGE[key]) c.done[key] = Object.keys(c.done).length;
}
export const wordName = (id: string) => WORD[id]?.text.toLowerCase() ?? id;
