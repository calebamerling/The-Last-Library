import { ENDING } from '../content/endings';
import { PAIR, pairKey } from '../content/pairs';
import { NODE, TREE, type Branch } from '../content/tree';
import { GENRE_OF } from '../content/genres';
import { CLUES } from '../content/clues';
import { LONGEST, advance, bookFill, cheapest, earn, openEndings, pickStory, thickness, type Emit } from './engine';
import { drawWords } from './charred';
import { canHalf, catSettles, duo, fireproofBooks, phoenixBurns, smallBooks } from './powers';
import { carriedAsh, crabBooks, nourish, petsAtFire, third, type PetFire } from './pets';
import { extraPlace } from './below';
import { deskAtStart } from './managers';
import { writing } from './genres';
import { autoAsh, decreeProblem, judgeDecree } from './resets';
import { skill, staffed } from './people';
import { SETS } from '../content/sets';
import { N, type Num } from './num';
import { MAX_EDITION, rulesOf, setDone, specialOf, touch } from './rules';
import { BALANCE as B, bookNeed, newDesk } from './state';
import { HELPER_IDS, type GameState, type OpenBook, type ShelfSlot } from './types';

const quiet: Emit = () => {};
export const ownedIds = (s: GameState) => Object.keys(s.shelves.owned);
export const burnNeed = (s: GameState) => (s.shelves.burns === 0 ? B.booksToBurn : rulesOf(s).longBook ? 0 : canGiveUp(s) ? 0 : 1 + s.desk.kept);
/** Cursed books and decrees can make a library hopeless, so after five minutes you may always burn one of those. */
export const canGiveUp = (s: GameState) => s.desk.clock > 300 && (s.wing.open.length > 0 || s.author.decree.length > 0 || s.below.on === 1);
export const canBurn = (s: GameState) => s.phase === 'writing' && s.desk.books >= burnNeed(s) && s.desk.clock > 5;

/** Books a library needs before an ending can gain its next edition. */
export function editionNeed(s: GameState, id: string): number {
  const e = s.shelves.owned[id]?.edition ?? 0;
  return s.desk.kept + Math.max(1, 6 + e * 4 - (s.shelves.tree.e4 ? 2 : 0));
}
/** Books a library needs before a new story can be carried out whole. Smaller fires send it to the Scorched Pile. */
export const keepNeed = (s: GameState) => s.desk.kept + Math.min(18, B.booksToBurn + Math.floor(ownedIds(s).length * B.keepStep)); // books that came through the last fire don't count twice
export interface Keepable { id: string; fresh: boolean; edition: number; ok: boolean; need: number }
/** What this fire could leave you with. New endings first; editions only when there is nothing new. */
export function keepable(s: GameState): Keepable[] {
  const fresh = [...new Set([...s.shelves.pile, ...s.desk.found, ...burnEndings(s)])].filter(id => !s.shelves.owned[id] && ENDING[id]);
  if (fresh.length) { const need = keepNeed(s); return fresh.map(id => ({ id, fresh: true, edition: 1, ok: s.desk.books >= need || (rulesOf(s).longBook && s.desk.book.fires > 0), need })); }
  return ownedIds(s).filter(id => ENDING[id] && s.shelves.owned[id].edition < MAX_EDITION)
    .map(id => ({ id, fresh: false, edition: s.shelves.owned[id].edition + 1, need: editionNeed(s, id), ok: s.desk.books >= editionNeed(s, id) }));
}
function burnEndings(s: GameState): string[] {
  const out: string[] = [];
  if (s.shelves.burns === 0) out.push('ordinary_fire');
  if (s.desk.clock <= 300 && s.desk.books - s.desk.kept >= 1) out.push('short_goodbye');
  if (bookFill(s) >= 0.9 && !rulesOf(s).manual) out.push('unfinished');
  return out;
}
export interface BurnResult { ash: Num; kept: string | null; books: number; words: string[]; pet?: PetFire }
export function burn(s: GameState, keep: string | null, emit: Emit = quiet, auto = false): BurnResult | null {
  if (!canBurn(s)) return null;
  const options = keepable(s);
  const pick = options.find(o => o.id === keep && o.ok);
  if (!pick && !auto && options.some(o => o.ok)) return null; // a choice is waiting; don't burn past it
  const sh = s.shelves, d = s.desk, keptShare = survivorShare(s);
  const setsBefore = SETS.map(x => setDone(s, x.of));
  for (const id of burnEndings(s)) earn(s, id, emit);
  if (s.characters.forgets) {
    sh.streak = d.ash.gt(sh.lastBurn) ? sh.streak + 1 : 1; sh.lastBurn = d.ash;
    if (sh.streak >= 3) earn(s, 'bonfire', emit);
    const out = HELPER_IDS.reduce((n, h) => n + Math.floor(d.helpers[h] * survivorShare(s)), 0);
    if (out >= 60) earn(s, 'inheritance', emit);
    if (d.clock <= 90 && d.books - d.kept >= 4) earn(s, 'rehearsal', emit);
  }
  for (const id of d.found) if (!sh.owned[id] && !sh.pile.includes(id)) sh.pile.push(id);
  if (pick?.fresh) { sh.owned[pick.id] = { edition: 1, at: sh.burns }; sh.pile = sh.pile.filter(i => i !== pick.id); }
  else if (pick) sh.owned[pick.id].edition++;
  if (s.characters.forgets) SETS.forEach((x, i) => { if (!setsBefore[i] && setDone(s, x.of)) emit({ type: 'set', id: x.id }); });
  const ash = fireAsh(s).floor();
  sh.ash = sh.ash.plus(ash); sh.totalAsh = sh.totalAsh.plus(ash); sh.bestBurn = sh.bestBurn.max(ash);
  sh.eraAsh = sh.eraAsh.plus(ash);
  sh.burns++;
  judgeDecree(s, d.books - d.kept, emit);
  const pet = petsAtFire(s, ash, auto, emit);
  const result = { pet, ash, kept: pick?.id ?? null, books: d.books, words: drawWords(s, d.books - d.kept) };
  nourish(s, 'crab', Math.min(d.books, crabBooks(s)) * (d.kept ? 2 : 1) * Math.min(1, (d.books - d.kept) / 5) * (auto ? 0.1 : 1), emit);
  phoenixBurns(s, d.books - d.kept);
  const saved = Math.min(fireproofBooks(s), d.books), share = carriedAsh(s, saved), age = third(s, 'everlight') ? Math.min(86400, d.age + d.clock) : 0, two = duo(s, 'carbon') ? d.second : null;
  // What walks out of the fire is decided by the rules you burned with.
  const book = survivingBook(s), vocab = sh.tree.e2 ? d.vocab * 0.25 : 0;
  s.stats.reveal.shelves = true;
  s.desk = newDesk(pickStory(s));
  if (book) s.desk.book = book;
  if (saved) { s.desk.books = s.desk.side = s.desk.kept = saved; s.desk.ash = ash.times(share).floor(); }
  s.desk.age = age;
  if (two) { const full = bookNeed(0); s.desk.second = { ...two, index: 0, need: full, done: full.times(Math.min(0.99, two.done.div(two.need).toNumber())) }; }
  s.desk.vocab = vocab;
  for (const h of HELPER_IDS) s.desk.helpers[h] = Math.floor(d.helpers[h] * keptShare + 1e-9);
  s.characters.nextHire = 0; s.characters.nextLight = 0;
  s.phase = 'shelving'; s.below.on = 0; touch(s);
  fitSlots(s);
  checkClues(s, emit);
  return result;
}
/** What the library would leave if it burned now. */
export const fireAsh = (s: GameState) => s.desk.ash.times((bookFill(s) > 0.5 ? 1 + rulesOf(s).lastWords : 1) * (1 + smallBooks(s)));
/** Twin Fire: take the ash and save a story, and go on writing. */
export function halfBurn(s: GameState, keep: string | null, emit: Emit = quiet): BurnResult | null {
  if (!canHalf(s)) return null;
  const options = keepable(s), pick = options.find(o => o.id === keep && o.ok);
  if (!pick && options.some(o => o.ok)) return null;
  const sh = s.shelves, d = s.desk, ash = fireAsh(s).floor(), sets = SETS.map(x => setDone(s, x.of));
  for (const id of d.found) if (!sh.owned[id] && !sh.pile.includes(id)) sh.pile.push(id);
  if (pick?.fresh) { sh.owned[pick.id] = { edition: 1, at: sh.burns }; sh.pile = sh.pile.filter(i => i !== pick.id); d.found = d.found.filter(i => i !== pick.id); }
  else if (pick) sh.owned[pick.id].edition++;
  if (s.characters.forgets) SETS.forEach((x, i) => { if (!sets[i] && setDone(s, x.of)) emit({ type: 'set', id: x.id }); });
  sh.ash = sh.ash.plus(ash); sh.totalAsh = sh.totalAsh.plus(ash); sh.eraAsh = sh.eraAsh.plus(ash); sh.bestBurn = sh.bestBurn.max(ash);
  d.ash = N(0); d.last = null; d.halved = d.books; phoenixBurns(s, 5);
  if (!duo(s, 'ember')) for (const h of HELPER_IDS) d.helpers[h] = Math.ceil(d.helpers[h] / 2);
  touch(s); checkClues(s, emit);
  return { ash, kept: pick?.id ?? null, books: d.books, words: [] };
}
/** Share of each kind of helper that walks out, from the shelf and from whoever runs Shelves. */
export const survivorShare = (s: GameState) => Math.min(0.9, rulesOf(s).survivors + (staffed(s, 'shelves') ? 0.08 * skill(s, 'shelves') : 0));
const MAX_FIRES = 10;
function survivingBook(s: GameState): OpenBook | null {
  const r = rulesOf(s), b = s.desk.book;
  if (!r.bookSurvives) return null;
  const k = thickness(s), grew = b.done.div(b.need).toNumber();
  const fires = Math.min(r.longBook ? MAX_FIRES : 5, b.fires + (!r.longBook || grew >= 1 ? 1 : 0));
  const fill = Math.min(0.999, bookFill(s));
  return { ...b, need: N(1), thick: r.manual ? 1 : k, done: r.manual ? N(0) : N(fill * k), past: r.manual ? Math.min(LONGEST, b.past + grew) : 0, fires, presses: 0, litFor: 0, lit: {} };
}

// ---------- the shelf ----------
export const slotCount = (s: GameState) => 1 + ['s1', 's2', 's4', 's5'].filter(n => s.shelves.tree[n]).length + (s.wing.tree.b2 ? 1 : 0) + (s.author.tree.margin ?? 0) + extraPlace(s);
export function fitSlots(s: GameState) {
  touch(s);
  const sh = s.shelves, n = slotCount(s);
  while (sh.slots.length < n) sh.slots.push(null);
  if (sh.slots.length > n) sh.slots = [...sh.slots.filter(Boolean), ...Array(n).fill(null)].slice(0, n) as (ShelfSlot | null)[];
}
export const shelved = (s: GameState) => s.shelves.slots.flatMap(x => (x ? [x.a, ...(x.b ? [x.b] : [])] : []));
/** Binding appears the first time the shelf is full and an ending is left over. */
export function bindingOpen(s: GameState): boolean {
  if (s.stats.reveal.binding) return true;
  if (ownedIds(s).length > slotCount(s)) s.stats.reveal.binding = true;
  return !!s.stats.reveal.binding;
}
export function placeEnding(s: GameState, id: string, slot: number): boolean {
  const sh = s.shelves;
  if (s.phase !== 'shelving' || !sh.owned[id] || slot < 0 || slot >= sh.slots.length || shelved(s).includes(id)) return false;
  touch(s);
  const at = sh.slots[slot];
  if (!at) { sh.slots[slot] = { a: id }; return true; }
  if (at.b || !bindingOpen(s)) return false; // a bound volume can't be bound again
  sh.slots[slot] = { a: at.a, b: id };
  return true;
}
export function takeEnding(s: GameState, id: string): boolean {
  if (s.phase !== 'shelving') return false;
  const sh = s.shelves, i = sh.slots.findIndex(x => x && (x.a === id || x.b === id));
  if (i < 0) return false;
  const x = sh.slots[i]!;
  touch(s);
  sh.slots[i] = x.b ? { a: x.a === id ? x.b : x.a } : null;
  return true;
}
/** What stands between you and a special pair you've already found. Nothing, if both stories can be brought together right now. */
export type PairBlock = 'up' | 'writing' | 'missing' | 'bound' | 'full' | null;
export function pairBlock(s: GameState, id: string): PairBlock {
  const p = PAIR[id], sh = s.shelves; if (!p || !(id in sh.pairs) || !p.of.every(x => sh.owned[x])) return 'missing';
  const at = p.of.map(x => sh.slots.find(v => v && (v.a === x || v.b === x)));
  if (at[0] && at[0] === at[1]) return 'up';
  if (s.phase !== 'shelving') return 'writing';
  if (at.some(v => v?.b)) return 'bound'; // it's keeping somebody else company
  return at.some(Boolean) || sh.slots.some(v => !v) ? null : 'full';
}
/** Put a found pair on the shelf in one go. If either story is up there alone, the other joins it. */
export function shelvePair(s: GameState, id: string): boolean {
  if (pairBlock(s, id)) return false;
  const sh = s.shelves, [a, b] = PAIR[id].of, alone = (x: string) => sh.slots.findIndex(v => v?.a === x);
  const i = alone(a) >= 0 ? alone(a) : alone(b) >= 0 ? alone(b) : sh.slots.findIndex(v => !v);
  for (const x of [a, b]) if (alone(x) >= 0) sh.slots[alone(x)] = null;
  sh.slots[i] = { a, b }; touch(s); return true;
}
export function beginLibrary(s: GameState, emit: Emit = quiet): boolean {
  if (s.phase !== 'shelving') return false;
  if (s.author.ended && !s.below.next && decreeProblem(s, s.author.decree)) return false;
  s.below.on = s.below.next ? 1 : 0; touch(s);
  autoAsh(s); fitSlots(s);
  const sh = s.shelves, d = s.desk;
  for (const x of sh.slots) {
    if (!x?.b) continue;
    sh.tried[pairKey(x.a, x.b)] = true;
    const sp = specialOf(x);
    if (sp && !(sp.id in sh.pairs)) { sh.pairs[sp.id] = Object.keys(sh.pairs).length; emit({ type: 'pair', id: sp.id }); }
  }
  for (const id of writing(s)) s.genres.at[id] = s.shelves.burns;
  catSettles(s);
  if (d.kept && third(s, 'kraken')) d.ash = d.ash.times(1.5).floor();
  const r = rulesOf(s);
  if (sh.tree.k1) { d.words = d.words.plus(100); d.totalWords = d.totalWords.plus(100); }
  let staff = HELPER_IDS;
  if (r.oneKind) { // only the best-staffed kind stays; with nobody left, the first hire is a free choice
    const best = HELPER_IDS.reduce((a, b) => (d.helpers[b] > d.helpers[a] ? b : a));
    for (const h of HELPER_IDS) if (h !== best) d.helpers[h] = 0;
    staff = d.helpers[best] > 0 ? [best] : [];
  }
  for (const h of staff) d.helpers[h] += deskAtStart(s, h);
  if (sh.tree.k4) { if (staff.includes('quill')) d.helpers.quill += 10; if (staff.includes('typesetter')) d.helpers.typesetter += 5; }
  if (!r.bookSurvives && d.book.fires) { const st = pickStory(s); d.book = { ...newDesk(st).book }; }
  if (!r.manual && d.book.past) { d.book.thick = Math.max(1, d.book.past); d.book.done = N(0); d.book.need = N(1).div(d.book.thick); d.book.past = 0; }
  const fresh = d.book.index === 0 && !d.book.fires; // a book carried out of the fire is already short, and keeps its place
  if (r.headstart) { d.books += r.headstart; if (fresh) d.book.index = r.headstart; }
  if (fresh) d.book.need = bookNeed(d.book.index, r.length);
  if (r.cap) while (HELPER_IDS.reduce((n, h) => n + d.helpers[h], 0) > r.cap) d.helpers[HELPER_IDS.reduce((a, b) => (d.helpers[b] > d.helpers[a] ? b : a))]--; // the rest wait upstairs
  if (r.noCandle) { d.candle = null; d.wander = null; }
  if ((r.noPress || r.prices > 3) && !HELPER_IDS.some(h => d.helpers[h] * r.who[h] > 0)) d.words = d.words.plus(cheapest(s).times(4)); // the price of a few helpers, or this library could never start
  d.kinds = HELPER_IDS.filter(h => d.helpers[h] > 0).length;
  const kinds = writing(s); if (kinds.length && !d.book.fires && !kinds.includes(GENRE_OF[d.book.story])) d.book.story = pickStory(s);
  s.story.seen[d.book.story] = (s.story.seen[d.book.story] ?? 0) + 1;
  s.phase = 'writing';
  checkClues(s, emit);
  const banked = s.stats.bankedAway;
  s.stats.bankedAway = 0;
  if (banked > 0) advance(s, banked, emit);
  return true;
}

// ---------- ash tree ----------
export const canBuy = (s: GameState, id: string) => {
  const n = NODE[id];
  return !!n && !s.shelves.tree[id] && (!n.needs || !!s.shelves.tree[n.needs]) && s.shelves.ash.gte(n.cost);
};
export function buyNode(s: GameState, id: string): boolean {
  if (!canBuy(s, id)) return false;
  s.shelves.ash = s.shelves.ash.minus(NODE[id].cost);
  s.shelves.tree[id] = true; touch(s);
  if (s.phase === 'shelving') fitSlots(s);
  return true;
}
/** Free, but only while the shelf is being arranged. */
export function refundTree(s: GameState): boolean {
  if (s.phase !== 'shelving') return false;
  for (const n of TREE) if (s.shelves.tree[n.id]) { s.shelves.ash = s.shelves.ash.plus(n.cost); delete s.shelves.tree[n.id]; }
  fitSlots(s);
  return true;
}
export const branchDone = (s: GameState, b: Branch) => TREE.filter(n => n.branch === b && s.shelves.tree[n.id]).length;

// ---------- clues and the next reset ----------
export function checkClues(s: GameState, emit: Emit = quiet) {
  for (const c of CLUES) if (!s.story.clues.includes(c.id) && c.when(s)) {
    s.story.clues.push(c.id); emit({ type: 'clue', id: c.id });
    // Every scrap also gives one stubborn story away.
    const stuck = openEndings(s).filter(e => !s.shelves.owned[e.id] && !s.shelves.pile.includes(e.id) && (s.story.seen[e.id] ?? 0) < 7)[0];
    if (stuck && s.characters.forgets) s.story.seen[stuck.id] = 7;
  }
}
