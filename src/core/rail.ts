// The night train: the reset above Unwrite. The town stays where it is, and you don't.
import { ENDING } from '../content/endings';
import { PLACES, POST, POWERS, placeAt } from '../content/rail';
import { DEPTH } from '../content/floors';
import { roll } from './charred';
import { worth, type Emit } from './engine';
import { ZERO } from './num';
import { beatenCount, clearWing, met, type Sign } from './resets';
import { touch } from './rules';
import { checkClues, fitSlots, shelved } from './shelves';
import { nourish } from './pets';
import { PLOTS, buildCost, deliver, townLevels, townOpen } from './town';
import type { GameState } from './types';

/** The story can't end until you've been somewhere else. */
export const TRIPS_TO_END = 3, LAMPS = 4, POST_GAP = 3600;
export const place = (s: GameState) => placeAt(s.rail.trips);
/** The platform is dark until somebody has been Unwritten. */
export const railOpen = (s: GameState) => townOpen(s) && (s.wing.unwrites > 0 || s.rail.trips > 0 || s.author.ended);
/** The first is always needed, and any three of the rest. */
export function departSigns(s: GameState): Sign[] {
  const r = s.rail, t = Math.min(6, r.trips), lv = Math.min(48, 20 + 7 * t), beaten = Math.min(10, 2 + 3 * t), help = r.helpedAt + 8;
  const eds = Object.values(s.shelves.owned).reduce((n, o) => n + o.edition, 0), want = Math.min(150, 80 + 25 * t);
  return [
    s.author.ended ? { text: 'Write 4 libraries by decree here', have: s.author.library - r.libraryAt, need: 4 } : { text: 'Unwrite the library in this town', have: r.trips ? r.eraUnwrites : s.wing.unwrites, need: 1 },
    { text: `Raise ${lv} building levels here`, have: townLevels(s), need: lv },
    { text: `Help ${help - r.helpedAt} readers at the door here`, have: s.readers.helped - r.helpedAt, need: help - r.helpedAt },
    { text: `Beat ${beaten} cursed books in all`, have: beatenCount(s), need: beaten },
    { text: `Hold ${want} editions in all`, have: eds, need: want },
  ];
}
export const lampsLit = (s: GameState) => { const g = departSigns(s), first = g[0].have >= g[0].need ? 1 : 0; return railOpen(s) ? first + Math.min(3, met(g.slice(1))) : 0; };
export const departReady = (s: GameState) => lampsLit(s) >= LAMPS;
/** Three powers to choose from. They stay the same until you've chosen. */
export function offer(s: GameState): string[] {
  const r = s.rail, left = POWERS.map(p => p.id as string).filter(id => !r.powers.includes(id));
  if (r.offer.length && r.offer.every(id => left.includes(id))) return r.offer;
  r.offer = []; for (let i = 0; i < 3 && left.length; i++) r.offer.push(left.splice(roll(s, 500 + r.trips * 7 + i, left.length), 1)[0]);
  return r.offer;
}
export function depart(s: GameState, pick: string | null, emit: Emit = () => {}): boolean {
  if (!departReady(s)) return false;
  const r = s.rail, t = s.town, open = offer(s);
  if (open.length && !(pick && open.includes(pick))) return false;
  r.cards.push({ place: placeAt(r.trips).id, plots: [...t.plots], levels: { ...t.levels }, stories: shelved(s).filter(id => ENDING[id]), title: [], post: 0 });
  if (pick && open.length) r.powers.push(pick);
  r.trips++; r.offer = []; r.eraUnwrites = 0; r.helpedAt = s.readers.helped; r.libraryAt = s.author.library; r.runaways = []; r.run = 0; r.since = s.stats.totalTime; r.postAt = s.stats.totalTime + POST_GAP; r.nextAt = 0;
  nourish(s, 'phoenix', 12, emit);
  clearWing(s); s.below.most *= DEPTH.leave; s.below.goal = s.below.best = 0; // a new town starts you low, so the floor asks again
  t.plots = Array(PLOTS).fill(null); t.levels = {}; t.seen = 0; t.light = buildCost(s);
  touch(s); fitSlots(s); checkClues(s, emit);
  return true;
}
/** Every so often somebody from a town you left writes, and puts something in the envelope. */
export function postTick(s: GameState, emit: Emit) {
  const r = s.rail;
  if (!r.cards.length || s.stats.totalTime < r.postAt) return;
  const waiting = r.cards.filter(c => c.post < (POST[c.place]?.length ?? 0)).sort((a, b) => a.post - b.post)[0];
  if (!waiting) return;
  const i = waiting.post++; r.postAt = s.stats.totalTime + POST_GAP;
  const light = Math.round(40 * (1 + r.trips) * (1 + i)), ash = s.phase === 'writing' ? worth(s).times(2) : ZERO;
  deliver(s, light); s.desk.ash = s.desk.ash.plus(ash);
  emit({ type: 'post', place: waiting.place, index: i, light });
}
export const placeTitle = (id: string) => PLACES.find(p => p.id === id)?.title ?? 'Somewhere';
