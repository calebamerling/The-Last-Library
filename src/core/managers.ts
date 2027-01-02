// The four managers: who's come, how good they are, and the hiring they do for you.
import { MANAGER, MANAGERS, PARTS } from '../content/managers';
import { HELPER_IDS } from './types';
import type { Emit } from './engine';
import { touch } from './rules';
import type { GameState, HelperId, Piece } from './types';

export const managersOpen = (s: GameState) => s.shelves.burns >= 2;
export const met = (s: GameState, id: HelperId) => s.staff[id].met;
export const TOP_MANAGER = 50;
/** What a level costs, counted in hires of their own kind. Binders are dear, so they count for more. */
const WORTH: Record<HelperId, number> = { quill: 1, typesetter: 1.2, scribe: 1.6, binder: 2.6 };
export const managerXp = (level: number) => 45 * (level - 1) ** 1.95;
export const experience = (s: GameState, id: HelperId) => Math.max(0, s.staff[id].hires - MANAGER[id].need) * WORTH[id];
export const managerLevel = (s: GameState, id: HelperId) => (met(s, id) ? Math.min(TOP_MANAGER, 1 + Math.floor((experience(s, id) / 45) ** (1 / 1.95) + 1e-9)) : 0);
export const managerFill = (s: GameState, id: HelperId) => { const l = managerLevel(s, id); return l >= TOP_MANAGER ? 1 : (experience(s, id) - managerXp(l)) / (managerXp(l + 1) - managerXp(l)); };
/** They make their own row faster: 3% a level, whether or not they're hiring. */
export const managerGain = (level: number) => 0.03 * level;
export const partsOf = (s: GameState, id: HelperId) => PARTS.filter(n => managerLevel(s, id) >= n).length;
export const unread = (s: GameState, id: HelperId) => met(s, id) && s.staff[id].read < partsOf(s, id);
export function* managerPieces(s: GameState): Generator<Piece> { for (const m of MANAGERS) if (met(s, m.id)) yield { kind: 'who', who: m.id, factor: 1 + managerGain(managerLevel(s, m.id)) }; }
export const managerPrice = (s: GameState, id: HelperId) => (managerLevel(s, id) >= 10 ? 0.9 : 1);
export const deskAtStart = (s: GameState, id: HelperId) => (managerLevel(s, id) >= 40 ? 10 : 0);
/** Seconds between hires. */
export const pace = (s: GameState, id: HelperId) => (managerLevel(s, id) >= 5 ? 1 : 2);
/** Every helper you or they take on is practice. */
export function practise(s: GameState, id: HelperId, count: number, emit: Emit) {
  const m = s.staff[id], was = managerLevel(s, id); m.hires += count;
  if (!m.met) { if (managersOpen(s) && m.hires >= MANAGER[id].need) { m.met = m.on = true; m.hires = MANAGER[id].need; touch(s); emit({ type: 'manager', id, level: 1, part: 1 }); } return; }
  const now = managerLevel(s, id); if (now === was) return;
  touch(s); emit({ type: 'manager', id, level: now, part: PARTS.some(n => n > was && n <= now) ? partsOf(s, id) : 0 });
}
type Hire = (s: GameState, id: HelperId, count: number, emit: Emit) => boolean;
/** The hiring itself. Dearest first, so that the cheap ones can't eat what the others are saving for. Only while you're here. */
export function staffTick(s: GameState, dt: number, hire: Hire, most: (s: GameState, id: HelperId) => number, emit: Emit) {
  if (s.phase !== 'writing') return;
  for (const id of [...HELPER_IDS].reverse()) {
    const m = s.staff[id]; if (!m.met || !m.on) continue;
    if ((m.wait -= dt) > 0) continue;
    const n = managerLevel(s, id) >= 20 ? most(s, id) : 1; m.wait = pace(s, id);
    if (n > 0) hire(s, id, n, emit);
  }
}
export function toggleManager(s: GameState, id: HelperId): boolean { if (!s.staff[id] || !met(s, id)) return false; s.staff[id].on = !s.staff[id].on; s.staff[id].wait = 0; return true; }
