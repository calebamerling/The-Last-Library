// The ink garden behind the library. It runs on real time, whether or not anybody's there, and nothing in it ever dies.
import { CROSS, GIFT, PLANT, PLANTS, crossKey, type Gift } from '../content/garden';
import { GENRE } from '../content/genres';
import { knownWords } from './charred';
import type { Emit } from './engine';
import { touch } from './rules';
import type { GameState, Piece } from './types';

export const WIDE = 3, GARDEN_FIRES = 6;
const quiet: Emit = () => {};
export const gardenOpen = (s: GameState) => !!s.stats.reveal.garden;
/** What you can plant: every word you've pulled from a fire, and everything you've crossed. */
export const canGrow = (s: GameState, id: string) => !!PLANT[id] && (PLANT[id].of ? !!s.garden.known[id] : id in s.charred.words);
export const plantsKnown = (s: GameState) => PLANTS.filter(p => canGrow(s, p.id));
export const crossed = (s: GameState) => PLANTS.filter(p => p.of && s.garden.known[p.id]).length;
/** The garden gets another row as you find things: at 3 crossed plants, and at 9. */
export const ROWS = [0, 3, 9];
export const plotCount = (s: GameState) => WIDE * ROWS.filter(n => crossed(s) >= n).length;
export const nextRow = (s: GameState) => ROWS.find(n => crossed(s) < n);
export const growTime = (s: GameState, id: string) => (PLANT[id].minutes * 60) / (1 + 0.15 * s.garden.pressed);
/** A picked plant keeps its roots, so it comes back in half the time. */
export const needOf = (s: GameState, p: { id: string; picked: boolean }) => growTime(s, p.id) * (p.picked ? 0.5 : 1);
export const SHARE = [0.04, 0.08, 0.14, 0.25], DROPS = [1, 3, 8, 24];
export const shareOfPlant = (s: GameState, id: string) => SHARE[PLANT[id].tier] * (1 + 0.2 * s.garden.pressed);
const standing = (s: GameState) => (gardenOpen(s) ? s.garden.plots.filter(p => p && p.ready && PLANT[p.id]) as { id: string }[] : []);
export function* gardenPieces(s: GameState): Generator<Piece> { for (const p of standing(s)) yield* GIFT[PLANT[p.id].gift].pieces(shareOfPlant(s, p.id)); }
/** The two gifts that aren't rules of the desk. */
export const gardenGift = (s: GameState, gift: Gift) => 1 + standing(s).reduce((n, p) => n + (PLANT[p.id].gift === gift ? 2 * shareOfPlant(s, p.id) : 0), 0);

// ---------- neighbours ----------
export interface Talk { a: number; b: number; key: string; makes: string | null; have: number; need: number; dull: boolean }
const TALK = [180, 600, 3000, 7200];
/** Every pair standing side by side, fully grown, and what's going on between them. */
export function talks(s: GameState): Talk[] {
  const g = s.garden, out: Talk[] = [], n = plotCount(s);
  for (let i = 0; i < n; i++) for (const j of [(i + 1) % WIDE ? i + 1 : -1, i + WIDE]) {
    const a = g.plots[i], b = j > 0 && j < n ? g.plots[j] : null;
    if (!a?.ready || !b?.ready || a.id === b.id) continue;
    const key = crossKey(a.id, b.id), makes = CROSS[key] ?? null;
    if (makes && g.known[makes]) continue;
    out.push({ a: i, b: j, key, makes, have: g.talk[key] ?? 0, need: TALK[makes ? PLANT[makes].tier : 0], dull: !!g.dull[key] });
  }
  return out;
}
export const isDull = (s: GameState, a: string, b: string) => !!s.garden.dull[crossKey(a, b)];

// ---------- time ----------
export function gardenTick(s: GameState, seconds: number, emit: Emit = quiet) {
  if (!gardenOpen(s)) {
    if (s.shelves.burns < GARDEN_FIRES || knownWords(s).length < 2) return;
    s.stats.reveal.garden = true; emit({ type: 'reveal', id: 'garden' });
  }
  const g = s.garden; let left = seconds; fit(s);
  for (let guard = 0; left > 1e-6 && guard < 400; guard++) {
    const growing = g.plots.filter(p => p && !p.ready && PLANT[p.id]) as NonNullable<(typeof g.plots)[0]>[], pairs = talks(s).filter(t => !t.dull);
    let dt = left;
    for (const p of growing) dt = Math.min(dt, Math.max(1e-6, needOf(s, p) - p.grown));
    for (const t of pairs) dt = Math.min(dt, Math.max(1e-6, t.need - t.have));
    left -= dt;
    for (const p of growing) if ((p.grown += dt) >= needOf(s, p) - 1e-6) { p.ready = true; g.raised[p.id] = true; touch(s); if (!p.picked) emit({ type: 'grew', id: p.id }); }
    for (const key of new Set(pairs.map(t => t.key))) {
      const t = pairs.find(q => q.key === key)!; g.talk[key] = t.have + dt;
      if (g.talk[key] < t.need - 1e-6) continue;
      delete g.talk[key];
      if (t.makes) { const was = plotCount(s); g.known[t.makes] = true; fit(s); emit({ type: 'crossed', id: t.makes, row: plotCount(s) > was }); } else g.dull[key] = true;
    }
    if (!growing.length && !pairs.length) break;
  }
}
function fit(s: GameState) { const g = s.garden; while (g.plots.length < plotCount(s)) g.plots.push(null); }

// ---------- what the player can do ----------
const at = (s: GameState, i: number) => (gardenOpen(s) && Number.isInteger(i) && i >= 0 && i < plotCount(s) ? i : -1);
export function plant(s: GameState, i: number, id: string): boolean {
  if (at(s, i) < 0 || s.garden.plots[i] || !canGrow(s, id)) return false;
  s.garden.plots[i] = { id, grown: 0, ready: false, picked: false }; touch(s); return true;
}
export function dig(s: GameState, i: number): boolean {
  if (at(s, i) < 0 || !s.garden.plots[i]) return false;
  s.garden.plots[i] = null; touch(s); return true;
}
export function movePlant(s: GameState, a: number, b: number): boolean {
  const g = s.garden; if (at(s, a) < 0 || at(s, b) < 0 || a === b || !g.plots[a]) return false;
  [g.plots[a], g.plots[b]] = [g.plots[b], g.plots[a]]; return true;
}
export function pickPlant(s: GameState, i: number): number {
  const p = at(s, i) < 0 ? null : s.garden.plots[i]; if (!p?.ready || !PLANT[p.id]) return 0;
  const { ink, tier } = PLANT[p.id], n = DROPS[tier];
  s.garden.ink[ink] = (s.garden.ink[ink] ?? 0) + n; p.ready = false; p.grown = 0; p.picked = true; touch(s); return n;
}
/** The first egg by the candle with nothing round it. */
export const coldEgg = (s: GameState) => s.pets.eggs.find(e => e.id !== 'phoenix' && !e.wrap);
/** A plant keeps an egg warm for as long as it took to grow. Like picking, it leaves the roots. */
export function tuckPlant(s: GameState, i: number, egg = coldEgg(s)?.id): boolean {
  const p = at(s, i) < 0 ? null : s.garden.plots[i]; const e = s.pets.eggs.find(x => x.id === egg); if (!p?.ready || !PLANT[p.id] || !e || e.wrap || e.id === 'phoenix') return false;
  e.wrap = { id: p.id, left: PLANT[p.id].minutes * 60 }; p.ready = false; p.grown = 0; p.picked = true; touch(s); return true;
}
export const pickable = (s: GameState) => s.garden.plots.flatMap((p, i) => (p?.ready && PLANT[p.id] ? [i] : []));

// ---------- ink ----------
/** A drop is a minute. It's the library's time, so it waits with you between fires. */
export const POUR = 10, WELL = 3600, INK = 2, INK_MATCH = 3;
export const inkMatches = (s: GameState, id = s.garden.on) => s.genres.pick === id || s.genres.second === id || s.genres.pick === 'last';
export const inkSpeed = (s: GameState) => (s.garden.left > 0 ? (inkMatches(s) ? INK_MATCH : INK) : 1);
export const pourSize = (s: GameState, id: string) => Math.min(POUR, Math.floor(s.garden.ink[id] ?? 0), Math.floor((WELL - (s.garden.on === id ? s.garden.left : 0)) / 60));
export const canPour = (s: GameState, id: string) => gardenOpen(s) && !!GENRE[id] && pourSize(s, id) > 0 && (s.garden.left <= 0 || s.garden.on === id);
export function pourInk(s: GameState, id: string): number {
  if (!canPour(s, id)) return 0;
  const g = s.garden, n = pourSize(s, id); g.ink[id] -= n; g.left = (g.on === id ? g.left : 0) + n * 60; g.on = id; return n;
}
/** The matching ink teaches its kind twice as fast. */
export const inkLesson = (s: GameState, genre: string) => (s.garden.left > 0 && s.garden.on === genre ? 2 : 1);

// ---------- pressing ----------
/** Every plant has to have been grown since the last time. */
export const raisedNow = (s: GameState) => PLANTS.filter(p => s.garden.raised[p.id]).length;
export const canPress = (s: GameState) => gardenOpen(s) && raisedNow(s) === PLANTS.length;
export function pressGarden(s: GameState): boolean {
  if (!canPress(s)) return false;
  const g = s.garden; g.pressed++; g.raised = {}; g.talk = {}; g.plots = g.plots.map(() => null); touch(s); return true;
}
