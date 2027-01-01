import { N } from '../src/core/num';
import { newGame } from '../src/core/state';
import { press } from '../src/core/engine';
import type { GameState, HelperId } from '../src/core/types';
export function game(shelf: (string | [string, string])[] = [], helpers: Partial<Record<HelperId, number>> = {}): GameState {
  const s = newGame();
  for (const id of ['words', 'quill', 'typesetter', 'scribe', 'binder', 'candle', 'next', 'burn']) s.stats.reveal[id] = true;
  s.shelves.slots = shelf.length ? shelf.map(x => (Array.isArray(x) ? { a: x[0], b: x[1] } : { a: x })) : [null];
  for (const x of shelf.flat()) s.shelves.owned[x] = { edition: 1, at: 0 };
  Object.assign(s.desk.helpers, helpers);
  s.desk.kinds = Object.values(s.desk.helpers).filter(Boolean).length;
  s.shelves.burns = shelf.length ? 1 : 0;
  return s;
}
export const staff = { quill: 30, typesetter: 20, scribe: 10, binder: 5 };
export const rich = (s: GameState, n = 1e9) => { s.desk.words = N(n); return s; };
export const presses = (s: GameState, n: number) => { for (let i = 0; i < n; i++) press(s); };
export const near = (a: number, b: number, tol = 0.02) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b), 1e-9);
