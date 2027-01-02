import { PET, PETS } from '../content/pets';
import { EMBERS, TOP, levelPart, petLevel, petMet, petsMet, petsOpen, eggNeed, nest, seats } from './pets';
import { ENDING } from '../content/endings';
import { PAIRS } from '../content/pairs';
import { BRANCHES, TREE } from '../content/tree';
import { bookFill, openEndings, tierOpen, bookTarget, canHireKind, helperShown, nextMilestone, price, realRates, canClose, thickShare, thickness, written } from './engine';
import { fmt } from './num';
import { GENRE, GENRES, TOGETHER } from '../content/genres';
import { PLANTS } from '../content/garden';
import { HOMES } from '../content/homes';
import { MANAGERS, PARTS } from '../content/managers';
import { canHome, crossed, everything, gardenOpen, homeCost, huntNeed } from './garden';
import { managerFill, managerLevel, managersOpen } from './managers';
import { STAYS, genreFill, genreLevel, genresOpen, togetherNow } from './genres';
import { belowOpen, floorGoal, nextFloor, wentDown } from './below';
import { rulesOf } from './rules';
import { bindingOpen, branchDone, burnNeed, canBurn, editionNeed, keepNeed, ownedIds } from './shelves';
import { CURSES } from '../content/curses';
import { AUTHOR_TREE } from '../content/author';
import { MEMORY_TREE, WING_TREE, type LaterNode } from '../content/latertrees';
import { PERSON } from '../content/people';
import { SETS } from '../content/sets';
import { levelCost, sceneNeed, scenesSeen } from './people';
import { authorCost, beatenCount, decreeTarget, deepCost, forgetNeed, forgetReady, forgetSigns, hasLater, lastReady, lastSigns, unwriteReady, unwriteSigns, type Sign } from './resets';
import { fillable, gapsLeft, knownWords, pagesDone, pinned } from './charred';
import { canLend, isTitle } from './readers';
import { PAGES, pageTitle } from '../content/pages';
import { WORDS } from '../content/words';
import { HELPERS } from './state';
import { MAX_LEVEL, buildCost, levelOf, townOpen, unbuilt, upCost } from './town';
import { BUILDINGS } from '../content/town';
import { LAMPS, TRIPS_TO_END, departReady, departSigns, lampsLit, railOpen } from './rail';
import { HELPER_IDS, type GameState } from './types';

export type Size = 'minutes' | 'today' | 'week' | 'long';
export const SIZES: { id: Size; title: string }[] = [
  { id: 'minutes', title: 'Minutes' }, { id: 'today', title: 'Today' }, { id: 'week', title: 'This week' }, { id: 'long', title: 'Long term' },
];
export interface Goal { id: string; size: Size; title: string; detail: string; progress: number; tab: string }
const clamp = (n: number) => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
/** With the candle on Pages, most of the work goes into making the book longer, so the end moves away as it's written. */
export const secondsToBook = (s: GameState) => bookTarget(s).minus(s.desk.book.done).max(0).div(realRates(s).books.times(!rulesOf(s).manual && (s.desk.candle === 'pages' || s.desk.wander === 'pages') ? 1 - thickShare(rulesOf(s)) : 1).max(1e-12)).toNumber();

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
  const pool = openEndings(s);
  const unearned = pool.filter(e => !sh.owned[e.id] && !waiting.includes(e.id) && (s.story.seen[e.id] ?? 0) > 0).sort((a, b) => (s.story.seen[b.id] ?? 0) - (s.story.seen[a.id] ?? 0));
  if (sh.burns > 0 && unearned[0]) { const e = unearned[0]; add('today', `ending-${e.id}`, `Find how “${e.title}” ends`, (s.story.seen[e.id] ?? 0) >= 3 ? e.hint : 'Read it on the page for a clue', endingProgress(s, e.id), 'shelves'); }
  if (managersOpen(s)) for (const m of MANAGERS) { const x = s.staff[m.id]; if (!x.met) add(m.need - x.hires < 60 ? 'minutes' : 'today', `manager-${m.id}`, `Find somebody to run the ${m.runs}`, `${Math.floor(x.hires)} of ${m.need} hired. They’ll do the hiring from then on`, Math.min(0.99, x.hires / m.need), 'desk'); else { const l = managerLevel(s, m.id), to = PARTS.find(n => n > l); if (to) add(to > 10 ? 'week' : 'today', `manager-${m.id}-${to}`, `Get ${m.name} to level ${to}`, `Level ${l}. There’s more of their story`, (l - 1 + managerFill(s, m.id)) / (to - 1), 'desk'); } }
  if (gardenOpen(s)) {
    const g = s.garden, n = crossed(s), to = [1, 3, 9, 15, 21, 28].find(x => x > n), next = HOMES.filter(h => !g.homes[h.id])[0], up = HOMES.filter(h => g.homes[h.id] && homeCost(s, h.id) < Infinity).sort((a, b) => homeCost(s, a.id) - homeCost(s, b.id))[0], home = next ?? up;
    if (home) { const c = homeCost(s, home.id); add(c < 50 ? 'today' : 'week', `home-${home.id}-${g.homes[home.id] ?? 0}`, next ? 'Make another home in the garden' : `Improve ${home.title.replace('The', 'the')}`, canHome(s, home.id) ? 'You’ve got the buttons for it' : `${Math.floor(g.buttons)} of ${c} buttons`, Math.min(1, g.buttons / c), 'garden'); }
    if (to) add(n < 3 ? 'today' : 'week', `plants-${to}`, to === 1 ? 'Dig up something nobody planted' : `Dig up ${to} plants nobody planted`, to === 1 ? 'Pets in the garden do the digging' : `${n} so far`, n / to, 'garden');
    else if (everything(s)) add('long', `bloom-${g.pressed + 1}`, 'See the whole garden bloom', `${PLANTS.length} plants, and every one a fifth stronger`, Math.min(0.99, g.hunt / huntNeed(s)), 'garden');
  }
  if (genresOpen(s)) {
    const id = s.genres.pick, l = genreLevel(s, id), to = STAYS.find(([n]) => n > l), all = TOGETHER[togetherNow(s)];
    if (!id) { if (s.phase === 'shelving') add('minutes', 'genre', 'Choose what kind of stories to write', 'Each kind has its own rule', 0.99, 'shelves'); }
    else if (to && GENRE[id] && id !== 'last') add(l < 10 ? 'today' : 'week', `genre-${id}-${to[0]}`, `Bring ${GENRE[id].title.toLowerCase()} to level ${to[0]}`, `Level ${l}. Then ${Math.round(to[1] * 100)}% of the rule works everywhere`, (l - 1 + genreFill(s, id)) / (to[0] - 1), 'shelves');
    if (all) add(all.level > 10 ? 'long' : 'week', `together-${all.level}`, `Bring all six kinds to level ${all.level}`, all.level < 50 ? all.text : 'Something’s been waiting for this', GENRES.reduce((n, g) => n + Math.min(all.level, genreLevel(s, g.id)), 0) / (6 * all.level) * 0.99, 'shelves');
  }
  const v = s.readers.visit, words = knownWords(s), page = pinned(s);
  if (v) add('minutes', `reader-${s.readers.helped}`, 'Somebody’s at the door', isTitle(v.want) ? 'They want a story that got burnt' : 'They want to borrow a story, but can’t name it', canLend(s) || isTitle(v.want) ? 0.97 : 0.4, 'door');
  if (words.length && page) { const left = gapsLeft(s, page.key).length, all = page.gaps.length, fits = fillable(s, page.key).length; add(fits ? 'minutes' : 'today', `page-${page.key}`, `Restore “${pageTitle(page.key)}”`, fits ? 'You have a word that fits' : `${all - left} of ${all} words are back`, fits ? 0.95 : (all - left) / all, 'shelves'); }
  const node = TREE.filter(n => !sh.tree[n.id] && (!n.needs || sh.tree[n.needs])).sort((a, b) => a.cost - b.cost)[0];
  if (sh.burns > 0 && node) add('today', `node-${node.id}`, `Learn “${node.title}”`, `${fmt(sh.ash.plus(d.ash))} of ${fmt(node.cost)} ash, counting this library`, sh.ash.plus(d.ash).div(node.cost).min(1).toNumber(), 'shelves');
  const ed = ownedIds(s).filter(id => ENDING[id] && sh.owned[id].edition < 5).sort((a, b) => editionNeed(s, a) - editionNeed(s, b))[0];
  if (ed && !waiting.length) add('today', `edition-${ed}-${sh.owned[ed].edition}`, `Strengthen “${ENDING[ed].title}”`, `Burn a library of ${editionNeed(s, ed)} books`, (d.books + bookFill(s)) / editionNeed(s, ed), d.books >= editionNeed(s, ed) ? 'burn' : 'desk');

  if (townOpen(s)) {
    const t = s.town, left = unbuilt(s), built = BUILDINGS.filter(b => !left.includes(b) && levelOf(s, b.id) < MAX_LEVEL);
    if (left.length) add('today', `build-${6 - left.length}`, left.length === 6 ? 'Put something on the street outside' : 'Build something else in town', `${fmt(t.light)} of ${fmt(buildCost(s))} lamplight`, t.light / buildCost(s), 'town');
    const up = built.sort((a, b) => upCost(s, a.id) - upCost(s, b.id))[0];
    if (up) add('today', `raise-${up.id}-${levelOf(s, up.id)}`, `Improve ${up.title.replace('The', 'the')}`, `${fmt(t.light)} of ${fmt(upCost(s, up.id))} lamplight`, t.light / upCost(s, up.id), 'town');
    const all = BUILDINGS.reduce((n, b) => n + levelOf(s, b.id), 0), to = [6, 12, 24, 40, 60].find(x => x > all);
    if (to && all) add(to > 24 ? 'long' : 'week', `town-${to}`, 'Help the town grow', `${all} of ${to} building levels`, all / to, 'town');
  }

  if (railOpen(s)) { const g = departSigns(s).map(x => clamp(x.have / x.need)); add('long', `depart-${s.rail.trips}`, departReady(s) ? 'The night train is in' : 'There’s a platform at the end of the street', `${lampsLit(s)} of ${LAMPS} lamps lit`, departReady(s) ? 1 : (g[0] + g.slice(1).sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0)) / 4, 'town'); }

  // ---- this week
  if (sh.burns > 0) for (const b of BRANCHES) { const n = branchDone(s, b.id); if (n < 5) add('week', `branch-${b.id}`, `Finish the ${b.title} branch`, `${n} of 5`, n / 5, 'shelves'); }
  const own = ownedIds(s).filter(id => ENDING[id]).length;
  if (own < pool.length) add('week', 'all-endings', sh.burns ? 'Collect every ending' : 'Find out how the first story ends', sh.burns ? `${own} of ${pool.length}` : 'It is missing its last lines', sh.burns ? own / pool.length : d.books / 5, sh.burns ? 'shelves' : 'desk');
  if (bindingOpen(s)) { const n = Object.keys(sh.pairs).length, to = [3, 7, 11, 16, 22, 30].filter(t => t <= PAIRS.filter(p => p.of.every(i => tierOpen(s, ENDING[i].tier))).length).find(t => t > n); if (to) add('week', `pairs-${to}`, `Discover ${to} special pairs`, `${n} so far`, n / to, 'shelves'); }

  if (words.length) {
    const whole = pagesDone(s).length;
    if (words.length < WORDS.length) add('week', `words-${Math.ceil((words.length + 1) / 6) * 6}`, 'Pull more words from the fire', `${words.length} of ${WORDS.length} words`, words.length / (Math.ceil((words.length + 1) / 6) * 6), 'shelves');
    if (whole < PAGES.length) add('long', 'pages', 'Restore every burnt page', `${whole} of ${PAGES.length}`, whole / PAGES.length, 'shelves');
  }

  // ---- long term
  if (sh.burns === 0) add('long', 'fire', 'The shelf looks dry', 'Something happens when it is full', (d.books + bookFill(s)) / 5);
  else if (!s.author.ended) {
    const g = forgetSigns(s).map(x => clamp(x.have / x.need)).sort((a, b) => b - a).slice(0, forgetNeed(s));
    add('long', 'forget', forgetReady(s) ? 'The library is ready to forget' : 'Something is stirring under the ash', forgetReady(s) ? 'Somebody is ready to walk out of it' : `${forgetSigns(s).filter(x => x.have >= x.need).length} of ${forgetNeed(s)} signs`, g.reduce((a, b) => a + b, 0) / forgetNeed(s), 'shelves');
  }
  laterGoals(s, add); petGoals(s, add);
  if (belowOpen(s)) { const f = nextFloor(s), goal = floorGoal(s), on = s.below.on === 1; add(f.loose ? 'week' : 'today', `floor-${f.n}`, `Clear floor ${f.n} of the Deep Stacks`, on ? `${Math.min(goal, written(s))} of ${goal} books` : f.rules[0].rule, on ? (written(s) + bookFill(s)) / goal : s.below.best / goal * 0.9, on ? 'desk' : 'below'); }
  return out;
}
/** An egg to warm, somebody to raise, or somebody still to meet. */
function petGoals(s: GameState, add: Add) {
  if (!petsOpen(s)) return;
  const t = s.pets, e = nest(s).sort((a, b) => eggNeed(s, a) - a.warm - eggNeed(s, b) + b.warm)[0] ?? t.eggs.find(x => PET[x.id]), id = seats(s).find(x => petLevel(s, x) < TOP) ?? t.out, m = petMet(s, id), n = petsMet(s).length;
  if (e) { const need = e.id === 'phoenix' ? EMBERS : eggNeed(s, e); add(need - e.warm > 7200 ? 'week' : 'today', `egg-${e.id}`, nest(s).length > 1 ? 'Hatch the next egg' : 'Hatch the egg', e.id === 'phoenix' ? `${e.warm} of ${EMBERS} fires` : e.wrap ? 'It’s tucked up, and warming fast' : gardenOpen(s) ? 'Fires hurry it along, and so do pets in the garden' : 'Every fire you light hurries it along', e.warm / need, 'pets'); }
  if (m) { const l = petLevel(s, id), to = [10, 20, 30, 40, TOP].find(n => n > l); if (to) add(to > 20 ? 'week' : 'today', `grow-${id}-${to}`, `Raise the ${PET[id].title.toLowerCase()} to level ${to}`, `Level ${l}. It grows from: ${PET[id].food[0].toLowerCase()}${PET[id].food.split('.')[0].slice(1)}`, levelPart(s, id, to), 'pets'); }
  if (n < PETS.length) add('long', 'creatures', 'Meet every ash creature', `${n} of ${PETS.length}`, n / PETS.length, 'pets');
}
type Add = (size: Size, id: string, title: string, detail: string, progress: number, tab?: string) => void;
const best3 = (g: Sign[]) => g.map(x => clamp(x.have / x.need)).sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0) / 3;
const count3 = (g: Sign[]) => `${Math.min(3, g.filter(x => x.have >= x.need).length)} of 3 signs`;
function laterGoals(s: GameState, add: Add) {
  const c = s.characters, w = s.wing, a = s.author, d = s.desk, sh = s.shelves;
  const next = (list: LaterNode[]) => list.filter(n => !hasLater(s, n.id) && (!n.needs || hasLater(s, n.needs))).sort((x, y) => x.cost - y.cost)[0];
  if (!c.forgets) return;
  add('today', `deep-${sh.deep}`, 'Bank the embers', `${fmt(sh.ash.plus(d.ash))} of ${fmt(deepCost(s))} ash, counting this library`, sh.ash.plus(d.ash).div(deepCost(s)).min(1).toNumber(), 'shelves');
  const seats = Object.values(c.jobs), empty = Object.keys(c.met).find(id => !seats.includes(id));
  if (empty && seats.length < 2) add('minutes', 'seat', `Find a job for ${PERSON[empty]?.name}`, 'They’re standing in the hall', 0.98, 'characters');
  for (const id of seats) {
    const m = c.met[id], p = PERSON[id];
    if (!m || !p || m.scene >= 4) continue;
    const n = sceneNeed(m.scene), hours = m.work / 3600 / n.hours;
    if (m.level >= n.level) add(m.scene > 1 ? 'week' : 'today', `scene-${id}-${m.scene}`, `Hear more from ${p.name}`, 'They talk while they work', hours, 'characters');
    else add('today', `level-${id}-${m.level}`, `Teach ${p.name}`, `${fmt(c.memories)} of ${levelCost(m.level)} memories`, c.memories.div(levelCost(m.level)).min(1).toNumber(), 'characters');
  }
  const mn = next(MEMORY_TREE);
  if (mn) add(mn.cost > 15 ? 'week' : 'today', `memory-${mn.id}`, `Remember “${mn.title}”`, `${fmt(c.memories)} of ${mn.cost} memories`, c.memories.div(mn.cost).min(1).toNumber(), 'characters');
  for (const x of SETS) { const n = x.of.filter(i => (sh.owned[i]?.edition ?? 0) >= 2).length; if (n && n < x.of.length) add('week', `set-${x.id}`, `Complete the set “${x.title}”`, x.reward, n / x.of.length, 'shelves'); }
  const told = Object.values(c.met).filter(m => m.scene >= 4).length, met = Object.keys(c.met).length;
  if (met && scenesSeen(s) < 40) add('long', 'told', 'Hear everyone’s story to the end', `${told} of 10`, scenesSeen(s) / 40, 'characters');
  if (!a.ended && (c.forgets > 1 || w.unwrites)) add('long', 'unwrite', unwriteReady(s) ? 'A door has appeared' : 'There’s a door that wasn’t here before', count3(unwriteSigns(s)), best3(unwriteSigns(s)), 'characters');
  if (w.unwrites) {
    const open = CURSES.find(x => w.open.includes(x.id) && !w.beaten[x.id]);
    if (open) add('today', `curse-${open.id}`, `Beat “${open.title}”`, `${written(s)} of ${open.goal} books`, (written(s) + bookFill(s)) / open.goal, written(s) >= open.goal ? 'burn' : 'desk');
    const n = beatenCount(s), to = [1, 3, 5, 8, 10].find(t => t > n);
    if (to) add('week', `curses-${to}`, to === 1 ? 'Beat a cursed book' : `Beat ${to} cursed books`, `${n} so far`, n / to, 'wing');
    const wn = next(WING_TREE);
    if (wn) add('week', `whisper-${wn.id}`, `Listen for “${wn.title}”`, `${fmt(w.whispers)} of ${wn.cost} whispers`, w.whispers.div(wn.cost).min(1).toNumber(), 'wing');
    if (!a.ended) add('long', 'last', lastReady(s) ? 'There is one page left' : 'The last page', s.rail.trips < TRIPS_TO_END ? `${s.rail.trips} of ${TRIPS_TO_END} towns behind you` : count3(lastSigns(s)), best3(lastSigns(s)) * (s.rail.trips < TRIPS_TO_END ? 0.5 : 1), 'wing');
  }
  if (a.ended) {
    const t = decreeTarget(s);
    if (!wentDown(s)) add('today', `library-${a.library}`, `Write library ${a.library}`, `${written(s)} of ${t} books`, (written(s) + bookFill(s)) / t, written(s) >= t ? 'burn' : 'desk');
    const up = AUTHOR_TREE.filter(n => !n.max || (a.tree[n.id] ?? 0) < n.max).sort((x, y) => authorCost(s, x.id) - authorCost(s, y.id))[0];
    add('today', `author-${up.id}-${a.tree[up.id] ?? 0}`, `Claim “${up.title}”`, `${fmt(a.authority)} of ${fmt(authorCost(s, up.id))} Authority`, a.authority.div(authorCost(s, up.id)).min(1).toNumber(), 'author');
    const five = Math.floor(a.library / 5) * 5 + 5, far = a.library < 25 ? 25 : Math.floor(a.library / 50) * 50 + 50;
    add('week', `to-${five}`, `Reach library ${five}`, a.library < 16 ? 'New words on the way' : '', a.library / five, 'author');
    add('long', `to-${far}`, `Reach library ${far}`, '', a.library / far, 'author');
  }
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
    case 'staff_of_one': return HELPER_IDS.filter(h => d.hired[h] > 0).length <= 1 ? written(s) / 3 : 0;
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
