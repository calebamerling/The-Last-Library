import type { Piece } from '../core/types';
// Words that survive a fire. They belong in the gaps of the burnt pages, and each lends its rule to one restored story.
// IDs are permanent. Never rename or reuse one.
interface Voice { pieces: (k: number) => Piece[]; rule: (k: number) => string }
export interface Word { id: string; noun: boolean; text: string; hue: string; clue: string; voice: Voice }
const pc = (v: number) => `${v < 0.1 ? +(v * 100).toFixed(1) : Math.round(v * 100)}%`;
const many = (n: number) => `${n} ${n === 1 ? 'book' : 'books'}`;
/** One kind of rule at full voice. `k` is how much of it is heard. */
const w = (id: string, noun: boolean, hue: string, clue: string, amount: number, piece: (v: number) => Piece, rule: (v: number) => string): Word =>
  ({ id, noun, hue, clue, text: id[0].toUpperCase() + id.slice(1), voice: { pieces: k => [piece(amount * k)], rule: k => rule(amount * k) } });
export const WORDS: Word[] = [
  w('fire', true, '#e8622a', 'what every library is afraid of',
    0.5, v => ({ kind: 'lastWords', gain: v }), v => `Burn with a book more than half written and the fire leaves ${pc(v)} more ash.`),
  w('clock', true, '#c9a24a', 'something with hands that it never washes',
    0.12, v => ({ kind: 'patience', gain: v }), v => `Everyone slowly speeds up as the library ages: ${pc(v * Math.log2(13))} faster after an hour.`),
  w('door', true, '#8a5a34', 'something that’s only a wall until you knock',
    2, v => ({ kind: 'headstart', books: Math.round(v) }), v => `The library opens with ${many(Math.round(v))} already on its shelf. They leave no ash, but they count towards saving a story.`),
  w('moth', true, '#a58b6a', 'something that’s in love with lamps',
    0.7, v => ({ kind: 'bright', gain: v }), v => `The candle burns brighter, adding ${pc(v)} to the stage it stands on.`),
  w('key', true, '#d8b04c', 'something small that knows one secret',
    0.16, v => ({ kind: 'prices', factor: 1 - v }), v => `Helpers cost ${pc(v)} less.`),
  w('river', true, '#3f7f99', 'something with a mouth that never speaks',
    0.8, v => ({ kind: 'tide', gain: v }), v => `Every minute the current finds a different stage, which works ${pc(v)} faster.`),
  w('soup', true, '#b8702e', 'what you bring to somebody who’s had bad news',
    0.6, v => ({ kind: 'who', who: 'scribe', factor: 1 + v }), v => `Scribes are well fed and work ${pc(v)} faster.`),
  w('ladder', true, '#9b7b45', 'something that’s all steps and no stairs',
    0.5, v => ({ kind: 'echo', share: v }), v => `Every second book you finish leaves the next one ${pc(Math.min(0.9, v))} written.`),
  w('salt', true, '#c8c4b4', 'what the sea keeps for itself',
    0.3, v => ({ kind: 'ash', gain: v }), v => `Every book is worth ${pc(v)} more ash.`),
  w('moon', true, '#9fb2d8', 'something that gets thin and fat again and never eats',
    0.6, v => ({ kind: 'awayBoost', gain: v, here: 1 }), v => `While you’re away, everyone works ${pc(v)} faster.`),
  w('bell', true, '#c98d3a', 'something that only talks when it’s hit',
    4, v => ({ kind: 'toll', every: 25, seconds: v }), v => `Every 25th press rings, and the candlelit stage does ${+v.toFixed(1)} seconds of work at once.`),
  w('chair', true, '#7a4a2c', 'something with four legs that’s never been anywhere',
    0.5, v => ({ kind: 'balance', gain: v }), v => `Everyone works up to ${pc(v)} faster, the more evenly the four kinds of helper are staffed.`),

  w('patient', false, '#5f7d5a', 'somebody who doesn’t mind waiting',
    0.45, v => ({ kind: 'stillness', gain: v, delay: 20 }), v => `Leave the button alone for 20 seconds and everyone works ${pc(v)} faster.`),
  w('hungry', false, '#8f3b2a', 'somebody who hasn’t had their supper',
    0.05, v => ({ kind: 'thicker', share: v }), v => `Books under the Pages candle grow fatter: ${pc(v)} more of each page goes into making them longer.`),
  w('quiet', false, '#56607c', 'the sound of nobody at all',
    0.35, v => ({ kind: 'darkness', gain: v, lit: 1 }), v => `Stages without a candle work ${pc(v)} faster.`),
  w('second', false, '#6d5a8c', 'whoever came after the first',
    0.8, v => ({ kind: 'afterglow', seconds: 30, gain: v }), v => `For 30 seconds after the candle leaves a stage, that stage works ${pc(v)} faster.`),
  w('borrowed', false, '#4d7d78', 'what you call a thing you mean to give back',
    0.12, v => ({ kind: 'survivors', share: v }), v => `${pc(v)} of each kind of helper walks out of the fire with you, on top of any others.`),
  w('burning', false, '#d9481c', 'how a match feels, for a moment',
    0.8, v => ({ kind: 'sprint', seconds: 180, gain: v, after: 1 }), v => `The first three minutes of a library go ${pc(v)} faster.`),
  w('forgotten', false, '#7d7468', 'what I can’t quite call to mind',
    0.25, v => ({ kind: 'emptySlots', gain: v }), v => `Everyone works ${pc(v)} faster for each empty place on your shelf.`),
  w('drowned', false, '#2f5f74', 'how you’d describe a thing at the bottom of a lake',
    0.6, v => ({ kind: 'who', who: 'typesetter', factor: 1 + v }), v => `Typesetters hold their breath and work ${pc(v)} faster.`),
  w('brave', false, '#a3423f', 'somebody frightened who went in anyway',
    0.15, v => ({ kind: 'hoard', gain: v }), v => `Hold on to your words: each extra digit of savings beyond the next hire makes everyone ${pc(v)} faster.`),
  w('small', false, '#8c7a3e', 'something you could lose in a pocket',
    0.18, v => ({ kind: 'length', factor: 1 - v }), v => `Books are ${pc(v)} shorter.`),
  w('honest', false, '#4f7f52', 'somebody who can’t keep a surprise party',
    0.6, v => ({ kind: 'who', who: 'binder', factor: 1 + v }), v => `Binders stop rounding up and work ${pc(v)} faster.`),
  w('late', false, '#5b4a7a', 'somebody who missed the train',
    0.06, v => ({ kind: 'ashSpeed', gain: v }), v => `Each digit of ash waiting in the library makes everyone ${pc(v)} faster.`),
];
export const WORD: Record<string, Word> = Object.fromEntries(WORDS.map(x => [x.id, x]));
/** The Patient Fire, or The Fire, Patient. */
export function titleText(a: string, b: string): string {
  const x = WORD[a], y = WORD[b];
  if (!x || !y) return 'A title this version can’t read';
  if (!x.noun && y.noun) return `The ${x.text} ${y.text}`;
  if (x.noun && !y.noun) return `The ${x.text}, ${y.text}`;
  return x.noun ? `The ${x.text} and the ${y.text}` : `${x.text} and ${y.text}`;
}
