// Forget, Unwrite, the Last Page, and the Author's libraries.
import { AUTHOR_TREE, CLAUSE, CLAUSES } from '../content/author';
import { CURSES } from '../content/curses';
import { LATER, type LaterNode } from '../content/latertrees';
import { PAIRS } from '../content/pairs';
import { SETS } from '../content/sets';
import { TREE } from '../content/tree';
import { openEndings, pickStory, type Emit } from './engine';
import { N, type Num } from './num';
import { offers, scenesSeen } from './people';
import { setDone, touch } from './rules';
import { branchDone, buyNode, canBuy, checkClues, fitSlots } from './shelves';
import { wentDown } from './below';
import { TRIPS_TO_END } from './rail';
import { BALANCE as B, newDesk } from './state';
import type { GameState } from './types';

const quiet: Emit = () => {};
export interface Sign { text: string; have: number; need: number }
export const met = (g: Sign[]) => g.filter(x => x.have >= x.need).length;
/** Capped at the goal, exactly: converting back from big numbers can land a hair under it and never count as done. */
const num = (n: Num, cap: number) => (n.gte(N(cap).times(1 - 1e-9)) ? cap : n.toNumber());
const short = (n: number) => (n >= 1e15 ? n.toExponential(0).replace('+', '') : n.toLocaleString('en'));

// ---------- forget ----------
export function forgetSigns(s: GameState): Sign[] {
  const f = s.characters.eraForgets, sh = s.shelves, u = s.wing.unwrites;
  const t = s.rail.trips, days = t ? Math.max(0, s.stats.totalTime - s.rail.since) / 86400 : 0, easier = 0.5 ** days; // in later towns, a long wait makes the next one easier, so nobody's ever stuck
  const F = t ? Math.max(B.tripBase / 2, B.tripBase + B.tripClimb * f + Math.min(5, t - 1) * B.tripMore - B.tripEase * days) : Math.max(f, s.characters.forgets - u); // each Unwrite makes the climb one step shorter, and every new town starts low
  const pairs = PAIRS.filter(p => p.of.every(id => openEndings(s).some(e => e.id === id))).length;
  const was = s.characters.last; // you also have to beat your last run
  const ash = Math.max(6e4 * B.forgetAsh ** F, was.ash.toNumber() * B.beatAsh * easier), many = Math.max(Math.round(14 + B.forgetBooks * F), Math.round((was.books + B.beatBooks) * easier)), deep = Math.max(Math.round(1 + B.forgetEmbers * F), Math.round((was.deep + B.beatDeep) * easier));
  const eds = Object.values(sh.owned).reduce((n, o) => n + o.edition, 0), want = Math.min(150, Math.round(14 + B.editions * F)), found = Math.min(pairs, Math.round(7 + 3 * F));
  return [
    f + u === 0 ? { text: 'Own 10 endings', have: Object.keys(sh.owned).length, need: 10 } : { text: `Hold ${want} editions in all`, have: eds, need: want },
    { text: `Find ${found} special pairs`, have: Object.keys(sh.pairs).length, need: found },
    { text: `Gather ${short(ash)} ash`, have: num(sh.eraAsh, ash), need: ash },
    f + u === 0 ? { text: 'Finish one branch of the ash tree', have: Math.max(branchDone(s, 'kindling'), branchDone(s, 'spines'), branchDone(s, 'embers')), need: 5 }
      : { text: `Bank the embers ${deep} times`, have: sh.deep, need: deep },
    f + u === 0 ? { text: 'Write a book 500 times its usual length', have: Math.floor(sh.eraLongest), need: 500 } : { text: `Finish ${many} books in one library`, have: sh.eraBooks, need: many },
  ];
}
/** In later towns your collection already answers two of these, so it takes one more. */
export const forgetNeed = (s: GameState) => (s.rail.trips ? 4 : 3);
export const forgetReady = (s: GameState) => !s.author.ended && met(forgetSigns(s)) >= forgetNeed(s);
export function memoryGain(s: GameState): number {
  const e = Math.max(0, s.shelves.eraAsh.div(6e4).max(1).log10());
  return Math.max(3, Math.floor((4 + Object.keys(s.shelves.owned).length / 5 + 3.2 * e ** 1.25) * (s.wing.tree.v4 ? 2 : 1)));
}
function clearShelves(s: GameState, keep: string[]) {
  const sh = s.shelves;
  sh.ash = N(0); sh.eraAsh = N(0); sh.eraLongest = 0; sh.eraBooks = 0; sh.deep = 0; sh.oil = 0; sh.bestBurn = N(0); sh.streak = 0; sh.lastBurn = N(0);
  for (const id of s.desk.found) if (!sh.owned[id] && !sh.pile.includes(id)) sh.pile.push(id);
  s.pets.hoard = N(0); // ash from before would be worth far too much after
  for (const n of TREE) delete sh.tree[n.id];
  for (const id of keep) sh.tree[id] = true;
  s.desk = newDesk(pickStory(s));
  s.stats.bankedAway = 0; s.characters.nextHire = 0; s.characters.nextLight = 0;
  s.phase = 'shelving'; s.below.on = 0; touch(s);
  fitSlots(s);
}
const keptNodes = (s: GameState) => (s.characters.tree.r4 ? ['s1', 's2', 's3', 's4', 's5'] : s.characters.tree.r1 ? ['s1', 's2'] : []);
export function forget(s: GameState, pick: string | null, emit: Emit = quiet): number | null {
  if (!forgetReady(s) || s.author.ended) return null;
  const c = s.characters, open = offers(s);
  if (open.length && !(pick && open.includes(pick))) return null;
  const gain = memoryGain(s);
  c.memories = c.memories.plus(gain); c.eraMemories = c.eraMemories.plus(gain);
  c.last = { ash: s.shelves.eraAsh.min(1e250), books: s.shelves.eraBooks, deep: s.shelves.deep };
  c.forgets++; c.eraForgets++; s.rail.since = s.stats.totalTime;
  for (const id of [pick, c.tree.c3 ? open.find(o => o !== pick) ?? null : null]) if (id) c.met[id] = { level: 1, work: 0, scene: 0, tenure: 0 };
  clearShelves(s, keptNodes(s));
  s.stats.reveal.characters = true;
  checkClues(s, emit);
  return gain;
}
/** Endless ash upgrade, so there is always something worth buying. */
export const deepCost = (s: GameState) => N(B.deepGrowth).pow(s.shelves.deep).times(20000);
export const deepOpen = (s: GameState) => s.characters.forgets > 0;
export function buyDeep(s: GameState): boolean {
  if (!deepOpen(s) || s.shelves.ash.lt(deepCost(s))) return false;
  s.shelves.ash = s.shelves.ash.minus(deepCost(s)); s.shelves.deep++;
  return true;
}
/** Recall: ash upgrades buy themselves, cheapest first. */
export function autoAsh(s: GameState) {
  if (!s.characters.tree.r2) return;
  for (let i = 0; i < 400; i++) {
    const n = TREE.filter(x => !s.shelves.tree[x.id] && (!x.needs || s.shelves.tree[x.needs])).sort((a, b) => a.cost - b.cost)[0];
    if (n && deepCost(s).gte(n.cost)) { if (!canBuy(s, n.id)) return; buyNode(s, n.id); } else if (!buyDeep(s)) return;
  }
}
// ---------- trees bought with memories or whispers ----------
const purse = (n: LaterNode) => ('mrc'.includes(n.branch) ? 'characters' : 'wing') as 'characters' | 'wing';
export const hasLater = (s: GameState, id: string) => !!s[purse(LATER[id])].tree[id];
export function canBuyLater(s: GameState, id: string): boolean {
  const n = LATER[id];
  if (!n || hasLater(s, id) || (n.needs && !hasLater(s, n.needs))) return false;
  return (purse(n) === 'wing' ? s.wing.whispers : s.characters.memories).gte(n.cost);
}
export function buyLater(s: GameState, id: string): boolean {
  if (!canBuyLater(s, id)) return false;
  const n = LATER[id];
  if (purse(n) === 'wing') s.wing.whispers = s.wing.whispers.minus(n.cost); else s.characters.memories = s.characters.memories.minus(n.cost);
  s[purse(n)].tree[id] = true; touch(s);
  if (s.phase === 'shelving') fitSlots(s);
  return true;
}
// ---------- unwrite ----------
export const setsDone = (s: GameState) => SETS.filter(x => setDone(s, x.of)).length;
export function unwriteSigns(s: GameState): Sign[] {
  const u = s.wing.unwrites, c = s.characters, here = s.rail.trips ? Math.min(1, s.rail.eraUnwrites) : u;
  const scenes = Math.min(38, 10 + 13 * u), mem = Math.round(70 * 2.2 ** u), eds = Object.values(s.shelves.owned).reduce((n, o) => n + o.edition, 0), ends = Math.min(150, 35 + 45 * u), sets = Math.min(8, 3 + 3 * u), f = 4 + u;
  if (s.rail.trips) { // everything you carried here would count straight away, so a new town asks for new things
    const t = s.rail.trips, again = B.tripForgets + 2 * here, much = Math.round(150 * 2 ** (t - 1 + here)), long = Math.min(60, 20 + 4 * t);
    return [
      { text: `Forget ${again} times in this town`, have: c.eraForgets, need: again },
      { text: `Gather ${much} memories`, have: num(c.eraMemories, much), need: much },
      { text: `Finish ${long} books in one library since you last forgot`, have: s.shelves.eraBooks, need: long },
    ];
  }
  return [
    { text: `Forget ${f} times`, have: c.eraForgets, need: f },
    { text: `See ${scenes} moments in your people’s stories`, have: scenesSeen(s), need: scenes },
    { text: `Gather ${mem} memories`, have: num(c.eraMemories, mem), need: mem },
    { text: `Hold ${ends} editions in all`, have: eds, need: ends },
    { text: `Complete ${sets} story sets`, have: setsDone(s), need: sets },
  ];
}
export const unwriteReady = (s: GameState) => !s.author.ended && s.characters.forgets > 0 && met(unwriteSigns(s)) >= 3;
export const whisperGain = (s: GameState) => Math.max(3, Math.floor((s.characters.eraMemories.toNumber() / 12) ** 0.95));
export function unwrite(s: GameState, emit: Emit = quiet): number | null {
  if (!unwriteReady(s) || s.author.ended) return null;
  const w = s.wing, gain = whisperGain(s);
  w.whispers = w.whispers.plus(gain); w.unwrites++; s.rail.eraUnwrites++; w.open = [];
  clearCharacters(s);
  s.stats.reveal.wing = true;
  checkClues(s, emit);
  return gain;
}
/** What the night train leaves on the platform: everything an Unwrite does, and the whispers as well. The Author's own trees travel free. */
export function clearWing(s: GameState) {
  const w = s.wing; w.open = [];
  if (s.author.ended) { clearShelves(s, keptNodes(s)); return; }
  w.tree = {}; w.whispers = N(0); clearCharacters(s); fitSlots(s);
}
function clearCharacters(s: GameState) {
  const c = s.characters, w = s.wing, keep = { ...(w.tree.v1 ? pickBranch(c.tree, 'm') : {}), ...(w.tree.v3 ? pickBranch(c.tree, 'r') : {}) };
  c.memories = N(0); c.eraMemories = N(0); c.eraForgets = 0; c.tree = keep; c.last = { ash: N(0), books: 0, deep: 0 };
  for (const m of Object.values(c.met)) m.level = w.tree.v2 ? Math.max(1, Math.floor(m.level / 2)) : 1;
  for (const j of ['lights', 'fire', 'shelves'] as const) if (!c.tree[{ lights: 'm1', fire: 'm2', shelves: 'm3' }[j]]) delete c.jobs[j];
  clearShelves(s, keptNodes(s));
}
const pickBranch = (t: Record<string, boolean>, b: string) => Object.fromEntries(Object.entries(t).filter(([k]) => k[0] === b));
// ---------- cursed books ----------
/** The three worst books come loose at the second Unwrite. */
export const cursesOpen = (s: GameState) => CURSES.filter(c => s.wing.unwrites > 1 || s.wing.beaten[c.id] || !['hourglass', 'primer', 'unopened'].includes(c.id));
export const lecterns = (s: GameState) => (s.wing.tree.w3 ? 3 : s.wing.tree.w2 ? 2 : 1);
export function toggleCurse(s: GameState, id: string): boolean {
  const w = s.wing;
  touch(s);
  if (s.phase !== 'shelving' || !w.unwrites || !cursesOpen(s).some(c => c.id === id)) return false;
  if (w.open.includes(id)) w.open = w.open.filter(x => x !== id);
  else if (w.open.length < lecterns(s)) w.open = [...w.open, id];
  else return false;
  return true;
}
// ---------- the last page ----------
export const beatenCount = (s: GameState) => Object.keys(s.wing.beaten).length;
export function lastSigns(s: GameState): Sign[] {
  return [
    { text: `Leave ${TRIPS_TO_END} towns behind you`, have: s.rail.trips, need: TRIPS_TO_END },
    { text: 'Beat all ten cursed books', have: beatenCount(s), need: 10 },
    { text: 'Hear nine people’s stories to the end', have: Object.values(s.characters.met).filter(m => m.scene >= 4).length, need: 9 },
    { text: 'Bring every story to its fifth edition', have: Object.values(s.shelves.owned).filter(o => o.edition >= 5).length, need: 30 },
    { text: 'Find 15 scraps', have: s.story.clues.length, need: 15 },
  ];
}
export const lastReady = (s: GameState) => s.rail.trips >= TRIPS_TO_END && !s.author.ended && met(lastSigns(s)) >= 3;
/** The story ends, and the library becomes yours to write. */
export function endStory(s: GameState, emit: Emit = quiet): boolean {
  if (!lastReady(s)) return false;
  s.rail.libraryAt = 1; s.author.ended = true; s.author.authority = s.author.authority.plus(5); s.author.library = 1;
  s.wing.whispers = N(0); s.wing.tree = {}; s.wing.open = [];
  // The Author starts with a full staff and a full shelf: what was work is now material.
  s.characters.tree = {};
  for (const id of ['m1', 'm2', 'm3', 'r1', 'r2', 'r4']) s.characters.tree[id] = true;
  for (const m of Object.values(s.characters.met)) m.level = Math.max(1, Math.floor(m.level / 2));
  s.characters.memories = N(0); s.characters.eraMemories = N(0); s.characters.eraForgets = 0;
  clearShelves(s, keptNodes(s));
  s.stats.reveal.author = true; touch(s);
  checkClues(s, emit);
  return true;
}
// ---------- the author ----------
export const decreeTarget = (s: GameState) => 14 + Math.floor((s.author.library - 1) / 2);
export const clauseRoom = (s: GameState) => 3 + (s.author.tree.clauses ?? 0);
export const clausesOpen = (s: GameState) => CLAUSES.filter(c => c.from <= Math.max(s.author.library, s.author.best));
export const decreePoints = (d: string[]) => d.reduce((n, id) => n + (CLAUSE[id]?.points ?? 0), 0);
/** Why a decree can't stand, or null if it can. */
export function decreeProblem(s: GameState, d: string[]): string | null {
  const subjects = d.map(id => CLAUSE[id]?.subject);
  const twice = subjects.find((x, i) => subjects.indexOf(x) !== i);
  if (twice) return `You’ve said two different things about ${twice}.`;
  if (d.length > clauseRoom(s)) return `A decree can hold ${clauseRoom(s)} clauses for now.`;
  const p = decreePoints(d);
  if (p < 0) return `Too kind. Add ${-p} more ${p === -1 ? 'point' : 'points'} of hardship.`;
  return null;
}
export function toggleClause(s: GameState, id: string): boolean {
  const a = s.author;
  touch(s);
  if (s.phase !== 'shelving' || !a.ended || !clausesOpen(s).some(c => c.id === id)) return false;
  if (a.decree.includes(id)) a.decree = a.decree.filter(x => x !== id);
  else if (a.decree.length < clauseRoom(s)) a.decree = [...a.decree.filter(x => CLAUSE[x]?.subject !== CLAUSE[id].subject), id];
  else return false;
  return true;
}
export const authorityFor = (s: GameState) => Math.ceil((2 + s.author.library ** 0.8) * (1 + 0.25 * Math.max(0, decreePoints(s.author.decree))));
/** Called at each fire once the story has ended. */
export function judgeDecree(s: GameState, books: number, emit: Emit) {
  const a = s.author;
  if (!a.ended || wentDown(s) || books < decreeTarget(s)) return;
  const gain = authorityFor(s);
  a.authority = a.authority.plus(gain); a.library++; a.best = Math.max(a.best, a.library);
  const last = offers(s)[0]; // anyone you never met comes to see who’s writing
  if (last) s.characters.met[last] = { level: 1, work: 0, scene: 0, tenure: 0 };
  // Once the story is over, libraries are the only source of everything else too.
  s.characters.memories = s.characters.memories.plus(6 + 2 * a.library); s.wing.whispers = s.wing.whispers.plus(1 + Math.floor(a.library / 3));
  emit({ type: 'decree', library: a.library - 1, authority: gain });
}
export const authorCost = (s: GameState, id: string) => { const n = AUTHOR_TREE.find(x => x.id === id)!; return Math.ceil(n.cost * n.growth ** (s.author.tree[id] ?? 0)); };
export function buyAuthor(s: GameState, id: string): boolean {
  const n = AUTHOR_TREE.find(x => x.id === id), lv = s.author.tree[id] ?? 0;
  if (!n || (n.max && lv >= n.max) || s.author.authority.lt(authorCost(s, id))) return false;
  s.author.authority = s.author.authority.minus(authorCost(s, id)); s.author.tree[id] = lv + 1; touch(s);
  if (s.phase === 'shelving') fitSlots(s);
  return true;
}
