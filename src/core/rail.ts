// The night train: the reset above Unwrite. The town stays where it is, and you don't.
import { ENDING } from '../content/endings';
import { RAIL } from '../content/rail';
import { BUILDINGS } from '../content/town';
import type { Emit } from './engine';
import { beatenCount, clearWing, met, type Sign } from './resets';
import { touch } from './rules';
import { checkClues, fitSlots, shelved } from './shelves';
import { PLOTS, levelOf, townOpen } from './town';
import type { GameState } from './types';

/** The story can't end until you've been somewhere else. */
export const TRIPS_TO_END = 3;
export const townLevels = (s: GameState) => BUILDINGS.reduce((n, b) => n + levelOf(s, b.id), 0);
/** The platform is dark until somebody has been Unwritten. */
export const railOpen = (s: GameState) => townOpen(s) && (s.wing.unwrites > 0 || s.rail.trips > 0) && !s.author.ended;
export function departSigns(s: GameState): Sign[] {
  const t = s.rail.trips, lv = Math.min(54, 20 + 8 * t), beaten = Math.min(10, 2 + 3 * t), help = 6 + 8 * t;
  const eds = Object.values(s.shelves.owned).reduce((n, o) => n + o.edition, 0), want = Math.min(150, 75 + 25 * t);
  return [
    { text: 'Unwrite the library in this town', have: t ? s.rail.eraUnwrites : s.wing.unwrites, need: 1 },
    { text: `Raise ${lv} building levels here`, have: townLevels(s), need: lv },
    { text: `Beat ${beaten} cursed books in all`, have: beatenCount(s), need: beaten },
    { text: `Help ${help} readers at the door in all`, have: s.readers.helped, need: help },
    { text: `Hold ${want} editions in all`, have: eds, need: want },
  ];
}
export const departReady = (s: GameState) => { const g = departSigns(s); return railOpen(s) && g[0].have >= g[0].need && met(g) >= 4; };
export const stampGain = (s: GameState) => 4 + Math.floor(townLevels(s) / 8) + 2 * s.rail.trips;
export function depart(s: GameState, emit: Emit = () => {}): number | null {
  if (!departReady(s)) return null;
  const r = s.rail, gain = stampGain(s), t = s.town;
  r.cards.push({ place: r.trips, plots: [...t.plots], levels: { ...t.levels }, stories: shelved(s).filter(id => ENDING[id]), title: [...s.charred.title], burns: s.shelves.burns });
  r.stamps += gain; r.trips++; r.eraUnwrites = 0;
  clearWing(s);
  t.light = 0; t.plots = Array(PLOTS).fill(null); t.levels = {}; t.seen = -1;
  if (r.tree.j2) BUILDINGS.forEach((b, i) => { t.plots[i] = b.id; t.levels[b.id] = 3; }); else t.light = 60;
  touch(s); fitSlots(s); checkClues(s, emit);
  return gain;
}
export const canStamp = (s: GameState, id: string) => { const n = RAIL[id]; return !!n && !s.rail.tree[id] && (!n.needs || !!s.rail.tree[n.needs]) && s.rail.stamps >= n.cost; };
export function buyStamp(s: GameState, id: string): boolean {
  if (!canStamp(s, id)) return false;
  s.rail.stamps -= RAIL[id].cost; s.rail.tree[id] = true; touch(s);
  if (s.phase === 'shelving') fitSlots(s);
  return true;
}
