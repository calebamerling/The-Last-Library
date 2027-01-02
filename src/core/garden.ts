// The garden behind the library, where the pets live when they aren't on the desk. It runs on real time and looks after itself.
import { GIFT, PLANT, PLANTS, type Gift, type Plant } from '../content/garden';
import { GENRES } from '../content/genres';
import { FINDS, FRIENDS, HOME, HOMES, type Friends, type HomeId } from '../content/homes';
import type { PetId } from '../content/pets';
import { knownWords } from './charred';
import { worth, type Emit } from './engine';
import { ZERO } from './num';
import { growOutside, onDesk, petsMet } from './pets';
import { touch } from './rules';
import { deliver, townOpen } from './town';
import type { GameState, Piece } from './types';

export const GARDEN_FIRES = 6;
const HOUR = 3600, quiet: Emit = () => {};
export const gardenOpen = (s: GameState) => !!s.stats.reveal.garden;

// ---------- what grows ----------
/** Every word you've pulled from a fire grows by itself, and so does everything the pets have dug up. Once it's up, it stays. */
export const grows = (s: GameState, id: string) => !!PLANT[id] && (PLANT[id].of ? !!s.garden.known[id] : id in s.charred.words);
export const plantsKnown = (s: GameState) => PLANTS.filter(p => grows(s, p.id));
export const crossed = (s: GameState) => PLANTS.filter(p => p.of && s.garden.known[p.id]).length;
export const SHARE = [0.03, 0.06, 0.1, 0.18];
export const shareOfPlant = (s: GameState, id: string) => SHARE[PLANT[id].tier] * (1 + 0.2 * s.garden.pressed);
export const KEEPSAKE = 0.15;
/** What the garden gives, each kind added up. */
function shares(s: GameState): Partial<Record<Gift, number>> {
  const out: Partial<Record<Gift, number>> = {}; if (!gardenOpen(s)) return out;
  for (const p of plantsKnown(s)) out[p.gift] = (out[p.gift] ?? 0) + shareOfPlant(s, p.id);
  for (const f of FRIENDS) if (made(s, f)) out[f.gift] = (out[f.gift] ?? 0) + KEEPSAKE;
  return out;
}
export const gardenTotals = (s: GameState) => Object.entries(shares(s)) as [Gift, number][];
export function* gardenPieces(s: GameState): Generator<Piece> { for (const [g, v] of gardenTotals(s)) yield* GIFT[g].pieces(v); }
/** The two gifts that aren't rules of the desk. */
export const gardenGift = (s: GameState, gift: Gift) => 1 + 2 * (shares(s)[gift] ?? 0);

/** What they're digging for: the easiest thing whose two parents are already growing. */
export const hunting = (s: GameState): Plant | null => PLANTS.filter(p => p.of && !s.garden.known[p.id] && p.of.every(o => grows(s, o))).sort((a, b) => a.tier - b.tier)[0] ?? null;
export const everything = (s: GameState) => PLANTS.every(p => grows(s, p.id));
export const HUNT = [0, 12, 60, 200];
/** Hours of digging, counting everybody. Once it's all been found, they start on making it bloom. */
export const huntNeed = (s: GameState) => { const p = hunting(s); return p ? HUNT[p.tier] : everything(s) ? 300 * (1 + s.garden.pressed) : 0; };

// ---------- homes ----------
export const HOME_TOP = 10;
export const homeLevel = (s: GameState, id: HomeId) => s.garden.homes[id] ?? 0;
const built = (s: GameState) => HOMES.filter(h => homeLevel(s, h.id) > 0).length;
export const FIRST_COST = [5, 15, 40, 90, 160, 250];
export const homeCost = (s: GameState, id: HomeId) => { const l = homeLevel(s, id); return l >= HOME_TOP ? Infinity : l ? 20 * l * l : FIRST_COST[built(s)]; };
export const canHome = (s: GameState, id: HomeId) => gardenOpen(s) && !!HOME[id] && s.garden.buttons >= homeCost(s, id);
export function buildHome(s: GameState, id: HomeId): boolean {
  if (!canHome(s, id)) return false;
  s.garden.buttons -= homeCost(s, id); s.garden.homes[id] = homeLevel(s, id) + 1; return true;
}
export const roomIn = (s: GameState, id: HomeId) => { const l = homeLevel(s, id); return l ? (l >= 5 ? 3 : 2) : 0; };

// ---------- who's out there ----------
export const outside = (s: GameState): PetId[] => { if (!gardenOpen(s)) return []; const d = onDesk(s); return petsMet(s).map(p => p.id).filter(id => !d.includes(id)); };
export const TOGETHER = 24;
export const made = (s: GameState, f: Friends) => (s.garden.friends[f.id] ?? 0) >= TOGETHER;
/** Everybody finds their own place. Friends who haven't finished what they're making go first. */
export function living(s: GameState): Partial<Record<PetId, HomeId>> {
  const who = outside(s), at: Partial<Record<PetId, HomeId>> = {}, left = Object.fromEntries(HOMES.map(h => [h.id, roomIn(s, h.id)])) as Record<HomeId, number>;
  for (const f of [...FRIENDS].sort((a, b) => Number(made(s, a)) - Number(made(s, b)))) if (left[f.home] >= 2 && f.of.every(x => who.includes(x) && !at[x])) { for (const x of f.of) at[x] = f.home; left[f.home] -= 2; }
  for (const id of who) if (!at[id]) { const h = HOMES.filter(x => x.likes.includes(id) && left[x.id] > 0).sort((a, b) => homeLevel(s, b.id) - homeLevel(s, a.id))[0]; if (h) { at[id] = h.id; left[h.id]--; } }
  return at;
}
export const friendsNow = (s: GameState, at = living(s)) => FRIENDS.filter(f => f.of.every(x => at[x] === f.home));
/** How fast a pet digs and learns out here: faster in a home it likes, and faster again with a friend. */
export const pace = (s: GameState, id: PetId, at = living(s)) => (at[id] ? 1.5 + 0.25 * homeLevel(s, at[id]!) : 1) * (friendsNow(s, at).some(f => f.of.includes(id)) ? 1.25 : 1);
export const XP_HOUR = 0.6;
/** They take turns sitting on the eggs. */
export const sitters = (s: GameState) => 1 + 0.3 * outside(s).length;

// ---------- time ----------
export interface Haul { buttons: number; ink: number; light: number; ash: typeof ZERO }
export function gardenTick(s: GameState, seconds: number, emit: Emit = quiet) {
  if (!gardenOpen(s)) {
    if (s.shelves.burns < GARDEN_FIRES || knownWords(s).length < 2) return;
    s.stats.reveal.garden = true; touch(s); emit({ type: 'reveal', id: 'garden' });
  }
  const g = s.garden, haul: Haul = { buttons: 0, ink: 0, light: 0, ash: ZERO }; let left = Math.max(0, seconds) / HOUR;
  for (let guard = 0; left > 1e-9 && guard < 60; guard++) { // in steps, because making something can send people to another home
    const at = living(s), pals = friendsNow(s, at).filter(f => !made(s, f)); let dt = left;
    for (const f of pals) dt = Math.min(dt, Math.max(1e-6, TOGETHER - (g.friends[f.id] ?? 0)));
    left -= dt; let dug = 0;
    for (const id of outside(s)) { const n = pace(s, id, at) * dt; dug += n; growOutside(s, id, XP_HOUR * n, emit); bring(s, id, n, haul); }
    for (const f of pals) { g.friends[f.id] = (g.friends[f.id] ?? 0) + dt; if (TOGETHER - g.friends[f.id] < 1e-6) { g.friends[f.id] = TOGETHER; touch(s); emit({ type: 'friends', id: f.id }); } }
    dig(s, dug, emit);
  }
  pourSelf(s, seconds);
  if (seconds >= HOUR && haul.buttons) emit({ type: 'haul', ...haul });
}
function dig(s: GameState, hours: number, emit: Emit) {
  const g = s.garden;
  for (let guard = 0; hours > 0 && guard < 60; guard++) {
    const p = hunting(s), need = huntNeed(s); if (!need) return;
    if (g.hunt + hours < need) { g.hunt += hours; return; }
    hours -= need - g.hunt; g.hunt = 0; touch(s);
    if (p) { g.known[p.id] = true; emit({ type: 'crossed', id: p.id }); } else { g.pressed++; emit({ type: 'bloom', times: g.pressed }); }
  }
}
/** Something from the garden, about once an hour each. */
function bring(s: GameState, id: PetId, n: number, haul: Haul) {
  const g = s.garden, sum = (g.dug[id] ?? 0) + n, times = Math.floor(sum + 1e-9); g.dug[id] = Math.max(0, sum - times); if (!times) return;
  let what = FINDS[id], much = 0, got = times;
  if (what === 'ash' && s.phase !== 'writing' || what === 'light' && !townOpen(s)) what = 'buttons'; // nowhere to put it yet
  if (what === 'buttons') much = got = times * 3;
  else if (what === 'ink') { much = times * 4; fillInk(s, times); haul.ink += much; }
  else if (what === 'light') { much = times * 2 * (s.desk.books + 1); deliver(s, much, true); haul.light += much; }
  else { const a = worth(s).times(2 * times); s.desk.ash = s.desk.ash.plus(a); haul.ash = haul.ash.plus(a); }
  g.buttons += got; haul.buttons += got;
  g.notes = [{ id, what, n: much }, ...g.notes].slice(0, 6);
}

// ---------- ink ----------
/** A drop is a minute. It's the library's time, so it waits with you between fires. */
export const WELL = 3600, INK = 2, INK_MATCH = 3, DROPS = 4;
export const inkMatches = (s: GameState, id = s.garden.on) => s.genres.pick === id || s.genres.second === id || s.genres.pick === 'last';
export const inkSpeed = (s: GameState) => (s.garden.left > 0 ? (inkMatches(s) ? INK_MATCH : INK) : 1);
/** Every other bottle is the colour of what you're writing. The rest go round all six. */
function fillInk(s: GameState, times: number) {
  const g = s.garden, mine = INK_IDS.find(i => i === s.genres.pick);
  for (let i = 0; i < Math.min(times, 1000); i++) { const id = mine && g.brought % 2 ? mine : INK_IDS[(mine ? g.brought >> 1 : g.brought) % INK_IDS.length]; g.brought++; g.ink[id] = (g.ink[id] ?? 0) + DROPS; }
}
export const INK_IDS = GENRES.filter(g => g.id !== 'last').map(g => g.id);
/** The ink that would go in next: the colour of the library, or the fullest if it hasn't got one. */
export const nextInk = (s: GameState): string | null => {
  const full = INK_IDS.filter(i => (s.garden.ink[i] ?? 0) >= 1).sort((a, b) => s.garden.ink[b] - s.garden.ink[a]), fits = full.filter(i => inkMatches(s, i));
  return fits[0] ?? (INK_IDS.includes(s.genres.pick) ? null : full[0] ?? null);
};
function pourSelf(s: GameState, seconds: number) {
  const g = s.garden; if (s.phase !== 'writing' || g.left > 30) return;
  const id = nextInk(s); if (!id) return;
  const n = Math.min(Math.floor(g.ink[id]), Math.max(4, Math.ceil(Math.min(WELL - 60, seconds) / 60))); g.ink[id] -= n; g.left = (g.on === id ? g.left : 0) + n * 60; g.on = id;
}
/** The matching ink teaches its kind twice as fast. */
export const inkLesson = (s: GameState, genre: string) => (s.garden.left > 0 && s.garden.on === genre ? 2 : 1);

// ---------- from before ----------
/** Until January 2027 the garden was beds you looked after. Everything found in it still stands, and the work that went in comes back as buttons. */
export function gardenBefore(s: GameState) {
  const g = s.garden as GameState['garden'] & { plots?: unknown; raised?: unknown; talk?: unknown; dull?: unknown };
  if (gardenOpen(s)) g.buttons += 5 + 4 * crossed(s) + 40 * g.pressed;
  delete g.plots; delete g.raised; delete g.talk; delete g.dull;
}
