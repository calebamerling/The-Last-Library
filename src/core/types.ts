import type { Num } from './num';

export type Stage = 'letters' | 'words' | 'pages' | 'books';
export const STAGES: Stage[] = ['letters', 'words', 'pages', 'books'];
export type HelperId = 'quill' | 'typesetter' | 'scribe' | 'binder';
export const HELPER_IDS: HelperId[] = ['quill', 'typesetter', 'scribe', 'binder'];

/**
 * The small reusable pieces every rule is made from. `s` (strength) is applied when
 * rules are collected, so data never needs to know about editions or binding.
 */
export type Piece =
  | { kind: 'survivors'; share: number }              // share of helpers that leave the fire with you
  | { kind: 'pressPush'; seconds: number }            // each press adds this much lit-stage work
  | { kind: 'stillness'; gain: number; delay: number }// helpers speed up after `delay` s without a press
  | { kind: 'candleFixed' }
  | { kind: 'candleGrow'; gain: number }              // brighter every minute
  | { kind: 'candleDim'; factor: number }
  | { kind: 'afterglow'; seconds: number; gain: number }
  | { kind: 'darkness'; gain: number; lit: number }
  | { kind: 'bookSurvives'; gain: number }
  | { kind: 'sprint'; seconds: number; gain: number; after: number }
  | { kind: 'manualClose'; gain: number }
  | { kind: 'hoard'; gain: number }
  | { kind: 'oneKind'; share: number }
  | { kind: 'lamp'; perHour: number; gain: number }
  // new rules that only special pairs bring
  | { kind: 'secondCandle' }
  | { kind: 'ghostHand'; perSecond: number }
  | { kind: 'longBook' }
  | { kind: 'darkDeepens'; gain: number }
  | { kind: 'sprintExtends'; seconds: number }
  | { kind: 'awayFull'; hours: number }
  | { kind: 'moveBurst'; seconds: number; cooldown: number }
  | { kind: 'lampStill'; rate: number }
  | { kind: 'darkPrices'; factor: number }
  | { kind: 'recruit'; presses: number }
  // general tools, shared by later endings, curses, rewards and decrees
  | { kind: 'all'; gain: number }                     // everyone faster
  | { kind: 'who'; who: HelperId; factor: number }
  | { kind: 'prices'; factor: number }
  | { kind: 'ash'; gain: number }
  | { kind: 'length'; factor: number }                // longer or shorter books
  | { kind: 'bright'; gain: number }
  | { kind: 'noCandle' } | { kind: 'noPress' } | { kind: 'noStaff' } | { kind: 'oneShelf' } | { kind: 'blind' }
  | { kind: 'rot'; perSecond: number }                // unspent words fade
  | { kind: 'awayBoost'; gain: number; here: number }
  | { kind: 'balance'; gain: number }
  | { kind: 'crowd'; gain: number }
  | { kind: 'patience'; gain: number }
  | { kind: 'ashSpeed'; gain: number }
  | { kind: 'staffBoost'; gain: number }
  | { kind: 'curseFeed'; gain: number }
  | { kind: 'thicker'; share: number }
  | { kind: 'emptySlots'; gain: number }
  | { kind: 'tide'; gain: number }
  | { kind: 'collector'; gain: number }
  | { kind: 'headstart'; books: number }
  | { kind: 'amplify'; gain: number }
  | { kind: 'tens'; gain: number }
  // brought only by the floors under the library
  | { kind: 'noPets' }
  | { kind: 'cap'; most: number }                     // helpers that fit in the building
  | { kind: 'depth'; gain: number }                   // for every floor you've cleared
  // brought only by restored stories
  | { kind: 'echo'; share: number }                   // every second book leaves the next partly written
  | { kind: 'lastWords'; gain: number }               // a half-written book makes the fire richer
  | { kind: 'toll'; every: number; seconds: number }  // every so many presses, work for the lit stage
  // brought only by genres
  | { kind: 'haunt'; gain: number } | { kind: 'waves'; gain: number } | { kind: 'forms'; gain: number } | { kind: 'nextTo'; share: number } | { kind: 'twist'; gain: number } | { kind: 'spell'; gain: number };

export interface OpenBook {
  story: string;
  index: number;      // how deep into the library this book is; sets its length and worth
  need: Num;          // pages at ordinary thickness
  done: Num;          // pages written
  thick: number;      // extra length gathered by the Pages candle, 1 = ordinary
  fires: number;      // fires survived
  past: number;       // thickness written in earlier libraries
  presses: number;
  litFor: number;     // seconds any candle was lit during this book
  lit: Partial<Record<Stage, boolean>>;
}

export interface Desk {
  clock: number;      // seconds since this library began
  letters: Num; totalWords: Num; words: Num; pages: Num;
  books: number; ash: Num;
  helpers: Record<HelperId, number>;
  hired: Record<HelperId, number>; // hired in this library, not counting survivors
  candle: Stage | null;
  wander: Stage | null;            // second candle, when a rule gives one
  placed: boolean; placedAtBook: number; candleMoves: number; litClock: number;
  vocab: number;      // minutes of light on Words
  glow: Partial<Record<Stage, number>>;
  sinceBurst: number;
  presses: number; still: number; recruitCount: number; spell: number; // seconds of a tall tale's spell left
  sprintExtra: number;
  lampOn: boolean;
  book: OpenBook;
  found: string[];    // endings earned in this library
  kinds: number;
  second: OpenBook | null; // on the second desk
  side: number;       // books that don't count towards how long the next one is
  thickest: number; slept: boolean; // longest book of this library, and whether it's been left for a night
  age: number;        // how old the library was when the last one burned, if something kept it
  fed: Partial<Record<string, number>>; // how much of each creature's favourite thing has happened here
  last: { story: string; worth: Num; size: number } | null; // the newest book, until the worm eats it
  kept: number; halved: number; // books that came through the last fire, and the count at the last half fire
}
export interface ShelfSlot { a: string; b?: string }
export interface Owned { edition: number; at: number }
export interface Shelves {
  ash: Num; totalAsh: Num; bestBurn: Num;
  owned: Record<string, Owned>;
  pile: string[];
  slots: (ShelfSlot | null)[];
  tree: Record<string, boolean>;
  pairs: Record<string, number>;   // special pairs found -> order
  tried: Record<string, boolean>;  // every pair bound so far
  burns: number;
  oil: number;
  deep: number;       // levels of the endless ash upgrade, from the first Forget
  eraAsh: Num;        // ash since the last Forget
  eraLongest: number; eraBooks: number;
  streak: number; lastBurn: Num;
}
export interface Met { level: number; work: number; scene: number; tenure: number }
export interface Characters {
  forgets: number; eraForgets: number; memories: Num; eraMemories: Num;
  tree: Record<string, boolean>; met: Record<string, Met>; jobs: Record<string, string>;
  last: { ash: Num; books: number; deep: number }; // what the last Forget of this Unwrite was worth
  plan: Stage[]; fireAt: number; fireBy: 'books' | 'minutes' | 'ash'; fireMin: number; fireAsh: number; fireHold: boolean; // what the Fire desk waits for
  nextHire: number; nextLight: number;
}
export interface Wing { unwrites: number; whispers: Num; tree: Record<string, boolean>; open: string[]; beaten: Record<string, boolean> }
export interface Author { ended: boolean; authority: Num; tree: Record<string, number>; library: number; decree: string[]; best: number }
/** Words pulled from fires, and the title made from two of them. */
/** `pages` holds the words already back on each open page, `done` the order they were finished in, and `from` the moment the next words began to char. `made` is from older saves. */
export interface Charred { words: Record<string, number>; made: Record<string, number>; last: string[]; pages: Record<string, string[]>; done: Record<string, number>; ink: Record<string, number>; pin: string; from: number }
/** `want` is a story, or two words with a space between for a burnt page that has to be restored. */
export interface Visit { want: string; shown: string[]; wrong: string[]; wait: number; who: number }
export interface Readers { visit: Visit | null; loan: { want: string; back: number; who: number } | null; next: number; helped: number; notes: Record<string, number> }
/** Plots run from the library door outwards. `seen` is the last time you watched the street fold or unfold. */
export interface Town { light: number; total: number; plots: (string | null)[]; levels: Record<string, number>; seen: number }
/** A town you left, kept exactly as it stood. `post` counts the letters it has sent. */
export interface Postcard { place: string; plots: (string | null)[]; levels: Record<string, number>; stories: string[]; title: string[]; post: number }
export interface Rail {
  trips: number; powers: string[]; offer: string[]; cards: Postcard[]; eraUnwrites: number; helpedAt: number; libraryAt: number; postAt: number; since: number; // when this town last forgot, or when you got here
  phoenix: string; rises: Record<string, number>; blank: string; next: string[]; nextAt: number;
  cat: { slot: number; mood: number; tempted: boolean }; runaways: string[]; run: number;
}
/** `xp` is what its level comes from, `taste` is a story it has eaten. */
export interface PetMet { xp: number; taste: string }
export interface Pets {
  met: Record<string, PetMet>; eggs: Egg[]; out: string; more: string[];
  lit: number; litAt: number; dry: number; // fires you lit yourself, when the last was, and how many since one left anything
  bites: number; hoard: Num; fires: number; blazes: number;
  bonds: [string, string][]; made: string[]; sun: number; letters: number; // pairs sharing a body, special ones found, the library after a blaze, letters brought
}
/** `at` is the fire each genre was last written before. */
export interface Genres { xp: Record<string, number>; pick: string; second: string; at: Record<string, number> }
/** `on` is the ink in use and `left` its seconds. `dug` is how close each pet is to its next find, in hours, `hunt` is hours spent on the next plant, and `pressed` is how often it has all bloomed. */
export interface Garden { known: Record<string, boolean>; ink: Record<string, number>; on: string; left: number; pressed: number; buttons: number; homes: Record<string, number>; dug: Record<string, number>; hunt: number; friends: Record<string, number>; brought: number; notes: { id: string; what: string; n: number }[] }
/** `done` floors are behind you for good. `next` means the coming library is written on the one after, `on` is 1 while this library is under its rule and 2 once it's been lifted, `best` is the nearest you've come to clearing it, `goal` is what it asks for, settled as soon as you reach it (`at`), and `most` is the longest library you've written in this town. */
export interface Below { done: number; next: boolean; on: number; best: number; goal: number; at: number; most: number }
export interface GameState {
  version: number;
  phase: 'writing' | 'shelving';
  seed: number;
  desk: Desk;
  shelves: Shelves;
  characters: Characters;
  wing: Wing;
  author: Author;
  charred: Charred;
  readers: Readers;
  town: Town;
  rail: Rail;
  pets: Pets;
  genres: Genres;
  garden: Garden;
  below: Below;
  /** `hires` is every helper of that kind ever taken on, `read` is how much of their story you've opened. */
  staff: Record<HelperId, { hires: number; met: boolean; on: boolean; wait: number; read: number }>;
  goals: { pins: Record<string, string> };
  story: { seen: Record<string, number>; clues: string[]; readClues: number };
  settings: { sound: boolean; calm: boolean };
  stats: {
    playTime: number; totalTime: number; bankedAway: number; longestBook: number;
    booksEver: number; away: boolean; reveal: Record<string, boolean>; lastSeen: number; startedAt: number;
  };
}
export type GameEvent =
  | { type: 'book'; story: string; worth: Num; index: number }
  | { type: 'ending'; id: string }
  | { type: 'pair'; id: string }
  | { type: 'clue'; id: string }
  | { type: 'reveal'; id: string }
  | { type: 'scene'; id: string; scene: number }
  | { type: 'curse'; id: string }
  | { type: 'set'; id: string }
  | { type: 'page'; id: string }
  | { type: 'knock'; want: string }
  | { type: 'returned'; want: string; who: number; ash: Num }
  | { type: 'runaway'; id: string } | { type: 'nextdoor'; ash: Num } | { type: 'post'; place: string; index: number; light: number }
  | { type: 'egg'; id: string } | { type: 'hatch'; id: string } | { type: 'grown'; id: string; stage: number } | { type: 'petclimb'; id: string; tier: number } | { type: 'nightpost'; index: number; ash: Num; light: number } | { type: 'petlevel'; id: string; level: number } | { type: 'blaze'; ash: Num }
  | { type: 'genre'; id: string; level: number; stays: boolean } | { type: 'together'; index: number } | { type: 'manager'; id: HelperId; level: number; part: number } | { type: 'crossed'; id: string } | { type: 'bloom'; times: number } | { type: 'friends'; id: string } | { type: 'haul'; buttons: number; ink: number; light: number; ash: Num }
  | { type: 'decree'; library: number; authority: number }
  | { type: 'floor'; n: number }
  | { type: 'autoburn'; ash: Num; times?: number };

/** `need` is settled when it's found, so one hatching never makes the others slower. `wrap` is a plant tucked round it, and its seconds left. */
export interface Egg { id: string; warm: number; need?: number; wrap?: { id: string; left: number } | null }
