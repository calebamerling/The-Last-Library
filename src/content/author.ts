import type { Piece } from '../core/types';
/** A decree is a sentence made of clauses. Kind ones cost points, harsh ones pay for them. One clause per subject. */
export interface Clause { id: string; subject: string; text: string; points: number; pieces: Piece[]; from: number }
const c = (id: string, subject: string, text: string, points: number, from: number, pieces: Piece[]): Clause => ({ id, subject, text, points, from, pieces });
// Negative points are kind, positive are harsh. `from` is the library that unlocks it.
export const CLAUSES: Clause[] = [
  c('helpers_quick', 'helpers', 'work three times as fast', -2, 1, [{ kind: 'all', gain: 2 }]),
  c('candles_bright', 'the candle', 'burns twice as bright', -1, 1, [{ kind: 'bright', gain: 2 }]),
  c('ash_thick', 'ash', 'falls four times as thick', -2, 1, [{ kind: 'ash', gain: 3 }]),
  c('helpers_dear', 'helpers', 'cost fifty times as much', 2, 1, [{ kind: 'prices', factor: 50 }]),
  c('candles_out', 'the candle', 'will not light', 2, 1, [{ kind: 'noCandle' }]),
  c('button_mute', 'the button', 'does nothing', 1, 1, [{ kind: 'noPress' }]),
  c('books_long', 'books', 'are fifty times as long', 2, 1, [{ kind: 'length', factor: 50 }]),
  c('fires_kind', 'fires', 'spare half the helpers', -2, 1, [{ kind: 'survivors', share: 0.5 }]),
  c('dark_loud', 'the dark', 'grows stronger every minute', -2, 2, [{ kind: 'darkDeepens', gain: 1 }]),
  c('words_fade', 'unspent words', 'fade by a tenth every second', 2, 2, [{ kind: 'rot', perSecond: 0.1 }]),
  c('books_short', 'books', 'are a twentieth as long', -2, 3, [{ kind: 'length', factor: 0.05 }]),
  c('quills_idle', 'quills', 'never write', 1, 3, [{ kind: 'who', who: 'quill', factor: 0 }]),
  c('people_gone', 'your people', 'stay at home', 3, 4, [{ kind: 'noStaff' }]),
  c('people_many', 'your people', 'each bring four friends', -2, 4, [{ kind: 'staffBoost', gain: 0.6 }]),
  c('button_heavy', 'the button', 'pushes the lit stage along', -1, 5, [{ kind: 'pressPush', seconds: 1 }]),
  c('shelf_one', 'the shelf', 'has room for one rule', 4, 5, [{ kind: 'oneShelf' }]),
  c('shelf_echo', 'the shelf', 'makes every story half as strong again', -3, 6, [{ kind: 'amplify', gain: 0.5 }]),
  c('first_rush', 'the first quarter hour', 'is a stampede', -2, 6, [{ kind: 'sprint', seconds: 900, gain: 6, after: 1 }]),
  c('first_only', 'the first quarter hour', 'is all there is', 2, 7, [{ kind: 'sprint', seconds: 900, gain: 2, after: 0.05 }]),
  c('binders_mad', 'binders', 'work ten times as fast', -3, 8, [{ kind: 'who', who: 'binder', factor: 10 }]),
  c('scribes_idle', 'scribes', 'never write', 2, 8, [{ kind: 'who', who: 'scribe', factor: 0 }]),
  c('numbers_gone', 'numbers', 'are forbidden', 1, 9, [{ kind: 'blind' }]),
  c('night_long', 'the hours you are away', 'count three times', -3, 9, [{ kind: 'awayBoost', gain: 2, here: 1 }]),
  c('night_loss', 'the hours you are here', 'count for a third', 2, 10, [{ kind: 'awayBoost', gain: 0, here: 0.33 }]),
  c('tides', 'the tide', 'comes in every minute', -2, 11, [{ kind: 'tide', gain: 4 }]),
  c('ash_thin', 'ash', 'hardly falls', 2, 12, [{ kind: 'ash', gain: -0.9 }]),
  c('crowds', 'crowds', 'inspire everyone', -3, 13, [{ kind: 'crowd', gain: 0.5 }]),
  c('opening', 'every library', 'opens with four books', -3, 14, [{ kind: 'headstart', books: 4 }]),
  c('closing', 'every library', 'is ten thousand times as big', 4, 15, [{ kind: 'length', factor: 10000 }]),
  c('age', 'age', 'makes libraries faster', -3, 16, [{ kind: 'patience', gain: 0.8 }]),
];
export const CLAUSE: Record<string, Clause> = Object.fromEntries(CLAUSES.map(x => [x.id, x]));
export interface AuthorNode { id: string; title: string; text: string; cost: number; growth: number; max?: number; pieces: (lv: number) => Piece[] }
export const AUTHOR_TREE: AuthorNode[] = [
  { id: 'voice', title: 'A louder voice', text: 'Everyone works twice as fast.', cost: 2, growth: 1.35, pieces: lv => [{ kind: 'all', gain: 2 ** lv - 1 }] },
  { id: 'weight', title: 'Weight', text: 'Every book leaves twice the ash.', cost: 2, growth: 1.5, pieces: lv => [{ kind: 'ash', gain: 2 ** lv - 1 }] },
  { id: 'wages', title: 'A living wage', text: 'Helpers cost half as much.', cost: 3, growth: 1.5, pieces: lv => [{ kind: 'prices', factor: 0.5 ** lv }] },
  { id: 'clauses', title: 'A longer sentence', text: 'One more clause in every decree.', cost: 8, growth: 3, max: 4, pieces: () => [] },
  { id: 'margin', title: 'A wide margin', text: 'One more place on the shelf.', cost: 15, growth: 4, max: 3, pieces: () => [] },
];
