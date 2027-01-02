import { CURSE } from '../content/curses';
import { ENDING } from '../content/endings';
import { SETS } from '../content/sets';
import { CLAUSE, AUTHOR_TREE } from '../content/author';
import { PAIR_BY_KEY, pairKey, type SpecialPair } from '../content/pairs';
import { charredPieces } from './charred';
import { CAT_WARMTH, blankCopy, catOn, duo, phoenixStrength, powerPieces } from './powers';
import { gardenPieces } from './garden';
import { managerPieces } from './managers';
import { belowPieces, wentDown } from './below';
import { genrePieces } from './genres';
import { petPieces, petTastes } from './pets';
import { townPieces } from './town';
import type { GameState, HelperId, Piece, ShelfSlot } from './types';

export const MAX_EDITION = 5;
export const editionStrength = (e: number, s?: GameState) => 1 + (s?.wing.tree.b4 ? 0.35 : 0.2) * (Math.max(1, Math.min(MAX_EDITION, e)) - 1);
export const bindShare = (s: GameState) => Math.min(1, (s.wing.tree.b1 ? 1 : s.shelves.tree.s3 ? 0.75 : 0.6) + 0.02 * Object.keys(s.wing.beaten).length);
export const setDone = (s: GameState, of: string[]) => of.every(id => (s.shelves.owned[id]?.edition ?? 0) >= 2);
export const specialOf = (slot: ShelfSlot): SpecialPair | undefined => (slot.b ? PAIR_BY_KEY[pairKey(slot.a, slot.b)] : undefined);

/** A story somebody borrowed and brought back is a little stronger, for good. */
export const storyStrength = (s: GameState, id: string, edition = s.shelves.owned[id]?.edition ?? 1) => editionStrength(edition, s) * (id in s.readers.notes ? 1.1 : 1) * phoenixStrength(s, id);
/** Strength of one ending where it sits on the shelf. */
export function strengthIn(s: GameState, slot: ShelfSlot, id: string): number {
  const e = storyStrength(s, id) * (catOn(s, slot) ? CAT_WARMTH : 1);
  return slot.b && !specialOf(slot) ? e * bindShare(s) : e;
}

/** All active pieces, folded into one plain record the engine reads. */
export interface Rules {
  survivors: number; pressPush: number;
  still: number; stillDelay: number;
  fixed: boolean; grow: number; dim: number;
  glowFor: number; glowGain: number;
  dark: number; darkLit: number;
  bookSurvives: number;
  sprintFor: number; sprint: number; sprintAfter: number;
  manual: number; hoard: number; oneKind: number;
  lampPerHour: number; lamp: number;
  second: boolean; ghost: number; longBook: boolean; darkGrow: number; sprintExtends: number;
  awayFull: number; burst: number; burstWait: number; lampStill: number; darkPrice: number; recruit: number;
  all: number; who: Record<HelperId, number>; prices: number; ash: number; length: number; bright: number;
  noCandle: boolean; noPress: boolean; noStaff: boolean; oneShelf: boolean; blind: boolean; rot: number;
  away: number; here: number; balance: number; crowd: number; patience: number; ashSpeed: number; staffBoost: number;
  curseFeed: number; thicker: number; empty: number; tide: number; collector: number; headstart: number; amplify: number; tens: number;
  echo: number; lastWords: number; toll: number; tollEvery: number;
  haunt: number; waves: number; forms: number; nextTo: number; twist: number; spell: number;
  cap: number; depth: number;
}
const blank = (): Rules => ({
  survivors: 0, pressPush: 0, still: 0, stillDelay: 20, fixed: false, grow: 0, dim: 1, glowFor: 0, glowGain: 0,
  dark: 0, darkLit: 1, bookSurvives: 0, sprintFor: 0, sprint: 0, sprintAfter: 1, manual: 0, hoard: 0, oneKind: 0,
  lampPerHour: 0, lamp: 0, second: false, ghost: 0, longBook: false, darkGrow: 0, sprintExtends: 0, awayFull: 0,
  burst: 0, burstWait: 15, lampStill: 0, darkPrice: 1, recruit: 0,
  all: 1, who: { quill: 1, typesetter: 1, scribe: 1, binder: 1 }, prices: 1, ash: 1, length: 1, bright: 0,
  noCandle: false, noPress: false, noStaff: false, oneShelf: false, blind: false, rot: 0,
  away: 1, here: 1, balance: 0, crowd: 0, patience: 0, ashSpeed: 0, staffBoost: 0, curseFeed: 0, thicker: 0, empty: 0, tide: 0, collector: 0, headstart: 0, amplify: 0, tens: 0,
  echo: 0, lastWords: 0, toll: 0, tollEvery: 25,
  haunt: 0, waves: 0, forms: 0, nextTo: 0, twist: 0, spell: 0, cap: 0, depth: 0,
});
function add(r: Rules, p: Piece, s: number) {
  switch (p.kind) {
    case 'survivors': r.survivors = Math.min(0.9, r.survivors + p.share * s); break;
    case 'pressPush': r.pressPush += p.seconds * s; break;
    case 'stillness': r.still += p.gain * s; r.stillDelay = p.delay; break;
    case 'candleFixed': r.fixed = true; break;
    case 'candleGrow': r.grow += p.gain * s; break;
    case 'candleDim': r.dim *= p.factor; break;
    case 'afterglow': r.glowFor = Math.max(r.glowFor, p.seconds); r.glowGain += p.gain * s; break;
    case 'darkness': r.dark += p.gain * s; r.darkLit *= p.lit; break;
    case 'bookSurvives': r.bookSurvives += p.gain * s; break;
    case 'sprint': r.sprintFor = Math.max(r.sprintFor, p.seconds); r.sprint += p.gain * s; r.sprintAfter *= p.after; break;
    case 'manualClose': r.manual += p.gain * s; break;
    case 'hoard': r.hoard += p.gain * s; break;
    case 'oneKind': r.oneKind += p.share * s; break;
    case 'lamp': r.lampPerHour += p.perHour * s; r.lamp += p.gain * s; break;
    case 'secondCandle': r.second = true; break;
    case 'ghostHand': r.ghost = p.perSecond; break;
    case 'longBook': r.longBook = true; break;
    case 'darkDeepens': r.darkGrow += p.gain * s; break;
    case 'sprintExtends': r.sprintExtends = p.seconds; break;
    case 'awayFull': r.awayFull = p.hours; break;
    case 'moveBurst': r.burst = p.seconds; r.burstWait = p.cooldown; break;
    case 'lampStill': r.lampStill = p.rate; break;
    case 'darkPrices': r.darkPrice = p.factor; break;
    case 'recruit': r.recruit = p.presses; break;
    case 'all': r.all *= 1 + p.gain * s; break;
    case 'who': r.who[p.who] *= p.factor > 1 ? 1 + (p.factor - 1) * s : p.factor; break;
    case 'prices': r.prices *= p.factor ** s; break;
    case 'ash': r.ash *= 1 + p.gain * s; break;
    case 'length': r.length *= p.factor; break;
    case 'bright': r.bright += p.gain * s; break;
    case 'noCandle': r.noCandle = true; break;
    case 'noPress': r.noPress = true; break;
    case 'noStaff': r.noStaff = true; break;
    case 'oneShelf': r.oneShelf = true; break;
    case 'blind': r.blind = true; break;
    case 'rot': r.rot += p.perSecond; break;
    case 'awayBoost': r.away += p.gain * s; r.here *= p.here; break;
    case 'balance': r.balance += p.gain * s; break;
    case 'crowd': r.crowd += p.gain * s; break;
    case 'patience': r.patience += p.gain * s; break;
    case 'ashSpeed': r.ashSpeed += p.gain * s; break;
    case 'staffBoost': r.staffBoost += p.gain * s; break;
    case 'curseFeed': r.curseFeed += p.gain * s; break;
    case 'thicker': r.thicker += p.share * s; break;
    case 'emptySlots': r.empty += p.gain * s; break;
    case 'tide': r.tide += p.gain * s; break;
    case 'collector': r.collector += p.gain * s; break;
    case 'headstart': r.headstart += Math.round(p.books * s); break;
    case 'amplify': r.amplify += p.gain * s; break;
    case 'echo': r.echo = Math.min(0.9, r.echo + p.share); break;
    case 'lastWords': r.lastWords += p.gain; break;
    case 'toll': r.toll += p.seconds; r.tollEvery = p.every; break;
    case 'haunt': r.haunt += p.gain; break;
    case 'waves': r.waves += p.gain; break;
    case 'forms': r.forms += p.gain; break;
    case 'nextTo': r.nextTo += p.share; break;
    case 'twist': r.twist += p.gain; break;
    case 'spell': r.spell += p.gain; break;
    case 'cap': r.cap = Math.min(r.cap || Infinity, p.most); break;
    case 'depth': r.depth += p.gain * s; break;
    case 'tens': r.tens += p.gain * s; break;
  }
}
/** Everything outside the shelf that brings rules: curses, their prizes, story sets, and the Author's decree. */
function* otherPieces(s: GameState): Generator<Piece> {
  for (const id of s.wing.open) yield* CURSE[id]?.pieces ?? [];
  for (const id of Object.keys(s.wing.beaten)) yield* CURSE[id]?.prize ?? [];
  if (s.characters.forgets) for (const st of SETS) if (setDone(s, st.of)) yield* st.prize;
  yield* charredPieces(s); yield* townPieces(s); yield* powerPieces(s); yield* petPieces(s); yield* genrePieces(s); yield* gardenPieces(s); yield* managerPieces(s); yield* belowPieces(s);
  if (s.author.ended) {
    if (!wentDown(s)) for (const id of s.author.decree) yield* CLAUSE[id]?.pieces ?? [];
    for (const n of AUTHOR_TREE) { const lv = s.author.tree[n.id] ?? 0; if (lv) yield* n.pieces(lv); }
  }
}
const cache = new WeakMap<GameState, Rules>();
/** Call after changing anything that brings rules: shelf, editions, trees, curses, prizes, decree. */
export const touch = (s: GameState) => void cache.delete(s);
export function rulesOf(s: GameState): Rules {
  const hit = cache.get(s);
  if (hit) return hit;
  const r = blank();
  for (const p of otherPieces(s)) add(r, p, 1);
  const slots = r.oneShelf ? s.shelves.slots.slice(0, 1) : s.shelves.slots;
  // Amplifiers first, because they change the strength of everything else on the shelf.
  const isAmp = (id?: string) => !!id && !!ENDING[id]?.pieces.some(p => p.kind === 'amplify');
  for (const slot of slots) if (slot) {
    for (const id of [slot.a, slot.b]) if (isAmp(id)) for (const p of ENDING[id!].pieces) add(r, p, strengthIn(s, slot, id!));
    for (const p of specialOf(slot)?.pieces ?? []) if (p.kind === 'amplify') add(r, p, 1);
  }
  for (const slot of slots) {
    if (!slot) continue;
    for (const id of [slot.a, slot.b]) {
      const e = id && !isAmp(id) ? ENDING[id] : undefined; // unknown IDs (from a newer version) are kept but do nothing
      if (e) for (const p of e.pieces) add(r, p, strengthIn(s, slot, e.id) * (1 + r.amplify));
    }
    for (const p of specialOf(slot)?.pieces ?? []) if (p.kind !== 'amplify') add(r, p, 1);
  }
  const copy = blankCopy(s), from = copy && slots.find(x => x && (x.a === copy || x.b === copy)); // the copy is as strong as the story is where it stands
  if (copy && from) for (const p of ENDING[copy]?.pieces ?? []) if (p.kind !== 'amplify') add(r, p, strengthIn(s, from, copy) * (1 + r.amplify) * (duo(s, 'loaf') && !catOn(s, from) ? CAT_WARMTH : 1));
  for (const ate of petTastes(s)) for (const p of ENDING[ate.story]?.pieces ?? []) if (p.kind !== 'amplify') add(r, p, ate.strength);
  if (s.wing.open.length && s.wing.tree.b3) r.all *= 1.5 ** s.wing.open.length;
  if (s.below.on === 1) r.headstart = 0; // every floor starts from an empty desk
  cache.set(s, r);
  return r;
}
