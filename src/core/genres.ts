// Kinds of story: one to a library, each with its own rule, all of them learned for good.
import { GENRE, GENRES, GENRE_OF, LAST_GENRE, TOGETHER } from '../content/genres';
import type { Emit } from './engine';
import { gardenGift, inkLesson } from './garden';
import { onDesk } from './pets';
import { touch } from './rules';
import type { GameState, Piece } from './types';

export const genresOpen = (s: GameState) => s.shelves.burns >= 2;
export const TOP_GENRE = 100;
/** Books' worth of reading a level takes altogether. */
const SLOPE = 1.35, CURVE = 2.35;
export const genreXp = (level: number) => SLOPE * Math.max(0, level - 1) ** CURVE;
export const genreLevel = (s: GameState, id: string) => Math.min(TOP_GENRE, 1 + Math.floor(((s.genres.xp[id] ?? 0) / SLOPE) ** (1 / CURVE) + 1e-9));
export const genreFill = (s: GameState, id: string) => { const l = genreLevel(s, id), a = genreXp(l), b = genreXp(l + 1); return l >= TOP_GENRE ? 1 : Math.max(0, Math.min(1, ((s.genres.xp[id] ?? 0) - a) / (b - a))); };
export const genreStrength = (level: number) => 1 + 0.04 * (Math.min(50, level) - 1) + 0.01 * Math.max(0, level - 50);
/** The part of a rule that works in every library, once you know the genre well enough. */
export const STAYS: [number, number][] = [[5, 0.1], [10, 0.2], [25, 0.35], [50, 0.5]];
export const staysAt = (level: number) => STAYS.reduce((a, [l, k]) => (level >= l ? k : a), 0);
export const slowest = (s: GameState) => Math.min(...GENRES.map(g => genreLevel(s, g.id)));
/** How many of the shared rewards you have. */
export const togetherNow = (s: GameState) => TOGETHER.filter(t => slowest(s) >= t.level).length;
export const canBlend = (s: GameState) => genresOpen(s) && togetherNow(s) >= 2;
export const lastOpen = (s: GameState) => togetherNow(s) >= 4;
export const BLEND = 0.6, ALONE = 0.5, LAST_SHARE = 0.8;
/** The genre that has been left alone longest, which goes on working by itself. */
export function leftOpen(s: GameState): string | null {
  if (togetherNow(s) < 3 || s.genres.pick === 'last') return null;
  return GENRES.filter(g => g.id !== s.genres.pick && g.id !== s.genres.second).reduce<string | null>((a, g) => (a === null || (s.genres.at[g.id] ?? -1) < (s.genres.at[a] ?? -1) ? g.id : a), null);
}
/** How much of a genre's rule is working in this library: 1 is all of it. */
export function shareOf(s: GameState, id: string): number {
  const x = s.genres;
  if (id === 'last') return x.pick === 'last' ? 1 : 0;
  return Math.max(staysAt(genreLevel(s, id)), x.pick === id ? 1 : 0, x.second === id ? BLEND : 0, x.pick === 'last' ? LAST_SHARE : 0, leftOpen(s) === id ? ALONE : 0);
}
export const genrePower = (s: GameState, id: string) => shareOf(s, id) * genreStrength(genreLevel(s, id));
export function* genrePieces(s: GameState): Generator<Piece> {
  if (!genresOpen(s)) return;
  for (const g of [...GENRES, LAST_GENRE]) { const k = genrePower(s, g.id); if (k) yield* g.pieces(k); }
  if (togetherNow(s) >= 1) yield { kind: 'all', gain: 1 };
}
export function chooseGenre(s: GameState, id: string): boolean {
  const x = s.genres;
  if (s.phase !== 'shelving' || !genresOpen(s) || !GENRE[id] || (id === 'last' && !lastOpen(s))) return false;
  if (x.pick === id) { x.pick = x.second; x.second = ''; }
  else if (x.second === id) x.second = '';
  else if (!x.pick || !canBlend(s) || id === 'last' || x.pick === 'last') { x.pick = id; x.second = ''; }
  else if (!x.second) x.second = id;
  else { x.pick = x.second; x.second = id; }
  touch(s); return true;
}
/** Which genres this library's books come from. Empty means any. */
export const writing = (s: GameState): string[] => (genresOpen(s) && s.genres.pick && s.genres.pick !== 'last' ? [s.genres.pick, s.genres.second].filter(Boolean) : []);
/** Who on the desk enjoys this kind of story. They read along, and it's learned a quarter faster. */
export const fondOf = (s: GameState, id: string) => (onDesk(s) as string[]).some(p => GENRE[id]?.pet.includes(p));
export function learn(s: GameState, id: string, xp: number, emit: Emit, plain = false) {
  if (!GENRE[id] || !(xp > 0)) return;
  const was = genreLevel(s, id), had = togetherNow(s);
  s.genres.xp[id] = (s.genres.xp[id] ?? 0) + xp * (!plain && fondOf(s, id) ? 1.25 : 1);
  const now = genreLevel(s, id); if (now === was) return;
  touch(s); emit({ type: 'genre', id, level: now, stays: staysAt(now) > staysAt(was) });
  for (let i = had; i < togetherNow(s); i++) emit({ type: 'together', index: i });
}
/** A finished book teaches you its own kind, and deeper books teach more. */
export function genreBook(s: GameState, story: string, index: number, emit: Emit) {
  if (!genresOpen(s)) return;
  const xp = (1 + Math.min(30, index) / 10) * gardenGift(s, 'read'), id = GENRE_OF[story] ?? '';
  learn(s, id, xp * inkLesson(s, id), emit); if (s.genres.pick === 'last') learn(s, 'last', xp, emit);
}
/** Books finished before there were genres count too, as far as the save remembers them. */
export function readBefore(s: GameState) {
  for (const g of GENRES) s.genres.xp[g.id] = Math.min(genreXp(15), g.of.reduce((n, id) => n + (s.story.seen[id] ?? 0), 0));
}
