// What the night train taught you. Every power stays on, and some of them bring out more in each other.
import { ENDING } from '../content/endings';
import { CAT_MOODS, DUOS, KNACK, RUNAWAYS, type PowerId } from '../content/rail';
import { HOUSES } from '../content/town';
import { roll } from './charred';
import type { Emit } from './engine';
import { ZERO, type Num } from './num';
import { crabBooks } from './pets';
import { specialOf, touch } from './rules';
import type { GameState, Piece, ShelfSlot } from './types';

export const has = (s: GameState, id: PowerId) => s.rail.powers.includes(id);
export const duo = (s: GameState, id: string) => { const d = DUOS.find(x => x.id === id)!; return has(s, d.of[0]) && has(s, d.of[1]); };
export const duos = (s: GameState) => DUOS.filter(d => duo(s, d.id));

// Two Desks
export const deskTwoPace = (s: GameState) => (duo(s, 'busy') ? 1.5 : 1);
// Twin Fire
export const HALF_EVERY = 5;
export const canHalf = (s: GameState) => has(s, 'twin_fire') && s.phase === 'writing' && s.desk.books - Math.max(s.desk.halved, s.desk.kept) >= HALF_EVERY;
// The Fireproof Shelf
export const fireproofed = (s: GameState) => has(s, 'fireproof');
export const fireproofBooks = (s: GameState) => (has(s, 'fireproof') ? (duo(s, 'asbestos') ? 10 : 6) : 0) + crabBooks(s);
// The Slow Burn
export function slowPay(s: GameState, worth: Num) {
  if (!has(s, 'slow_burn')) return;
  const sh = s.shelves, w = worth.times(0.6); sh.ash = sh.ash.plus(w); sh.eraAsh = sh.eraAsh.plus(w); sh.totalAsh = sh.totalAsh.plus(w);
}
// Books That Write Books
export const helpfulBooks = (s: GameState) => (has(s, 'self_writing') ? 1 + (duo(s, 'kindling') ? 0.08 : 0.05) * s.desk.books : 1);
export const smallBooks = (s: GameState) => (has(s, 'self_writing') && s.desk.books ? 0.35 * Math.log2(1 + s.desk.clock / 180) : 0);
// The Phoenix Book
export const rises = (s: GameState, id: string) => s.rail.rises[id] ?? 0;
export const phoenixStrength = (s: GameState, id: string) => (has(s, 'phoenix') && s.rail.phoenix === id ? 1 + 0.45 * (duo(s, 'copybird') ? 1.5 : 1) * Math.log2(1 + rises(s, id)) : 1);
export function phoenixBurns(s: GameState, books: number, times = 1) {
  const id = s.rail.phoenix;
  if (has(s, 'phoenix') && id && s.shelves.owned[id] && books >= 5) { s.rail.rises[id] = rises(s, id) + times * (duo(s, 'ashes') ? 2 : 1); touch(s); }
}
// The Cat
export const catSlot = (s: GameState) => (has(s, 'cat') && s.shelves.slots[s.rail.cat.slot] ? s.rail.cat.slot : -1);
export const catOn = (s: GameState, slot: ShelfSlot) => { const i = catSlot(s); return i >= 0 && s.shelves.slots[i] === slot; };
export const CAT_WARMTH = 1.8;
export function catSettles(s: GameState) {
  if (!has(s, 'cat')) return;
  const full = s.shelves.slots.flatMap((x, i) => (x ? [i] : []));
  s.rail.cat = { slot: full.length ? full[roll(s, 301, full.length)] : 0, mood: roll(s, 302, CAT_MOODS.length), tempted: false }; touch(s);
}
/** A finished book, put down casually nearby. It works once in each library. */
export const canTempt = (s: GameState) => s.phase === 'writing' && catSlot(s) >= 0 && !s.rail.cat.tempted && s.desk.books > 0;
export function tempt(s: GameState): boolean {
  if (!canTempt(s)) return false;
  const c = s.rail.cat, full = s.shelves.slots.flatMap((x, i) => (x ? [i] : []));
  c.slot = full[(full.indexOf(c.slot) + 1) % full.length]; c.mood = (c.mood + 1) % CAT_MOODS.length; c.tempted = true; touch(s);
  return true;
}
// Runaway Characters
export const RUN_EVERY = 6;
export const runawayRoom = (s: GameState) => (duo(s, 'chase') ? 5 : 4);
export function bookLetsOut(s: GameState, story: string, emit: Emit) {
  if (!has(s, 'runaways') || ++s.rail.run < RUN_EVERY) return;
  const here = s.rail.runaways, rest = Object.keys(RUNAWAYS).filter(id => s.shelves.owned[id] && !here.includes(id)), id = here.includes(story) ? rest[roll(s, 400 + here.length, Math.max(1, rest.length))] : story;
  s.rail.run = 0;
  if (!id || !RUNAWAYS[id] || here.length >= runawayRoom(s)) return;
  here.push(id); touch(s); emit({ type: 'runaway', id });
}
export function dismiss(s: GameState, id: string): boolean { const r = s.rail; if (!r.runaways.includes(id)) return false; r.runaways = r.runaways.filter(x => x !== id); touch(s); return true; }
// The Blank Book, the phoenix and the library next door are all filled by choosing a story
export type Seat = 'phoenix' | 'blank' | 'next0' | 'next1';
export const seatOpen = (s: GameState, seat: Seat) => s.phase === 'shelving' && has(s, seat === 'phoenix' ? 'phoenix' : seat === 'blank' ? 'blank' : 'understudy_library');
const onShelf = (s: GameState) => s.shelves.slots.flatMap(x => (x ? [x.a, ...(x.b ? [x.b] : [])] : []));
export function seatChoices(s: GameState, seat: Seat): string[] {
  const own = Object.keys(s.shelves.owned).filter(id => ENDING[id]), up = onShelf(s);
  if (seat === 'phoenix') return own;
  if (seat === 'blank') return own.filter(id => up.includes(id));
  return own.filter(id => !up.includes(id) && s.rail.next[seat === 'next0' ? 1 : 0] !== id);
}
export const seated = (s: GameState, seat: Seat): string | null => (seat === 'phoenix' ? s.rail.phoenix : seat === 'blank' ? s.rail.blank : s.rail.next[seat === 'next0' ? 0 : 1]) || null;
export function sit(s: GameState, seat: Seat, id: string): boolean {
  if (!seatOpen(s, seat) || (id && !seatChoices(s, seat).includes(id))) return false;
  if (seat === 'phoenix') s.rail.phoenix = id; else if (seat === 'blank') s.rail.blank = id; else s.rail.next[seat === 'next0' ? 0 : 1] = id;
  touch(s); return true;
}
export const blankCopy = (s: GameState): string | null => (has(s, 'blank') && s.rail.blank && onShelf(s).includes(s.rail.blank) ? s.rail.blank : null);

// The Understudy Library
export const nextDoorWait = (s: GameState) => (duo(s, 'matinee') ? 480 : 720);
/** What it sends each time, as a share of your best fire since the last Forget. A story on your own shelf can't be in two places. */
export function nextDoorShare(s: GameState): number {
  const up = onShelf(s), [a, b] = s.rail.next.map(id => (id && s.shelves.owned[id] && !up.includes(id) ? id : '')), ed = (id: string) => (id ? s.shelves.owned[id].edition : 0);
  return (0.2 + 0.09 * (ed(a) + ed(b))) * (a && b && specialOf({ a, b }) ? 1.5 : 1) * (duo(s, 'cast') ? 1 + 0.25 * s.rail.runaways.length : 1);
}
export function powersTick(s: GameState, emit: Emit) {
  if (!has(s, 'understudy_library')) return;
  const r = s.rail, now = s.stats.totalTime, wait = nextDoorWait(s);
  if (!r.nextAt || r.nextAt > now + wait) { r.nextAt = now + wait; return; }
  if (now < r.nextAt) return;
  const n = Math.floor((now - r.nextAt) / wait) + 1, sh = s.shelves, ash = sh.bestBurn.times(nextDoorShare(s) * n).floor();
  r.nextAt += n * wait;
  if (ash.lte(ZERO)) return;
  sh.ash = sh.ash.plus(ash); sh.eraAsh = sh.eraAsh.plus(ash); sh.totalAsh = sh.totalAsh.plus(ash);
  emit({ type: 'nextdoor', ash });
}
/** Rules from powers that don't depend on a place on the shelf. */
export function* powerPieces(s: GameState): Generator<Piece> {
  if (catSlot(s) >= 0) yield CAT_MOODS[s.rail.cat.mood % CAT_MOODS.length].piece;
  if (has(s, 'runaways')) for (const id of s.rail.runaways.slice(0, runawayRoom(s))) if (HOUSES[id]) yield* KNACK[HOUSES[id].likes].pieces;
}
