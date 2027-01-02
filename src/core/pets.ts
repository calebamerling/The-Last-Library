// Creatures: how they're found, how they grow, and the few things they do that aren't ordinary rules.
import { PET, PETS, crabCarry, type PetId } from '../content/pets';
import { roll } from './charred';
import { written, type Emit } from './engine';
import { N, ZERO, type Num } from './num';
import { has } from './powers';
import { specialOf, touch } from './rules';
import type { GameState, Piece } from './types';

export const PET_FIRES = 3, EMBERS = 3;                // fires before they appear, and fires to hatch the phoenix
const HOUR = 3600;
export const WARM = [0.05, 3, 8, 14, 20, 26, 32, 38, 44, 50].map(h => h * HOUR); // how long each egg takes, one after another
export const GROW = [0, 6 * HOUR, 30 * HOUR];           // time spent beside you
export const DEEDS = [4, 12, 30];                       // fires of its own kind, for each rarity it climbs
const TIMES = 5;

export const petsOpen = (s: GameState) => !!s.stats.reveal.pets;
export const petMet = (s: GameState, id: string) => (PET[id] ? s.pets.met[id] : undefined);
export const petsMet = (s: GameState) => PETS.filter(p => s.pets.met[p.id]);
export const petEgg = (s: GameState, id: string) => s.pets.eggs.find(e => e.id === id);
export const stageOf = (s: GameState, id: string) => GROW.filter(n => (petMet(s, id)?.age ?? 0) >= n).length;
export const climbs = (s: GameState, id: string) => Math.min(3 - PET[id].tier, DEEDS.filter(n => (petMet(s, id)?.deeds ?? 0) >= n).length);
export const tierOf = (s: GameState, id: string) => PET[id].tier + climbs(s, id);
export const petPower = (s: GameState, id: string) => (stageOf(s, id) + 1) / 4 * (1 + 0.15 * climbs(s, id));
export const twisted = (s: GameState, id: string) => tierOf(s, id) >= 2;
/** How strong the creature on the desk is, if it's this one. */
const out = (s: GameState, id: PetId) => (s.pets.out === id && petMet(s, id) ? petPower(s, id) : 0);

// ---------- what they do ----------
export function* petPieces(s: GameState): Generator<Piece> {
  const id = s.pets.out; if (!petMet(s, id)) return;
  yield* PET[id].pieces(petPower(s, id));
  if (twisted(s, id)) yield* PET[id].twist.pieces;
}
export const tasteStrength = (id: string, story: string) => (PET[id].loves.includes(story) ? 0.75 : 0.5);
/** The story the creature on the desk has eaten, which it goes on obeying. */
export function petTaste(s: GameState): { story: string; strength: number } | null {
  const id = s.pets.out, t = petMet(s, id)?.taste;
  return t && s.shelves.owned[t] ? { story: t, strength: tasteStrength(id, t) } : null;
}
export const mouseSkill = (s: GameState) => 0.5 * out(s, 'mouse');
export const mothLight = (s: GameState) => 0.35 * out(s, 'moth');
export const inkHands = (s: GameState) => 4 * out(s, 'octopus');
export const crabBooks = (s: GameState) => { const p = out(s, 'crab'); return p ? crabCarry(p) : 0; };
export const stamped = (s: GameState) => 1 + 0.3 * out(s, 'toad');
/** Every fifth book is lunch, and the one after is worth the wait. */
export function wormShare(s: GameState): number {
  const p = out(s, 'worm'); if (!p) return 1;
  const n = (s.pets.bites = (s.pets.bites + 1) % TIMES);
  return n === TIMES - 1 ? 0 : n === 0 ? 2 + p : 1;
}
export const blazeAt = (s: GameState) => (has(s, 'phoenix') ? 4 : TIMES);
const blazeGain = (s: GameState) => 1.5 + 0.05 * Math.min(20, s.pets.blazes);
function phoenixSaves(s: GameState, ash: Num, auto: boolean): Num {
  const p = out(s, 'phoenix'), t = s.pets; if (!p) return ZERO;
  const more = ash.times(0.2 * p);
  if (auto) return more.times(1.25).floor(); // fires it isn't shown don't count, but it does its best
  t.hoard = t.hoard.plus(more); t.fires++;
  if (t.fires < blazeAt(s)) return ZERO;
  const all = t.hoard.times(blazeGain(s)).floor(); t.hoard = N(0); t.fires = 0; t.blazes++;
  return all;
}

// ---------- finding them ----------
/** How close this library is to bringing each creature, if it burned now. 1 is close enough. */
const CALL: Record<PetId, (s: GameState, n: number) => number> = {
  mouse: (s, n) => (s.desk.clock <= 300 ? n / 4 : 0),
  crab: (_s, n) => n / 12,
  moth: (s, n) => (s.desk.placed && !s.desk.candleMoves ? n / 4 : 0),
  octopus: s => s.desk.presses / 150,
  worm: s => s.desk.thickest / 3,
  snail: s => s.desk.clock / 18000,
  fox: (s, n) => (s.pets.litAt > 0 && s.stats.totalTime - s.pets.litAt <= 600 ? n / 4 : 0),
  owl: s => (s.desk.slept ? (s.desk.candle || s.desk.wander ? 0.8 : 1) : 0),
  toad: (s, n) => (s.shelves.slots.some(x => x && specialOf(x)) ? n / 10 : 0),
  phoenix: (s, n) => (petsMet(s).filter(p => p.id !== 'phoenix').length >= 4 && s.shelves.slots.every(x => !x) ? n / 5 : 0),
};
export const calls = (s: GameState, id: PetId) => { const n = written(s); return n < 3 ? Math.min(0.5, CALL[id](s, n)) : Math.min(1, CALL[id](s, n)); };
/** There's only room for one egg by the candle. The phoenix's stays in the ashes, so it's never in the way. */
export const nestFull = (s: GameState) => s.pets.eggs.some(e => e.id !== 'phoenix');
export const warmFor = (s: GameState) => WARM[Math.min(WARM.length - 1, petsMet(s).filter(p => p.id !== 'phoenix').length)];
const missing = (s: GameState) => PETS.filter(p => !petMet(s, p.id) && !petEgg(s, p.id));
export const NEAR = 0.75;
/** The creature the fire is leaning towards: one you haven't got, and nearly or completely earned. */
export function leaning(s: GameState): { id: PetId; ready: boolean } | null {
  if (!petsOpen(s) || s.phase !== 'writing' || nestFull(s)) return null;
  let best: PetId | null = null, top = 0;
  for (const p of missing(s)) { const c = calls(s, p.id); if (c >= NEAR && c > top) { best = p.id; top = c; } }
  return best && { id: best, ready: top >= 1 };
}
/** Luck, in parts of 200. It gets better with every fire that leaves nothing. */
const luck = (s: GameState) => Math.min(40, 2 + s.pets.dry);
function byLuck(s: GameState): PetId | null {
  if (roll(s, 501, 200) >= luck(s)) return null;
  const pool = missing(s).filter(p => p.id !== 'phoenix' || petsMet(s).length >= 2).flatMap(p => Array<PetId>([8, 4, 2, 1][p.tier]).fill(p.id));
  return pool.length ? pool[roll(s, 502, pool.length)] : null;
}
export interface PetFire { found: PetId | null; blaze: Num }
/** What the creatures make of a fire. Only ones you light yourself leave anything in the ashes. */
export function petsAtFire(s: GameState, ash: Num, auto: boolean, emit: Emit): PetFire {
  const t = s.pets; let found: PetId | null = null;
  if (!auto) {
    t.lit++;
    const first = !petsOpen(s) && s.shelves.burns >= PET_FIRES;
    const own = petMet(s, t.out) ? (t.out as PetId) : null;
    if (own && calls(s, own) >= 1) { const was = climbs(s, own); t.met[own].deeds++; if (climbs(s, own) > was) { touch(s); emit({ type: 'petclimb', id: own, tier: tierOf(s, own) }); } }
    for (const e of [...t.eggs]) if (e.id === 'phoenix' && ++e.warm >= EMBERS) hatch(s, e.id, emit);
    if ((petsOpen(s) || first) && !nestFull(s)) {
      found = missing(s).find(p => calls(s, p.id) >= 1)?.id ?? (first ? (['mouse', 'crab', 'moth'] as const)[roll(s, 503, 3)] : byLuck(s));
      if (found) { t.eggs.push({ id: found, warm: 0 }); t.dry = 0; emit({ type: 'egg', id: found }); } else if (missing(s).length) t.dry++;
    }
    if (first) { s.stats.reveal.pets = true; emit({ type: 'reveal', id: 'pets' }); }
    t.litAt = s.stats.totalTime;
  }
  const blaze = phoenixSaves(s, ash, auto), sh = s.shelves;
  if (blaze.gt(0)) { sh.ash = sh.ash.plus(blaze); sh.eraAsh = sh.eraAsh.plus(blaze); sh.totalAsh = sh.totalAsh.plus(blaze); if (!auto) emit({ type: 'blaze', ash: blaze }); }
  return { found, blaze };
}

// ---------- raising them ----------
function hatch(s: GameState, id: string, emit: Emit) {
  const t = s.pets; t.eggs = t.eggs.filter(e => e.id !== id);
  if (!PET[id] || t.met[id]) return;
  t.met[id] = { age: 0, deeds: 0, taste: '' }; if (!petMet(s, t.out)) t.out = id;
  touch(s); emit({ type: 'hatch', id });
}
/** Time keeps the egg warm and raises whoever's on the desk. */
export function petTime(s: GameState, dt: number, emit: Emit) {
  const t = s.pets, m = petMet(s, t.out);
  if (m) { const was = stageOf(s, t.out); m.age += dt; if (stageOf(s, t.out) > was) { touch(s); emit({ type: 'grown', id: t.out, stage: stageOf(s, t.out) }); } }
  const e = t.eggs.find(x => x.id !== 'phoenix'); if (e && (e.warm += dt) >= warmFor(s)) hatch(s, e.id, emit);
}
export const canSwap = (s: GameState) => s.phase === 'shelving' || !petMet(s, s.pets.out);
export function bringOut(s: GameState, id: string): boolean {
  if (!canSwap(s) || !petMet(s, id) || s.pets.out === id) return false;
  s.pets.out = id; touch(s); return true;
}
export const canFeed = (s: GameState, id: string) => s.phase === 'shelving' && !!petMet(s, id) && stageOf(s, id) >= 3;
export const menuFor = (s: GameState, id: string) => Object.keys(s.shelves.owned).filter(x => s.shelves.owned[x].edition >= 5).sort((a, b) => tasteStrength(id, b) - tasteStrength(id, a));
export function feed(s: GameState, id: string, story: string): boolean {
  if (!canFeed(s, id) || (story && !menuFor(s, id).includes(story))) return false;
  s.pets.met[id].taste = story; touch(s); return true;
}
