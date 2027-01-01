import { N } from './num';
import type { Desk, GameState, OpenBook } from './types';

export const SAVE_VERSION = 1;
/** The first book is exactly one page, so each early press is one visible letter. */
export const BALANCE = {
  lettersPerWord: 5, wordsPerPage: 60,
  firstNeed: 1, needGrowth: 3.2,
  worthGrowth: 1.5, baseWorth: 1, thickPower: 0.4,
  booksToBurn: 5, keepStep: 0.7,
  lit: 3, litPress: 10, pressShare: 0.03, thickShare: 0.75,
  vocabPower: 0.35,
  everyTen: 1.35,
};
export const HELPERS = {
  quill:      { title: 'Quill', plural: 'Quills', does: 'letters', stage: 'letters', cost: 15, growth: 1.15, out: 0.27 },
  typesetter: { title: 'Typesetter', plural: 'Typesetters', does: 'words', stage: 'words', cost: 280, growth: 1.16, out: 0.5 },
  scribe:     { title: 'Scribe', plural: 'Scribes', does: 'pages', stage: 'pages', cost: 2500, growth: 1.17, out: 0.03 },
  binder:     { title: 'Binder', plural: 'Binders', does: 'binding', stage: 'books', cost: 40000, growth: 1.18, out: 0.25 },
} as const;

export const newBook = (index: number, story: string): OpenBook => ({
  story, index, need: N(BALANCE.needGrowth).pow(index).times(BALANCE.firstNeed), done: N(0), thick: 1,
  fires: 0, past: 0, presses: 0, litFor: 0, lit: {},
});
export const newDesk = (story: string): Desk => ({
  clock: 0, letters: N(0), totalWords: N(0), words: N(0), pages: N(0), books: 0, ash: N(0),
  helpers: { quill: 0, typesetter: 0, scribe: 0, binder: 0 },
  hired: { quill: 0, typesetter: 0, scribe: 0, binder: 0 },
  candle: null, wander: null, placed: false, placedAtBook: 0, candleMoves: 0, litClock: 0, vocab: 0, glow: {}, sinceBurst: 1e9,
  presses: 0, still: 0, recruitCount: 0, sprintExtra: 0, lampOn: false, book: newBook(0, story), found: [], kinds: 0,
});
export const newGame = (now = 0): GameState => ({
  version: SAVE_VERSION, phase: 'writing', seed: 1,
  desk: newDesk('ordinary_fire'),
  shelves: {
    ash: N(0), totalAsh: N(0), bestBurn: N(0), owned: {}, pile: [], slots: [null], tree: {}, pairs: {}, tried: {}, burns: 0, oil: 0,
  },
  characters: {}, wing: {}, author: {},
  goals: { pins: {} },
  story: { seen: { ordinary_fire: 1 }, clues: [], readClues: 0 },
  settings: { sound: false, calm: false },
  stats: { playTime: 0, totalTime: 0, bankedAway: 0, longestBook: 0, booksEver: 0, reveal: {}, lastSeen: now, startedAt: now },
});
