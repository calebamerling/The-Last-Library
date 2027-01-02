// The Deep Stacks: how you go down, and what you bring back up.
import { DEPTH, PLACE_FLOOR, STORY_FLOOR, floorAt, goalFor, type Floor } from '../content/floors';
import { touch } from './rules';
import type { GameState, Piece } from './types';

/** The stairs are found after the second train. */
export const BELOW_TRIPS = 2;
export const belowOpen = (s: GameState) => s.rail.trips >= BELOW_TRIPS || s.below.done > 0;
/** The floor you'd go down to next. */
export const nextFloor = (s: GameState): Floor => floorAt(s.below.done + 1);
/** The floor whose rule this library is under, if it's under one. */
export const floorNow = (s: GameState): Floor | null => (s.below.on === 1 ? nextFloor(s) : null);
/** Fix what the next floor asks for, if that hasn't been done, so it never climbs while you're working on it. */
export function settleFloor(s: GameState) { const b = s.below; if (belowOpen(s) && !b.goal) { b.goal = goalFor(nextFloor(s), b.most); b.at = s.stats.totalTime; } }
/** Books it asks for. Each day it's left it asks for a little less, so nobody's ever stuck. */
export function floorGoal(s: GameState): number {
  const b = s.below; if (!b.goal) return goalFor(nextFloor(s), b.most);
  return Math.max(DEPTH.least, Math.ceil(b.goal * DEPTH.wait ** Math.floor((s.stats.totalTime - b.at) / 86400)));
}
/** Once a library has started down there, the Author's decree doesn't reach it. */
export const wentDown = (s: GameState) => s.below.on > 0;
export function* belowPieces(s: GameState): Generator<Piece> {
  for (let n = 1; n <= s.below.done; n++) yield* floorAt(n).gift.pieces;
  const f = floorNow(s); if (f) yield* f.pieces;
}
/** Pets that won't take the stairs wait at the top. */
export const petsWait = (s: GameState) => !!floorNow(s)?.pieces.some(p => p.kind === 'noPets');
export const storiesBelow = (s: GameState) => s.below.done >= STORY_FLOOR;
export const extraPlace = (s: GameState) => (s.below.done >= PLACE_FLOOR ? 1 : 0);
/** Say that the next library is to be written down there, or that it isn't after all. */
export function planFloor(s: GameState, go = !s.below.next): boolean {
  if (!belowOpen(s) || (s.below.on === 1 && go)) return false;
  settleFloor(s); s.below.next = go; return true;
}
/** Give up on a floor. The library goes on as an ordinary one, and nothing's lost. */
export function comeUp(s: GameState): boolean {
  if (s.below.on !== 1) return false;
  s.below.on = 2; s.below.next = false; touch(s); return true;
}
