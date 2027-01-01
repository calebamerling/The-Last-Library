// Words that wouldn't burn, and the titles made from them.
import { DEPTHS, WORD, WORDS, isTrue, titleKey } from '../content/words';
import { touch } from './rules';
import type { Emit } from './engine';
import type { GameState } from './types';

/** A steady dice roll: the same save always rolls the same number, and every library rolls its own. */
export function roll(s: GameState, salt: number, sides: number): number {
  let h = (Math.floor(s.stats.startedAt) % 2147483647) ^ Math.imul(s.shelves.burns + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) % sides;
}
export const MAX_COPIES = DEPTHS[DEPTHS.length - 1];
/** The first fires teach burning. Words start turning up at the third. */
export const wordsOpen = (s: GameState) => s.shelves.burns >= 3;
export const ownedWords = (s: GameState) => WORDS.filter(w => s.charred.words[w.id]).map(w => w.id);
/** Small libraries leave nothing readable; the biggest leave three words. */
export function drawWords(s: GameState, books: number): string[] {
  const c = s.charred, first = !ownedWords(s).length;
  c.last = [];
  if (!wordsOpen(s) || (!first && books < 5)) return [];
  const n = first ? 3 : books >= 16 ? 3 : books >= 10 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    // The first two are always one of each kind, so the first title always reads like one.
    const pool = WORDS.filter(w => !c.last.includes(w.id) && (c.words[w.id] ?? 0) < MAX_COPIES && !(first && i < 2 && w.noun !== (i === 1)));
    const bag = pool.flatMap(w => (c.words[w.id] ? [w.id] : [w.id, w.id, w.id])); // new words turn up more often
    if (!bag.length) break;
    const id = bag[roll(s, i, bag.length)];
    c.words[id] = (c.words[id] ?? 0) + 1; c.last.push(id);
  }
  touch(s);
  return [...c.last];
}
/** Put a word in the title, or take it out. With both places full, the new word replaces the second. */
export function toggleWord(s: GameState, id: string): boolean {
  const c = s.charred;
  if (s.phase !== 'shelving' || !WORD[id] || !c.words[id]) return false;
  touch(s);
  if (c.title.includes(id)) c.title = c.title.filter(x => x !== id);
  else c.title = [...c.title.slice(0, 1), id];
  return true;
}
export function swapTitle(s: GameState): boolean {
  if (s.phase !== 'shelving' || s.charred.title.length < 2) return false;
  touch(s); s.charred.title = [s.charred.title[1], s.charred.title[0]];
  return true;
}
export const titleNow = (s: GameState): [string, string] | null => { const [a, b] = s.charred.title; return a && b ? [a, b] : null; };
/** A title counts as made once a library has opened under it. */
export function recordTitle(s: GameState, emit: Emit) {
  const t = titleNow(s);
  if (!t) return;
  const key = titleKey(...t), made = s.charred.made;
  if (key in made) return;
  made[key] = Object.keys(made).length;
  if (isTrue(...t)) emit({ type: 'title', id: key });
}
