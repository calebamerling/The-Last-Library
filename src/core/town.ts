// The street outside. Finished books go out to be read, and the readers pay in lamplight.
import { BUILDING, BUILDINGS, HOUSES, NEIGHBOURS, STORY_GAIN } from '../content/town';
import { GENRE } from '../content/genres';
import { gardenGift } from './garden';
import { genresOpen } from './genres';
import { placeAt } from '../content/rail';
import type { Emit } from './engine';
import { stamped } from './pets';
import { touch } from './rules';
import type { GameState, Piece } from './types';

export const PLOTS = 8, MAX_LEVEL = 10, TOWN_FIRES = 5;
/** `first` is the price of the first building, and `next` of each one after it. `up` and `steeper` price the levels. */
export const TOWN = { first: 30, next: 2.4, up: 40, steeper: 2.1 };

export const townOpen = (s: GameState) => !!s.stats.reveal.town;
export function townTick(s: GameState, emit: Emit) {
  if (townOpen(s) || s.shelves.burns < TOWN_FIRES) return;
  s.stats.reveal.town = true; s.town.light += TOWN.first; // enough for the first building, so there's something to do straight away
  emit({ type: 'reveal', id: 'town' });
}
/** A book pays its own number in lamplight: the further into a library it comes, the more people want to read it. */
export function deliver(s: GameState, light: number, again = false) {
  if (!townOpen(s) || !(light > 0)) return;
  if (!again) light *= stamped(s) * gardenGift(s, 'light');
  s.town.light = Math.min(1e300, s.town.light + light); s.town.total = Math.min(1e300, s.town.total + light);
}

export const plotOf = (s: GameState, id: string) => s.town.plots.indexOf(id);
export const levelOf = (s: GameState, id: string) => (plotOf(s, id) < 0 ? 0 : Math.max(1, Math.min(MAX_LEVEL, Math.floor(s.town.levels[id] ?? 1))));
export const townLevels = (s: GameState) => BUILDINGS.reduce((n, b) => n + levelOf(s, b.id), 0);
export const unbuilt = (s: GameState) => BUILDINGS.filter(b => plotOf(s, b.id) < 0);
/** The stories whose houses stand behind a plot: the first place on the shelf is the first plot, and so on. */
export function storiesAt(s: GameState, plot: number): string[] {
  const out: string[] = [];
  s.shelves.slots.forEach((x, i) => { if (x && i % PLOTS === plot) for (const id of [x.a, x.b]) if (id && HOUSES[id]) out.push(id); });
  return out;
}
export interface Mood { gain: number; say: string; from: string; story: boolean }
/** Everything that makes a building better or worse for standing on this plot. */
export function moods(s: GameState, id: string, plot = plotOf(s, id)): Mood[] {
  const out: Mood[] = [];
  for (const p of [plot - 1, plot + 1]) {
    const other = s.town.plots[p], n = other && NEIGHBOURS.find(x => x.of.includes(id as never) && x.of.includes(other as never) && other !== id);
    if (n) out.push({ gain: n.gain, say: n.say, from: other, story: false });
  }
  const land = placeAt(s.rail.trips);
  if (plot >= 0 && land.suits(id, plot, s.town.plots)) out.push({ gain: land.gain, say: land.say, from: 'land', story: false });
  for (const st of storiesAt(s, plot)) if (HOUSES[st].likes === id) out.push({ gain: STORY_GAIN, say: HOUSES[st].see, from: st, story: true });
  const kind = genresOpen(s) ? [s.genres.pick, s.genres.second].find(g => GENRE[g]?.building === id) : '';
  if (kind) out.push({ gain: GENRE_GAIN, say: `Everybody here is reading ${GENRE[kind].title.toLowerCase()}`, from: 'genre', story: false });
  return out;
}
const GENRE_GAIN = 0.15;
export const spirits = (s: GameState, id: string) => moods(s, id).reduce((a, m) => a + m.gain, 1);
export function townPieces(s: GameState): Piece[] {
  return s.town.plots.flatMap(id => (id && BUILDING[id] ? BUILDING[id].pieces(levelOf(s, id) * spirits(s, id)) : []));
}

/** Word gets about: every town charges more than the last. */
const dearer = (s: GameState) => 4 ** Math.min(6, s.rail.trips);
export const buildCost = (s: GameState) => Math.round(dearer(s) * TOWN.first * TOWN.next ** s.town.plots.filter(Boolean).length);
export const upCost = (s: GameState, id: string) => Math.round(dearer(s) * TOWN.up * TOWN.steeper ** (levelOf(s, id) - 1));
export const canBuild = (s: GameState, id: string, plot: number) => townOpen(s) && !!BUILDING[id] && plotOf(s, id) < 0 && plot >= 0 && plot < PLOTS && !s.town.plots[plot] && s.town.light >= buildCost(s);
export function build(s: GameState, id: string, plot: number): boolean {
  if (!canBuild(s, id, plot)) return false;
  s.town.light -= buildCost(s);
  while (s.town.plots.length < PLOTS) s.town.plots.push(null);
  s.town.plots[plot] = id; s.town.levels[id] = 1; touch(s);
  return true;
}
export const canRaise = (s: GameState, id: string) => plotOf(s, id) >= 0 && levelOf(s, id) < MAX_LEVEL && s.town.light >= upCost(s, id);
export function raise(s: GameState, id: string): boolean {
  if (!canRaise(s, id)) return false;
  s.town.light -= upCost(s, id); s.town.levels[id] = levelOf(s, id) + 1; touch(s);
  return true;
}
/** Like the shelf, the street can only be rearranged between libraries. Two buildings swap places. */
export function moveBuilding(s: GameState, from: number, to: number): boolean {
  const p = s.town.plots;
  if (s.phase !== 'shelving' || from === to || !p[from] || !(to >= 0 && to < PLOTS)) return false;
  while (p.length < PLOTS) p.push(null);
  [p[from], p[to]] = [p[to], p[from]]; touch(s);
  return true;
}
/** Changes once at every fire and once at every opening, so the page knows when to fold and unfold. */
export const edition = (s: GameState) => s.shelves.burns * 2 + (s.phase === 'writing' ? 1 : 0);
