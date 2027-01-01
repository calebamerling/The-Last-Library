import { ENDING } from '../content/endings';
import { PAIR_BY_KEY, pairKey, type SpecialPair } from '../content/pairs';
import type { GameState, Piece, ShelfSlot } from './types';

export const MAX_EDITION = 5;
export const editionStrength = (e: number) => 1 + 0.2 * (Math.max(1, Math.min(MAX_EDITION, e)) - 1);
export const bindShare = (s: GameState) => (s.shelves.tree.s3 ? 0.75 : 0.6);
export const specialOf = (slot: ShelfSlot): SpecialPair | undefined => (slot.b ? PAIR_BY_KEY[pairKey(slot.a, slot.b)] : undefined);

/** Strength of one ending where it sits on the shelf. */
export function strengthIn(s: GameState, slot: ShelfSlot, id: string): number {
  const e = editionStrength(s.shelves.owned[id]?.edition ?? 1);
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
}
const blank = (): Rules => ({
  survivors: 0, pressPush: 0, still: 0, stillDelay: 20, fixed: false, grow: 0, dim: 1, glowFor: 0, glowGain: 0,
  dark: 0, darkLit: 1, bookSurvives: 0, sprintFor: 0, sprint: 0, sprintAfter: 1, manual: 0, hoard: 0, oneKind: 0,
  lampPerHour: 0, lamp: 0, second: false, ghost: 0, longBook: false, darkGrow: 0, sprintExtends: 0, awayFull: 0,
  burst: 0, burstWait: 15, lampStill: 0, darkPrice: 1, recruit: 0,
});
function add(r: Rules, p: Piece, s: number) {
  switch (p.kind) {
    case 'survivors': r.survivors = Math.min(0.9, r.survivors + p.share * s); break;
    case 'pressPush': r.pressPush += p.seconds * s; break;
    case 'stillness': r.still += p.gain * s; r.stillDelay = p.delay; break;
    case 'candleFixed': r.fixed = true; break;
    case 'candleGrow': r.grow += p.gain * s; break;
    case 'candleDim': r.dim *= p.factor; break;
    case 'afterglow': r.glowFor = p.seconds; r.glowGain += p.gain * s; break;
    case 'darkness': r.dark += p.gain * s; r.darkLit *= p.lit; break;
    case 'bookSurvives': r.bookSurvives += p.gain * s; break;
    case 'sprint': r.sprintFor = p.seconds; r.sprint += p.gain * s; r.sprintAfter *= p.after; break;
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
  }
}
const cache = new WeakMap<GameState, { key: string; rules: Rules }>();
export function rulesOf(s: GameState): Rules {
  let key = s.shelves.tree.s3 ? 'g' : '-';
  for (const sl of s.shelves.slots) if (sl) key += `|${sl.a}${s.shelves.owned[sl.a]?.edition ?? 1},${sl.b ?? ''}${sl.b ? s.shelves.owned[sl.b]?.edition ?? 1 : ''}`;
  const hit = cache.get(s);
  if (hit && hit.key === key) return hit.rules;
  const r = blank();
  for (const slot of s.shelves.slots) {
    if (!slot) continue;
    for (const id of [slot.a, slot.b]) {
      const e = id ? ENDING[id] : undefined; // unknown IDs (from a newer version) are kept but do nothing
      if (e) for (const p of e.pieces) add(r, p, strengthIn(s, slot, e.id));
    }
    for (const p of specialOf(slot)?.pieces ?? []) add(r, p, 1);
  }
  cache.set(s, { key, rules: r });
  return r;
}
