// Creatures: how they're found, how they grow, and the few things they do that aren't ordinary rules.
import { PET, PETS, crabCarry, type PetId } from '../content/pets';
import { wrapRate } from '../content/garden';
import { NIGHT_POST, fusionOf } from '../content/fusions';
import { PET_FLOOR } from '../content/floors';
import { petsWait } from './below';
import { roll } from './charred';
import { sitters } from './garden';
import { thickness, worth, written, type Emit } from './engine';
import { N, ZERO, type Num } from './num';
import { has, fireproofed } from './powers';
import { rulesOf, specialOf, touch } from './rules';
import { deliver } from './town';
import type { Egg, GameState, Piece } from './types';

export const PET_FIRES = 3, EMBERS = 3;                // fires before they appear, and fires to hatch the phoenix
const HOUR = 3600;
export const WARM = [0.05, 3, 8, 14, 20, 26, 32, 38, 44, 50].map(h => h * HOUR); // how long each egg takes, one after another
export const TOP = 50, STAGES_AT = [1, 10, 20], CLIMB_AT = [30, 40, 50]; // bigger, grown, and one rarity after another
/** Experience needed to reach a level. */
export const xpFor = (level: number) => 30 * ((level - 1) / 9) ** 2.15;
/** What each creature's own thing is worth to it, and what an hour on the desk is worth to any of them. */
export const FOOD: Record<PetId, number> = { mouse: 0.35, crab: 3.5, moth: 1, octopus: 0.3, worm: 1, snail: 4, fox: 1.4, owl: 3, toad: 0.8, phoenix: 10 };
/** Things that come in hundreds: the first of each library count most, so it goes by the square root. */
const MANY: Partial<Record<PetId, true>> = { mouse: true, moth: true, octopus: true, worm: true, fox: true, toad: true };
const HOURLY = 2;
const TIMES = 5;

export const petsOpen = (s: GameState) => !!s.stats.reveal.pets;
export const petMet = (s: GameState, id: string) => (PET[id] ? s.pets.met[id] : undefined);
export const petsMet = (s: GameState) => PETS.filter(p => s.pets.met[p.id]);
export const petEgg = (s: GameState, id: string) => s.pets.eggs.find(e => e.id === id);
export const petLevel = (s: GameState, id: string) => { const x = petMet(s, id)?.xp ?? 0; return Math.max(1, Math.min(TOP, Math.floor(1 + 9 * (x / 30) ** (1 / 2.15) + 1e-9))); };
export const stageOf = (s: GameState, id: string) => STAGES_AT.filter(n => petLevel(s, id) >= n).length;
/** How far along it is from the last step to `to`, or to its next level. */
/** The same, in numbers to read: what this level has so far, and what it takes. Shown a hundred times larger, so early levels aren't fractions. */
export const levelXp = (s: GameState, id: string) => { const l = petLevel(s, id), from = xpFor(l), need = Math.max(1, Math.round((xpFor(l + 1) - from) * 100)); return { has: Math.max(0, Math.min(need - 1, Math.floor(((petMet(s, id)?.xp ?? 0) - from) * 100 + 1e-6))), need }; };
export const levelPart = (s: GameState, id: string, to = petLevel(s, id) + 1, from = to === petLevel(s, id) + 1 ? petLevel(s, id) : 1) => Math.max(0, Math.min(1, ((petMet(s, id)?.xp ?? 0) - xpFor(from)) / (xpFor(to) - xpFor(from))));
export const climbs = (s: GameState, id: string) => Math.min(3 - PET[id].tier, CLIMB_AT.filter(n => petLevel(s, id) >= n).length);
export const tierOf = (s: GameState, id: string) => PET[id].tier + climbs(s, id);
/** 0.5 when it hatches, 1 when it's grown, and a little more for every level after. */
export const petPower = (s: GameState, id: string) => { const l = petLevel(s, id); return l <= 10 ? 0.5 + (l - 1) / 36 : l <= 20 ? 0.75 + (l - 10) / 40 : 1 + 0.015 * (l - 20); };
export const twisted = (s: GameState, id: string) => tierOf(s, id) >= 2;
// ---------- two in one body ----------
export const FUSE_LEVEL = 20, SHARED = 0.8;              // both must be grown, and each half is a little less than a whole
export const fusingOpen = (s: GameState) => s.rail.trips > 0;
/** Who this one shares a body with, if anybody. */
export const mateOf = (s: GameState, id: string): string | null => { const b = s.pets.bonds.find(x => x.includes(id)); return b && petMet(s, b[0]) && petMet(s, b[1]) ? (b[0] === id ? b[1] : b[0]) : null; };
export const bondOf = (s: GameState, id: string): [string, string] | null => (mateOf(s, id) ? s.pets.bonds.find(x => x.includes(id))! : null);
/** Places on the desk: one to begin with, and another once you know three creatures, and then six. */
export const PLACES_AT = [0, 3, 6];
export const places = (s: GameState) => PLACES_AT.filter(n => petsMet(s).length >= n).length + (s.below.done >= PET_FLOOR ? 1 : 0);
/** Who has a place, longest-sitting first. Two in one body only need one. */
export const seats = (s: GameState): string[] => [s.pets.out, ...s.pets.more].filter(x => petMet(s, x));
const sit = (s: GameState, l: string[]) => { s.pets.out = l[0] ?? ''; s.pets.more = l.slice(1); touch(s); };
/** Everybody on the desk, with both halves of anyone who's two. */
export function onDesk(s: GameState): PetId[] {
  if (petsWait(s)) return [];
  return seats(s).flatMap(id => { const m = mateOf(s, id); return m ? [id, m] : [id]; }) as PetId[];
}
export const canFuse = (s: GameState, a: string, b: string) => fusingOpen(s) && s.phase === 'shelving' && a !== b && [a, b].every(x => petMet(s, x) && petLevel(s, x) >= FUSE_LEVEL && !mateOf(s, x));
export function fuse(s: GameState, a: string, b: string): boolean {
  if (!canFuse(s, a, b)) return false;
  const t = s.pets, f = fusionOf(a, b);
  t.bonds = [...t.bonds.filter(x => !x.includes(a) && !x.includes(b)), [a, b]]; if (f && !t.made.includes(f.id)) t.made.push(f.id);
  sit(s, [...new Set(seats(s).map(x => (x === b ? a : x)))]); return true;
}
export function part(s: GameState, id: string): boolean {
  if (s.phase !== 'shelving' || !mateOf(s, id)) return false;
  s.pets.bonds = s.pets.bonds.filter(x => !x.includes(id)); touch(s); return true;
}
/** The third ability wakes when both halves are Rare. */
export const awake = (s: GameState, a: string, b: string) => tierOf(s, a) >= 2 && tierOf(s, b) >= 2;
export function third(s: GameState, id: string): boolean {
  if (petsWait(s)) return false;
  return seats(s).some(a => { const b = mateOf(s, a); return !!b && fusionOf(a, b)?.id === id && awake(s, a, b); });
}
export const strengthOf = (s: GameState, id: string) => petPower(s, id) * (mateOf(s, id) ? SHARED : 1);
/** How strong a creature is right now: nothing at all, unless it's on the desk. */
const out = (s: GameState, id: PetId) => (onDesk(s).includes(id) ? strengthOf(s, id) : 0);

// ---------- what they do ----------
export function* petPieces(s: GameState): Generator<Piece> {
  for (const id of onDesk(s)) { yield* PET[id].pieces(strengthOf(s, id)); if (twisted(s, id)) yield* PET[id].twist.pieces; }
  if (third(s, 'lantern') && s.desk.kept) yield { kind: 'all', gain: 0.08 * Math.min(6, s.desk.kept) };
}
export const tasteStrength = (id: string, story: string) => (PET[id].loves.includes(story) ? 0.75 : 0.5);
/** The stories eaten by whoever's on the desk, which they go on obeying. */
export function* petTastes(s: GameState): Generator<{ story: string; strength: number }> {
  for (const id of onDesk(s)) { const t = petMet(s, id)?.taste; if (t && s.shelves.owned[t]) yield { story: t, strength: tasteStrength(id, t) * (mateOf(s, id) ? SHARED : 1) }; }
}
export const mouseSkill = (s: GameState) => 0.5 * out(s, 'mouse');
export const mothLight = (s: GameState) => 0.35 * out(s, 'moth');
export const inkHands = (s: GameState) => 4 * out(s, 'octopus');
export const crabBooks = (s: GameState) => { const p = out(s, 'crab'); return p ? crabCarry(p) : 0; };
/** The ash that comes out with the books. */
export const carriedAsh = (s: GameState, books: number) => Math.max(fireproofed(s) ? 0.25 : 0, Math.min(0.5, 0.08 * Math.min(books, crabBooks(s)) * Math.max(1, out(s, 'crab'))));
export const stamped = (s: GameState) => 1 + 0.3 * out(s, 'toad');
/** Every fifth book is lunch, and the one after is worth the wait. */
export function wormShare(s: GameState): number {
  const p = out(s, 'worm'); if (!p) return 1;
  if (s.stats.away && third(s, 'professor')) return 1.5;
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
  const all = t.hoard.times(blazeGain(s)).floor(); t.hoard = N(0); t.fires = 0; t.blazes++; if (third(s, 'sunmoth')) t.sun = s.shelves.burns;
  return all;
}

// ---------- finding them ----------
/** How close this library is to bringing each creature, if it burned now. 1 is close enough. */
const CALL: Record<PetId, (s: GameState, n: number) => number> = {
  mouse: (s, n) => (s.desk.clock <= 300 ? n / 4 : 0),
  crab: (_s, n) => n / 12,
  moth: (s, n) => (s.desk.placed && !s.desk.candleMoves ? n / 4 : 0),
  octopus: s => s.desk.presses / 150,
  worm: s => Math.max(s.desk.thickest / 3, Math.min(0.9, thickness(s) / 3)), // a long one that's still open makes the flame flicker
  snail: s => s.desk.clock / 18000,
  fox: (s, n) => (s.pets.litAt > 0 && s.stats.totalTime - s.pets.litAt <= 600 ? n / 4 : 0),
  owl: s => (s.desk.slept ? (s.desk.candle || s.desk.wander ? 0.8 : 1) : 0),
  toad: (s, n) => (s.shelves.slots.some(x => x && specialOf(x)) ? n / 10 : 0),
  phoenix: (s, n) => (petsMet(s).filter(p => p.id !== 'phoenix').length >= 4 && s.shelves.slots.every(x => !x) ? n / 5 : 0),
};
export const calls = (s: GameState, id: PetId) => { const n = written(s); return n < 1 ? Math.min(0.5, CALL[id](s, n)) : Math.min(1, CALL[id](s, n)); };
/** There's room for three eggs by the candle, all warming at once. The phoenix's stays in the ashes, so it's never in the way. */
export const NEST = 3;
export const nest = (s: GameState) => s.pets.eggs.filter(e => e.id !== 'phoenix' && PET[e.id]);
export const nestFull = (s: GameState) => nest(s).length >= NEST;
/** What the next egg would take: each one you find is slower than the last, hatched or not. */
export const warmFor = (s: GameState, before = nest(s).length) => WARM[Math.min(WARM.length - 1, petsMet(s).filter(p => p.id !== 'phoenix').length + before)];
export const eggNeed = (s: GameState, e: Egg) => e.need ?? warmFor(s, nest(s).indexOf(e));
const missing = (s: GameState) => PETS.filter(p => !petMet(s, p.id) && !petEgg(s, p.id));
export const NEAR = 0.75;
/** The creature the fire is leaning towards: one you haven't got, and nearly or completely earned. */
export function leaning(s: GameState): { id: PetId; ready: boolean } | null {
  if (!petsOpen(s) || s.phase !== 'writing' || nestFull(s)) return null;
  const sure = earned(s); if (sure) return { id: sure, ready: true };
  let best: PetId | null = null, top = 0;
  for (const p of missing(s)) { const c = calls(s, p.id); if (c >= NEAR && c > top) { best = p.id; top = c; } }
  return best && { id: best, ready: false };
}
/** Whose egg this fire will leave. If you've earned several, the rarest, and then whichever you've overdone the most. */
function earned(s: GameState): PetId | null {
  const n = written(s), over = (p: { id: PetId }) => CALL[p.id](s, n);
  return missing(s).filter(p => calls(s, p.id) >= 1).sort((a, b) => b.tier - a.tier || over(b) - over(a))[0]?.id ?? null;
}
/** Luck, in parts of 200. It gets better with every fire that leaves nothing. */
const luck = (s: GameState) => Math.min(40, 2 + s.pets.dry);
function byLuck(s: GameState): PetId | null {
  if (roll(s, 501, 200) >= luck(s)) return null;
  const pool = missing(s).filter(p => p.id !== 'phoenix' || petsMet(s).length >= 2).flatMap(p => Array<PetId>([8, 4, 2, 1][p.tier]).fill(p.id));
  return pool.length ? pool[roll(s, 502, pool.length)] : null;
}
/** A fire you light yourself is worth up to a tenth of the egg's whole wait. Five books make a proper fire. */
export const FIRE_WARMTH = 0.1;
export interface PetFire { found: PetId | null; blaze: Num; warmed: { id: string; by: number }[] }
/** What the creatures make of a fire. Only ones you light yourself leave anything in the ashes. */
export function petsAtFire(s: GameState, ash: Num, auto: boolean, emit: Emit): PetFire {
  const t = s.pets; let found: PetId | null = null; const warmed: PetFire['warmed'] = [];
  if (!auto) {
    t.lit++;
    const first = !petsOpen(s) && s.shelves.burns >= PET_FIRES;
    nourish(s, 'phoenix', Math.min(1, written(s) / 5), emit); nourish(s, 'snail', (Math.min(24 * HOUR, s.desk.clock) / HOUR) ** 1.3, emit);
    for (const e of [...t.eggs]) if (e.id === 'phoenix' && ++e.warm >= EMBERS) hatch(s, e.id, emit);
    for (const e of nest(s)) { const need = e.need = eggNeed(s, e), was = e.warm; e.warm = Math.max(was, Math.min(need - 1, was + need * FIRE_WARMTH * Math.min(1, written(s) / 5))); warmed.push({ id: e.id, by: e.warm - was }); } // it waits for the next library to come out
    if ((petsOpen(s) || first) && !nestFull(s)) {
      found = earned(s) ?? (first ? (['mouse', 'crab', 'moth'] as const)[roll(s, 503, 3)] : byLuck(s));
      if (found) { t.eggs.push(found === 'phoenix' ? { id: found, warm: 0 } : { id: found, warm: 0, need: warmFor(s) }); t.dry = 0; emit({ type: 'egg', id: found }); } else if (missing(s).length) t.dry++;
    }
    if (first) { s.stats.reveal.pets = true; emit({ type: 'reveal', id: 'pets' }); }
    t.litAt = s.stats.totalTime;
  }
  const blaze = phoenixSaves(s, ash, auto), sh = s.shelves;
  if (blaze.gt(0)) { sh.ash = sh.ash.plus(blaze); sh.eraAsh = sh.eraAsh.plus(blaze); sh.totalAsh = sh.totalAsh.plus(blaze); if (!auto) emit({ type: 'blaze', ash: blaze }); }
  return { found, blaze, warmed };
}

// ---------- raising them ----------
/** Whoever is on the desk grows, if this is its kind of thing. */
export function nourish(s: GameState, id: PetId, amount: number, emit: Emit) {
  if (!(amount > 0)) return;
  if (MANY[id]) { const f = s.desk.fed, was = f[id] ?? 0; f[id] = was + amount; amount = Math.sqrt(f[id]!) - Math.sqrt(was); }
  if (onDesk(s).includes(id)) for (const x of [id, mateOf(s, id)]) if (x) gain(s, x, amount * FOOD[id], emit); // two in one body grow from either's
}
/** What they learn in the garden. */
export const growOutside = (s: GameState, id: PetId, xp: number, emit: Emit) => gain(s, id, xp, emit);
function gain(s: GameState, id: string, xp: number, emit: Emit) {
  const m = petMet(s, id); if (!m) return;
  const was = petLevel(s, id), st = stageOf(s, id), up = climbs(s, id);
  m.xp = Math.min(xpFor(TOP) + 1, m.xp + xp); const now = petLevel(s, id); if (now === was) return;
  touch(s); emit({ type: 'petlevel', id, level: now });
  if (stageOf(s, id) > st) emit({ type: 'grown', id, stage: stageOf(s, id) });
  if (climbs(s, id) > up) emit({ type: 'petclimb', id, tier: tierOf(s, id) });
}
/** Smoke wyrm: a meal, and then a very quick exit. */
export function freshRush(s: GameState) { if (third(s, 'smokeworm')) { const d = s.desk; d.sprintExtra = Math.max(d.sprintExtra, d.clock + 45 - rulesOf(s).sprintFor); } }
/** Sun moth: the library after a blaze. */
export const sunlit = (s: GameState) => (s.pets.sun > 0 && s.pets.sun === s.shelves.burns && third(s, 'sunmoth') ? 1.2 : 1);
/** Night post: something on the mat after a night away. */
export function nightPost(s: GameState, real: number, emit: Emit) {
  if (real < 6 * HOUR || s.phase !== 'writing' || !third(s, 'post')) return;
  const light = Math.round(20 * (1 + s.desk.books) ** 1.2), ash = worth(s).times(4); s.desk.ash = s.desk.ash.plus(ash); deliver(s, light, true);
  emit({ type: 'nightpost', index: s.pets.letters++ % NIGHT_POST.length, ash, light });
}
/** Hand the worm the newest book. Its ash goes with it. */
export const snack = (s: GameState) => (s.phase === 'writing' && onDesk(s).includes('worm') ? s.desk.last : null);
export function feedBook(s: GameState, emit: Emit): boolean {
  const b = snack(s); if (!b) return false;
  s.desk.ash = s.desk.ash.minus(b.worth).max(0); s.desk.last = null; nourish(s, 'worm', b.size, emit); freshRush(s); return true;
}
function hatch(s: GameState, id: string, emit: Emit) {
  const t = s.pets; t.eggs = t.eggs.filter(e => e.id !== id);
  if (!PET[id] || t.met[id]) return;
  t.met[id] = { xp: 0, taste: '' }; if (!petMet(s, t.out)) t.out = id;
  touch(s); emit({ type: 'hatch', id });
}
/** Time keeps the egg warm and raises whoever's on the desk. */
export function petTime(s: GameState, dt: number, emit: Emit) {
  for (const x of onDesk(s)) gain(s, x, HOURLY * dt / HOUR, emit);
  const l = nest(s); for (const e of l) e.need = eggNeed(s, e);
  const sit = sitters(s);
  for (const e of l) {
    const w = e.wrap; e.warm += dt * sit; if (w) { e.warm += Math.min(dt, w.left) * (wrapRate(w.id) - 1); if ((w.left -= dt) <= 1e-9) e.wrap = null; }
    if (e.warm >= e.need!) hatch(s, e.id, emit);
  }
}
/** A free place can be filled whenever you like. Changing who has one waits until you're between libraries. */
export const canSwap = (s: GameState) => s.phase === 'shelving' || seats(s).length < places(s);
/** Who'd have to get down to make room: whoever's been up there longest. */
export const makesWay = (s: GameState) => (seats(s).length >= places(s) ? seats(s)[0] : null);
export function sendHome(s: GameState, id: string): boolean {
  const l = seats(s); if (s.phase !== 'shelving' || !l.includes(id)) return false;
  sit(s, l.filter(x => x !== id)); return true;
}
export function bringOut(s: GameState, id: string): boolean {
  if (!canSwap(s) || !petMet(s, id) || (onDesk(s) as string[]).includes(id)) return false;
  const l = seats(s); sit(s, [...(makesWay(s) ? l.slice(1) : l), id]); return true;
}
export const canFeed = (s: GameState, id: string) => s.phase === 'shelving' && !!petMet(s, id) && stageOf(s, id) >= 3;
export const menuFor = (s: GameState, id: string) => Object.keys(s.shelves.owned).filter(x => s.shelves.owned[x].edition >= 5).sort((a, b) => tasteStrength(id, b) - tasteStrength(id, a));
export function feed(s: GameState, id: string, story: string): boolean {
  if (!canFeed(s, id) || (story && !menuFor(s, id).includes(story))) return false;
  s.pets.met[id].taste = story; touch(s); return true;
}
