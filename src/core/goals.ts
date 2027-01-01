import { ENDING, ENDINGS } from '../content/endings';
import { PAIRS } from '../content/pairs';
import { BRANCHES, TREE } from '../content/tree';
import { bookFill, bookTarget, canHireKind, helperShown, nextMilestone, price, rates, canClose, thickness } from './engine';
import { fmt } from './num';
import { rulesOf } from './rules';
import { bindingOpen, branchDone, burnNeed, canBurn, editionNeed, keepNeed, ownedIds } from './shelves';
import { forgetReady, forgetSigns } from './resets';
import { HELPERS } from './state';
import { HELPER_IDS, type GameState } from './types';

export type Size = 'minutes' | 'today' | 'week' | 'long';
export const SIZES: { id: Size; title: string }[] = [
  { id: 'minutes', title: 'Minutes' }, { id: 'today', title: 'Today' }, { id: 'week', title: 'This week' }, { id: 'long', title: 'Long term' },
];
export interface Goal { id: string; size: Size; title: string; detail: string; progress: number; tab: string }
const clamp = (n: number) => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
export const secondsToBook = (s: GameState) => bookTarget(s).minus(s.desk.book.done).max(0).div(rates(s).books.max(1e-12)).toNumber();

export function goals(s: GameState): Goal[] {
  const out: Goal[] = [], d = s.desk, sh = s.shelves, r = rulesOf(s);
  const add = (size: Size, id: string, title: string, detail: string, progress: number, tab = 'desk') => out.push({ id, size, title, detail, progress: clamp(progress), tab });

  // ---- minutes
  if (r.manual) add('minutes', 'close', canClose(s) ? 'Decide when to close the book' : 'Make the book long enough to close', `${fmt(thickness(s), 1)} times the usual length`, canClose(s) ? 0.99 : d.book.done.div(d.book.need).toNumber());
  else add('minutes', `book`, `Finish book ${d.books + 1}`, '', bookFill(s));
  for (const id of HELPER_IDS) {
    if (!helperShown(s, id) || !canHireKind(s, id)) continue;
    const h = HELPERS[id], n = d.helpers[id];
    if (n === 0) add('minutes', `first-${id}`, `Hire your first ${h.title.toLowerCase()}`, `${fmt(price(s, id))} words`, d.words.div(price(s, id)).min(1).toNumber());
    else { const m = nextMilestone(n); add('minutes', `ten-${id}`, `Reach ${m} ${h.plural.toLowerCase()}`, 'Makes them all a third better', (n - (m - 10) + Math.min(0.99, d.words.div(price(s, id)).toNumber())) / 10); }
  }

  // ---- today
  const waiting = [...new Set([...sh.pile, ...d.found])].filter(id => !sh.owned[id]);
  if (sh.burns === 0) add('today', 'first-burn', 'Fill the first shelf', `${Math.min(d.books, burnNeed(s))} of ${burnNeed(s)} books`, (d.books + bookFill(s)) / burnNeed(s));
  else if (waiting.length) add('today', 'save-ending', `Save “${ENDING[waiting[0]]?.title}”`, `Burn a library of ${keepNeed(s)} books`, (d.books + bookFill(s)) / keepNeed(s), d.books >= keepNeed(s) ? 'burn' : 'desk');
  const unearned = ENDINGS.filter(e => !sh.owned[e.id] && !waiting.includes(e.id) && (s.story.seen[e.id] ?? 0) > 0).sort((a, b) => (s.story.seen[b.id] ?? 0) - (s.story.seen[a.id] ?? 0));
  if (sh.burns > 0 && unearned[0]) { const e = unearned[0]; add('today', `ending-${e.id}`, `Find how “${e.title}” ends`, (s.story.seen[e.id] ?? 0) >= 3 ? e.hint : 'Read it on the page for a clue', endingProgress(s, e.id), 'shelves'); }
  const node = TREE.filter(n => !sh.tree[n.id] && (!n.needs || sh.tree[n.needs])).sort((a, b) => a.cost - b.cost)[0];
  if (sh.burns > 0 && node) add('today', `node-${node.id}`, `Learn “${node.title}”`, `${fmt(sh.ash.plus(d.ash))} of ${fmt(node.cost)} ash, counting this library`, sh.ash.plus(d.ash).div(node.cost).min(1).toNumber(), 'shelves');
  const ed = ownedIds(s).filter(id => ENDING[id] && sh.owned[id].edition < 5).sort((a, b) => editionNeed(s, a) - editionNeed(s, b))[0];
  if (ed && !waiting.length) add('today', `edition-${ed}-${sh.owned[ed].edition}`, `Strengthen “${ENDING[ed].title}”`, `Burn a library of ${editionNeed(s, ed)} books`, (d.books + bookFill(s)) / editionNeed(s, ed), d.books >= editionNeed(s, ed) ? 'burn' : 'desk');

  // ---- this week
  if (sh.burns > 0) for (const b of BRANCHES) { const n = branchDone(s, b.id); if (n < 5) add('week', `branch-${b.id}`, `Finish the ${b.title} branch`, `${n} of 5`, n / 5, 'shelves'); }
  const own = ownedIds(s).filter(id => ENDING[id]).length;
  if (own < ENDINGS.length) add('week', 'all-endings', sh.burns ? 'Collect every ending' : 'Find out how the first story ends', sh.burns ? `${own} of ${ENDINGS.length}` : 'It is missing its last lines', sh.burns ? own / ENDINGS.length : d.books / 5, sh.burns ? 'shelves' : 'desk');
  if (bindingOpen(s)) { const n = Object.keys(sh.pairs).length, to = [3, 7, PAIRS.length].find(t => t > n); if (to) add('week', `pairs-${to}`, `Discover ${to} special pairs`, `${n} so far`, n / to, 'shelves'); }

  // ---- long term
  if (sh.burns === 0) add('long', 'fire', 'The shelf looks dry', 'Something happens when it is full', (d.books + bookFill(s)) / 5);
  else {
    const g = forgetSigns(s).map(x => clamp(x.have / x.need)).sort((a, b) => b - a).slice(0, 3);
    add('long', 'forget', forgetReady(s) ? 'The library is ready to forget' : 'Something is stirring under the ash', forgetReady(s) ? 'Its next chapter is being written' : `${forgetSigns(s).filter(x => x.have >= x.need).length} of 3 signs`, (g[0] + g[1] + g[2]) / 3, 'shelves');
  }
  return out;
}
/** Rough progress for endings that can be counted. */
export function endingProgress(s: GameState, id: string): number {
  const d = s.desk, b = d.book;
  switch (id) {
    case 'insistent_hand': return d.presses / 500;
    case 'no_hands': return b.presses ? 0 : bookFill(s);
    case 'faithful_moth': return d.placed && !d.candleMoves ? (d.books - d.placedAtBook) / 3 : 0;
    case 'restless_light': return Object.keys(b.lit).length / 4;
    case 'dark_chapter': return b.litFor ? 0 : bookFill(s);
    case 'unfinished': return bookFill(s) / 0.9;
    case 'would_not_close': return (b.thick - 1) / 2.8;
    case 'staff_of_one': return d.kinds <= 1 ? d.books / 3 : 0;
    case 'miser': return d.words.div(price(s, HELPER_IDS.find(h => helperShown(s, h)) ?? 'quill')).div(10).min(1).toNumber();
    default: return 0;
  }
}
/** One goal of each size: pinned if there is one, otherwise the nearest to done. */
export function nextUp(s: GameState, tab = 'desk'): (Goal & { pinned: boolean })[] {
  const all = goals(s), slow = secondsToBook(s) > 600;
  return SIZES.flatMap(({ id }): (Goal & { pinned: boolean })[] => {
    const mine = all.filter(g => g.size === id);
    const pin = mine.find(g => g.id === s.goals.pins[id]);
    if (pin) return [{ ...pin, pinned: true }];
    delete s.goals.pins[id]; // done, or no longer possible
    const best = mine.sort((a, b) => b.progress + (slow && b.tab !== tab ? 0.3 : 0) - a.progress - (slow && a.tab !== tab ? 0.3 : 0))[0];
    return best ? [{ ...best, pinned: false }] : [];
  });
}
/** A way around a wall, offered only when the current library has gone quiet. */
export function nudge(s: GameState): string | null {
  if (s.phase !== 'writing' || s.shelves.burns === 0 || rulesOf(s).manual || secondsToBook(s) < 600) return null;
  const pair = PAIRS.find(p => !(p.id in s.shelves.pairs) && p.of.every(id => s.shelves.owned[id]));
  if (pair && bindingOpen(s)) return `“${ENDING[pair.of[0]].title}” and “${ENDING[pair.of[1]].title}” have been leaning towards each other on the shelf.`;
  if (canBurn(s)) return 'This library has gone quiet. A fire, and a different shelf, would be quicker than waiting.';
  return 'The candle may be more use somewhere else.';
}
