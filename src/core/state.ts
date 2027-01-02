import { N } from './num';
import type { Desk, GameState, OpenBook } from './types';

export const SAVE_VERSION = 1;
/** The first book is exactly one page, so each early press is one visible letter. */
export const BALANCE = {
  lettersPerWord: 5, wordsPerPage: 60,
  firstNeed: 1, steeper: 1.06, deepGrowth: 2.5, deepSpeed: 1.4, deepAsh: 1.25, forgetAsh: 105, beatAsh: 14, beatBooks: 2, beatDeep: 4, forgetEmbers: 5, forgetBooks: 3.3, editions: 10,  forgetKeeps: 1.7, unwriteKeeps: 4, tripBase: 5.15, tripClimb: 0.85, tripMore: 3.2, tripForgets: 5, tripEase: 0.8,
  needGrowth: 3.2,
  worthGrowth: 1.5, baseWorth: 1, thickPower: 0.4, thickLate: 0.06,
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

/** Books grow longer one after another, and from the twelfth the growth itself grows, so power never runs away. */
export const bookNeed = (index: number, length = 1) => N(BALANCE.needGrowth).pow(index).times(N(BALANCE.steeper).pow(Math.max(0, index - 11) ** 2)).times(BALANCE.firstNeed * length);
export const newBook = (index: number, story: string, length = 1): OpenBook => ({
  story, index, need: bookNeed(index, length), done: N(0), thick: 1,
  fires: 0, past: 0, presses: 0, litFor: 0, lit: {},
});
export const newDesk = (story: string): Desk => ({
  clock: 0, letters: N(0), totalWords: N(0), words: N(0), pages: N(0), books: 0, ash: N(0),
  helpers: { quill: 0, typesetter: 0, scribe: 0, binder: 0 },
  hired: { quill: 0, typesetter: 0, scribe: 0, binder: 0 },
  candle: null, wander: null, placed: false, placedAtBook: 0, candleMoves: 0, litClock: 0, vocab: 0, glow: {}, sinceBurst: 1e9,
  presses: 0, still: 0, recruitCount: 0, spell: 0, sprintExtra: 0, lampOn: false, book: newBook(0, story), found: [], kinds: 0, second: null, side: 0, kept: 0, halved: 0, thickest: 0, slept: false, last: null, fed: {}, age: 0,
});
const nobody = () => ({ hires: 0, met: false, on: false, wait: 0, read: 0 });
export const newGame = (now = 0): GameState => ({
  version: SAVE_VERSION, phase: 'writing', seed: 1,
  desk: newDesk('ordinary_fire'),
  shelves: {
    ash: N(0), totalAsh: N(0), bestBurn: N(0), owned: {}, pile: [], slots: [null], tree: {}, pairs: {}, tried: {}, burns: 0, oil: 0,
    deep: 0, eraAsh: N(0), eraLongest: 0, eraBooks: 0, streak: 0, lastBurn: N(0),
  },
  characters: { forgets: 0, eraForgets: 0, memories: N(0), eraMemories: N(0), tree: {}, met: {}, jobs: {}, last: { ash: N(0), books: 0, deep: 0 }, plan: ['words', 'books'], fireAt: 12, fireBy: 'books', fireMin: 10, fireAsh: 50, fireHold: false, nextHire: 0, nextLight: 0 },
  wing: { unwrites: 0, whispers: N(0), tree: {}, open: [], beaten: {} },
  author: { ended: false, authority: N(0), tree: {}, library: 1, decree: [], best: 0 },
  charred: { words: {}, made: {}, last: [], pages: {}, done: {}, ink: {}, pin: '', from: -86400 },
  readers: { visit: null, loan: null, next: 0, helped: 0, notes: {} },
  town: { light: 0, total: 0, plots: [null, null, null, null, null, null, null, null], levels: {}, seen: 0 },
  rail: { trips: 0, powers: [], offer: [], cards: [], eraUnwrites: 0, helpedAt: 0, libraryAt: 0, postAt: 0, since: 0, phoenix: '', rises: {}, blank: '', next: ['', ''], nextAt: 0, cat: { slot: 0, mood: 0, tempted: false }, runaways: [], run: 0 },
  pets: { met: {}, eggs: [], out: '', more: [], lit: 0, litAt: 0, dry: 0, bites: 0, hoard: N(0), fires: 0, blazes: 0, bonds: [], made: [], sun: 0, letters: 0 },
  genres: { xp: {}, pick: '', second: '', at: {} },
  staff: { quill: nobody(), typesetter: nobody(), scribe: nobody(), binder: nobody() },
  garden: { known: {}, ink: {}, on: '', left: 0, pressed: 0, buttons: 0, homes: {}, dug: {}, hunt: 0, friends: {}, brought: 0, notes: [] },
  below: { done: 0, next: false, on: 0, best: 0, goal: 0, at: 0, most: 0 },
  goals: { pins: {} },
  story: { seen: { ordinary_fire: 1 }, clues: [], readClues: 0 },
  settings: { sound: false, calm: false },
  stats: { playTime: 0, totalTime: 0, bankedAway: 0, longestBook: 0, booksEver: 0, away: false, reveal: {}, lastSeen: now, startedAt: now },
});
