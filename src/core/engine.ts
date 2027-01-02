import { ENDING, ENDINGS } from '../content/endings';
import { autoBurn, clerkHires, lessons, skill, staffed, work as peopleWork } from './people';
import { readersTick } from './readers';
import { deliver, townLevels, townTick } from './town';
import { bookLetsOut, deskTwoPace, has, helpfulBooks, powersTick, slowPay } from './powers';
import { freshRush, inkHands, mothLight, mouseSkill, nightPost, nourish, petTime, sunlit, third, wormShare } from './pets';
import { place, postTick } from './rail';
import { GENRE_OF, HAUNT, SPELL, TWIST, WAVE } from '../content/genres';
import { gardenTick, inkSpeed } from './garden';
import { managerPrice, practise } from './managers';
import { belowOpen, floorGoal, floorNow, settleFloor, storiesBelow, wentDown } from './below';
import { genreBook, learn, writing } from './genres';
import { N, ZERO, type Num } from './num';
import { rulesOf, specialOf, touch, type Rules } from './rules';
import { CURSE } from '../content/curses';
import { BALANCE as B, HELPERS, newBook } from './state';
import { HELPER_IDS, STAGES, type GameEvent, type GameState, type HelperId, type Stage } from './types';

export type Emit = (e: GameEvent) => void;
const quiet: Emit = () => {};

// ---------- helpers ----------
/** Every tenth helper of a kind makes all of that kind better. */
export const boost = (count: number, tens = 0) => (B.everyTen + tens) ** Math.floor(count / 10 + 1e-9);
export const nextMilestone = (count: number) => (Math.floor(count / 10 + 1e-9) + 1) * 10;
export function price(s: GameState, id: HelperId, count = 1): Num {
  const h = HELPERS[id];
  const r = rulesOf(s);
  const k = s.desk.candle === null && s.desk.wander === null ? r.darkPrice : 1;
  return N(h.growth).pow(s.desk.helpers[id]).times(h.cost * k * r.prices * managerPrice(s, id)).times((h.growth ** count - 1) / (h.growth - 1)).ceil();
}
/** With the One Kind rule, hiring is limited to the kind already at work. */
export function canHireKind(s: GameState, id: HelperId): boolean {
  if (!rulesOf(s).oneKind) return true;
  const have = HELPER_IDS.filter(h => s.desk.helpers[h] > 0);
  return have.length === 0 || have.includes(id);
}
export const helperShown = (s: GameState, id: HelperId) => !!s.stats.reveal[id];
export function cheapest(s: GameState): Num {
  let best: Num | null = null;
  for (const id of HELPER_IDS) if (helperShown(s, id) && canHireKind(s, id) && rulesOf(s).who[id]) { const p = price(s, id); if (!best || p.lt(best)) best = p; }
  return best ?? N(4);
}

// ---------- rates ----------
export interface Rates { letters: Num; words: Num; pages: Num; books: Num; general: number; light: Record<Stage, number>; press: Num }
const minutes = (sec: number) => (sec / 60) ** 0.4;

export function generalBonus(s: GameState, r: Rules): number {
  const d = s.desk, t = s.shelves.tree;
  let g = (1 + d.vocab) ** B.vocabPower;
  if (t.k3) g *= 2;
  if (t.k5) g *= 3;
  g *= B.deepSpeed ** s.shelves.deep * r.all * (s.stats.away ? r.away : r.here);
  const c = s.characters, w = s.wing;
  if (c.forgets) {
    const own = Object.keys(s.shelves.owned).length, people = r.noStaff ? 0 : Object.keys(c.jobs).length;
    if (c.tree.c4) g *= 1 + 0.05 * own;
    if (people) g *= (1 + 0.2 * skill(s, 'hiring')) * (1 + r.staffBoost * people);
    if (r.collector) g *= 1 + r.collector * own;
  }
  g *= helpfulBooks(s) * groundSpeed(s);
  if (w.tree.w1) g *= 4;
  if (w.tree.w4) g *= 8;
  if (r.curseFeed) g *= 1 + r.curseFeed * w.open.length;
  if (r.balance) g *= 1 + r.balance * evenness(s, r);
  if (r.crowd) g *= 1 + r.crowd * HELPER_IDS.reduce((n, h) => n + d.helpers[h], 0) / 50;
  if (r.patience) g *= 1 + r.patience * Math.log2(1 + (d.clock + d.age) / 300);
  if (r.ashSpeed) g *= 1 + r.ashSpeed * Math.max(0, d.ash.plus(1).log10());
  if (r.empty) g *= (1 + r.empty) ** s.shelves.slots.filter(x => !x).length;
  if (r.depth) g *= 1 + r.depth * s.below.done;
  if (s.author.ended && !wentDown(s)) g /= AUTHOR_DRAG ** (s.author.library - 1);
  if (r.still && isStill(s, r)) g *= 1 + r.still;
  if (r.sprintFor) g *= d.clock < r.sprintFor + d.sprintExtra ? 1 + r.sprint : r.sprintAfter;
  g *= inkSpeed(s);
  if (r.haunt) g *= 1 + r.haunt * haunted(d.still);
  if (r.waves && inWave(d.clock)) g *= 1 + r.waves;
  if (r.forms) g *= 1 + r.forms * Math.log2(1 + formsIn(s) / 20);
  if (r.spell && spellbound(s, r)) g *= 1 + r.spell;
  if (r.hoard) g *= 1 + r.hoard * Math.max(0, d.words.div(cheapest(s)).plus(1).log10());
  if (r.lamp && d.lampOn && s.shelves.oil > 0) g *= 1 + r.lamp;
  return g;
}
/** What the genres are up to. */
export const haunted = (still: number) => Math.min(HAUNT.steps, Math.floor(still / HAUNT.step + 1e-9)) / HAUNT.steps;
export const inWave = (clock: number) => clock % WAVE.every >= WAVE.from;
export const formsIn = (s: GameState) => HELPER_IDS.reduce((n, h) => n + s.desk.hired[h], 0);
/** Somebody at the Writing desk keeps a tall tale going by themselves. */
export const spellbound = (s: GameState, r: Rules) => s.desk.spell > 0 || (!r.noPress && staffed(s, 'writing'));
export const twistIn = (s: GameState) => TWIST - 1 - (s.desk.books % TWIST); // 0 when it's this one
/** What the place you're in does to the pace. */
export const highTide = (clock: number) => clock % 360 >= 240;
export const groundSpeed = (s: GameState) => { const p = place(s).id; return p === 'harbour' ? (highTide(s.desk.clock) ? 1.75 : 1) : p === 'woods' ? 1 + Math.min(1, 0.02 * s.desk.clock / 60) : 1; };
/** Each library the Author writes is this much heavier than the last. */
export const AUTHOR_DRAG = 2.2;
/** 1 when every kind in the building is equally staffed. */
function evenness(s: GameState, r: Rules): number {
  if (r.oneKind) return 1;
  const n = HELPER_IDS.filter(h => s.stats.reveal[h] && r.who[h] > 0).map(h => s.desk.helpers[h]);
  return n.length ? Math.min(...n) / Math.max(1, ...n) : 0;
}
const isStill = (s: GameState, r: Rules) => s.desk.still >= r.stillDelay && !(s.characters.jobs.writing === 'pell' && (s.characters.met.pell?.scene ?? 0) < 4 && !r.noStaff);
export function rates(s: GameState): Rates {
  const d = s.desk, r = rulesOf(s), g = generalBonus(s, r);
  const light = { letters: 1, words: 1, pages: 1, books: 1 } as Record<Stage, number>;
  const lamp = B.lit - 1 + r.bright + (staffed(s, 'lights') ? 0.4 * skill(s, 'lights') : 0);
  const bright = Math.max(1, 1 + lamp * r.dim * r.darkLit) * (1 + r.grow * minutes(d.litClock));
  if (d.candle) light[d.candle] *= bright;
  if (d.wander) light[d.wander] *= Math.max(1, 1 + lamp * r.dim * r.darkLit);
  if (r.nextTo) for (const lit of [d.candle, d.wander]) if (lit) for (const i of [STAGES.indexOf(lit) - 1, STAGES.indexOf(lit) + 1]) { const st = STAGES[i]; if (st && st !== d.candle && st !== d.wander) light[st] *= 1 + r.nextTo * (light[lit] - 1); }
  const moth = mothLight(s); if (moth) light[d.candle === 'books' || d.wander === 'books' ? 'pages' : 'books'] *= 1 + moth;
  const sun = sunlit(s); if (sun > 1) for (const st of STAGES) light[st] *= sun;
  const allDark = !d.candle && !d.wander;
  const made = {} as Record<Stage, Num>;
  const high = r.tide ? STAGES[Math.floor(d.clock / 60) % 4] : null;
  const mainKind = r.oneKind ? HELPER_IDS.find(h => d.helpers[h] > 0) : undefined;
  for (const id of HELPER_IDS) {
    const h = HELPERS[id], stage = h.stage as Stage;
    let workers = d.helpers[id], ms = boost(workers, r.tens);
    if (mainKind && mainKind !== id) { workers += d.helpers[mainKind] * r.oneKind; ms = boost(workers, r.tens); }
    let m = g * ms * r.who[id];
    if (high === stage) m *= 1 + r.tide;
    const lit = d.candle === stage || d.wander === stage;
    if (!lit && (d.glow[stage] ?? 0) > 0) m *= 1 + r.glowGain;
    if (!lit && r.dark) m *= 1 + r.dark;
    if (allDark && r.darkGrow) m *= 1 + r.darkGrow * minutes(d.clock);
    made[stage] = N(h.out * workers).times(m);
  }
  const letters = made.letters.times(light.letters);
  const words = made.words.plus(letters.div(B.lettersPerWord)).times(light.words);
  const pages = made.pages.plus(words.div(B.wordsPerPage)).times(light.pages);
  const books = made.books.plus(pages).times(light.books);
  const litPress = d.candle === 'letters' || d.wander === 'letters' ? B.litPress : 1;
  const press = letters.div(light.letters).times(B.pressShare).plus(1).times(litPress * (s.shelves.tree.k2 ? 5 : 1));
  return { letters, words, pages, books, general: g, light, press };
}

/** Presses a second by whoever has the Writing desk. */
export const clerkPresses = (s: GameState) => (staffed(s, 'writing') ? 2 * skill(s, 'writing') : 0);
/** Presses a second by anybody but you. */
export const pressesForYou = (s: GameState, r = rulesOf(s)) => (r.noPress ? 0 : (r.ghost && isStill(s, r) ? r.ghost : 0) + clerkPresses(s) + inkHands(s));
/** What really comes in each second, presses made for you included. This is what the screen shows. */
export function realRates(s: GameState): Rates {
  const q = rates(s), r = rulesOf(s), n = pressesForYou(s, r); if (!n) return q;
  const out = { ...q }, at = r.pressPush ? s.desk.candle ?? s.desk.wander : null;
  const add = (st: Stage, v: Num) => { for (let i = STAGES.indexOf(st); i < 4; i++) { const k = STAGES[i]; if (i > STAGES.indexOf(st)) v = v.div(k === 'words' ? B.lettersPerWord : k === 'pages' ? B.wordsPerPage : 1).times(q.light[k]); out[k] = out[k].plus(v); } };
  add('letters', q.press.times(n)); if (at) add(at, q[at].times(n * r.pressPush));
  return out;
}

// ---------- writing ----------
/** Put finished work into a stage and let it flow on to the stages above. */
function pour(s: GameState, stage: Stage, amount: Num, light: Record<Stage, number>) {
  const d = s.desk;
  if (stage === 'letters') { d.letters = d.letters.plus(amount); amount = amount.div(B.lettersPerWord).times(light.words); stage = 'words'; }
  if (stage === 'words') { d.words = d.words.plus(amount); d.totalWords = d.totalWords.plus(amount); amount = amount.div(B.wordsPerPage).times(light.pages); stage = 'pages'; }
  if (stage === 'pages') { d.pages = d.pages.plus(amount); amount = amount.times(light.books); }
  work(s, amount);
}
function work(s: GameState, pages: Num) {
  const b = s.desk.book, r = rulesOf(s);
  if (has(s, 'two_desks')) { const two = s.desk.second ??= newBook(b.index, pickStory(s), r.length); two.done = two.done.plus(pages.times(deskTwoPace(s))); }
  b.done = b.done.plus(pages);
  if (!r.manual && (s.desk.candle === 'pages' || s.desk.wander === 'pages'))
    b.thick = Math.min(LONGEST, b.thick + pages.div(b.need).toNumber() * thickShare(r));
}
export const thickShare = (r: Rules) => Math.min(0.93, B.thickShare + r.thicker);
export const bookTarget = (s: GameState) => s.desk.book.need.times(s.desk.book.thick);
export const bookFill = (s: GameState) => s.desk.book.done.div(bookTarget(s)).toNumber();
/** Ordinary numbers stop a little past this, and a book of endless length would be worth nothing at all. */
export const LONGEST = 1e300;
/** How long the book is compared with an ordinary one. */
export function thickness(s: GameState): number {
  const b = s.desk.book;
  return rulesOf(s).manual ? Math.min(LONGEST, Math.max(1, b.past + b.done.div(b.need).toNumber())) : b.thick;
}
export function worth(s: GameState, b = s.desk.book, k = thickness(s)): Num {
  const r = rulesOf(s), t = s.shelves.tree;
  let w = N(B.worthGrowth).pow(b.index).times(B.baseWorth * Math.min(k, 10) ** B.thickPower * Math.max(1, k / 10) ** B.thickLate);
  if (r.manual) w = w.times(1 + r.manual * Math.log2(Math.min(k, 1024)));
  if (b.fires) w = w.times(1 + r.bookSurvives * b.fires);
  if (r.twist && !twistIn(s)) w = w.times(1 + r.twist);
  if (b.index >= 8 && place(s).id === 'hill') w = w.times(1.08 ** Math.min(60, b.index - 7));
  if (t.e1) w = w.times(1.5);
  if (t.e5) w = w.times(2);
  w = w.times(r.ash * (staffed(s, 'fire') ? 1 + 0.25 * skill(s, 'fire') : 1) * (s.characters.tree.r3 ? 3 : 1) * resetAsh(s));
  if (third(s, 'archive')) w = w.times(1 + 0.06 * Math.log2(1 + s.desk.clock / 300));
  if (t.e3) w = w.times(1 + 0.05 * Object.keys(s.shelves.owned).length);
  return w;
}
/** What each big reset leaves behind for good, and what each banked ember adds. */
export const resetAsh = (s: GameState) => B.forgetKeeps ** s.characters.forgets * B.unwriteKeeps ** s.wing.unwrites * B.deepAsh ** s.shelves.deep;
export const tierOpen = (s: GameState, tier?: number) => !tier || (tier === 2 ? s.characters.forgets > 0 : tier === 3 ? s.wing.unwrites > 0 : storiesBelow(s));
export const openEndings = (s: GameState) => ENDINGS.filter(e => tierOpen(s, e.tier));
export function pickStory(s: GameState): string {
  const has = (id: string) => s.shelves.owned[id] || s.shelves.pile.includes(id) || s.desk.found.includes(id);
  const seen = (id: string) => s.story.seen[id] ?? 0;
  const kinds = writing(s), every = openEndings(s), kind = kinds[kinds.length > 1 ? s.desk.books % 2 : 0], all = kind ? every.filter(e => GENRE_OF[e.id] === kind) : every;
  const open = all.filter(e => !has(e.id) && (!kind || seen(e.id) < 12)); // with so few of a kind, a stubborn one mustn't have every page
  // Stories without endings come first, so the page is always hinting at something.
  const pool = open.length ? open : all;
  let best = pool[0];
  for (const e of pool) if (seen(e.id) < seen(best.id)) best = e;
  return best.id;
}
export function earn(s: GameState, id: string, emit: Emit) {
  if (s.shelves.owned[id] || s.shelves.pile.includes(id) || s.desk.found.includes(id) || !tierOpen(s, ENDING[id]?.tier)) return;
  s.desk.found.push(id);
  emit({ type: 'ending', id });
}
/** Books written in this library. Ones that came through the last fire don't count towards curses, endings or decrees. */
export const written = (s: GameState) => s.desk.books - s.desk.kept;
function milestones(s: GameState, emit: Emit) {
  const d = s.desk, n = written(s);
  if (n >= 8 && !d.hired.quill) earn(s, 'letter_never_sent', emit);
  if (n >= 5 && Object.keys(s.characters.jobs).length >= 3) earn(s, 'borrowed_name', emit);
  if (n >= 10 && s.wing.open.length) earn(s, 'polite_curse', emit);
  if (n >= 15 && !d.presses) earn(s, 'silence', emit);
  if (n >= 12 && s.shelves.slots.every(x => !x)) earn(s, 'understudy', emit);
  if (n >= 5 && s.shelves.slots.filter(x => x && specialOf(x)).length >= 2) earn(s, 'mirror', emit);
  for (const c of s.wing.open) if (!s.wing.beaten[c] && CURSE[c] && n >= CURSE[c].goal) { s.wing.beaten[c] = true; touch(s); emit({ type: 'curse', id: c }); }
  settleFloor(s); s.below.most = Math.max(s.below.most, n - rulesOf(s).headstart);
  const f = floorNow(s); if (!f) return;
  const goal = floorGoal(s); s.below.best = Math.max(s.below.best, Math.min(goal, n)); if (n < goal) return;
  s.below.done++; s.below.on = 2; s.below.next = false; s.below.best = s.below.goal = 0; touch(s); emit({ type: 'floor', n: f.n });
  if (!storiesBelow(s)) return;
  earn(s, 'stairwell', emit);
  if (s.shelves.slots.some(x => !x)) earn(s, 'lost_property', emit);
  if (s.wing.open.length) earn(s, 'smaller_library', emit);
}
function finishBook(s: GameState, emit: Emit) {
  const d = s.desk, b = d.book, r = rulesOf(s), k = thickness(s), full = worth(s), share = wormShare(s), w = full.times(share), size = Math.sqrt((1 + b.index) * Math.min(k, 100));
  d.thickest = Math.max(d.thickest, k);
  const spill = r.manual ? ZERO : b.done.minus(bookTarget(s)).max(0);
  d.ash = d.ash.plus(w);
  d.last = share ? { story: b.story, worth: w, size } : null; if (!share) { nourish(s, 'worm', size, emit); freshRush(s); }
  if (d.candle !== 'books' && d.wander !== 'books') nourish(s, 'moth', d.placed && !d.candleMoves ? 2 : 1, emit);
  if (inRush(s)) nourish(s, 'fox', 1, emit);
  nourish(s, 'toad', 1 + townLevels(s) / 20, emit);
  d.books++; s.stats.booksEver++;
  s.stats.longestBook = Math.max(s.stats.longestBook, k); s.shelves.eraBooks = Math.max(s.shelves.eraBooks, d.books); s.shelves.eraLongest = Math.min(1e300, Math.max(s.shelves.eraLongest, k));
  if (k >= 5000) earn(s, 'hungry_atlas', emit);
  milestones(s, emit);
  if (b.presses === 0) earn(s, 'no_hands', emit);
  if (b.litFor === 0 && s.stats.reveal.candle) earn(s, 'dark_chapter', emit);
  if (STAGES.every(st => b.lit[st])) earn(s, 'restless_light', emit);
  if (k >= 3.8) earn(s, 'would_not_close', emit);
  if (d.placed && d.candleMoves === 0 && d.books - d.placedAtBook >= 3) earn(s, 'faithful_moth', emit);
  const kinds = HELPER_IDS.filter(h => d.hired[h] > 0).length; // only what you hire counts, or free helpers would make this impossible later
  if (written(s) >= 3 && (kinds === 1 || (!kinds && d.kinds === 1))) earn(s, 'staff_of_one', emit);
  if (r.sprintExtends && d.clock < r.sprintFor + d.sprintExtra) d.sprintExtra += r.sprintExtends;
  deliver(s, d.books); slowPay(s, w); bookLetsOut(s, b.story, emit); genreBook(s, b.story, b.index, emit);
  emit({ type: 'book', story: b.story, worth: w, index: b.index });
  // A book carried through a fire doesn't count towards this library's depth.
  const story = pickStory(s);
  s.story.seen[story] = (s.story.seen[story] ?? 0) + 1;
  d.book = newBook(Math.max(0, d.books - d.side - (b.fires ? 1 : 0)), story, r.length);
  if (spill.gt(0)) d.book.done = spill;
  if (r.echo && !r.manual && d.books % 2 === 0) d.book.done = d.book.done.max(d.book.need.times(r.echo));
  if (d.candle) d.book.lit[d.candle] = true;
  if (d.wander) d.book.lit[d.wander] = true;
}
/** The second desk: an ordinary book, every time, that never gets in the way of the first. */
function finishSecond(s: GameState, emit: Emit) {
  const d = s.desk, b = d.second!, w = worth(s, b, 1), spill = b.done.minus(b.need).max(0);
  d.ash = d.ash.plus(w); d.books++; d.side++; s.stats.booksEver++; s.shelves.eraBooks = Math.max(s.shelves.eraBooks, d.books);
  milestones(s, emit); deliver(s, d.books); slowPay(s, w); bookLetsOut(s, b.story, emit); genreBook(s, b.story, b.index, emit);
  emit({ type: 'book', story: b.story, worth: w, index: b.index });
  const story = pickStory(s); s.story.seen[story] = (s.story.seen[story] ?? 0) + 1;
  d.second = newBook(b.index + 1, story, rulesOf(s).length); d.second.done = spill;
}
export const inRush = (s: GameState) => { const r = rulesOf(s); return r.sprintFor > 0 && s.desk.clock < r.sprintFor + s.desk.sprintExtra; };
export const canClose = (s: GameState) => s.phase === 'writing' && rulesOf(s).manual > 0 && s.desk.book.done.gte(s.desk.book.need);
export function closeBook(s: GameState, emit: Emit = quiet): boolean {
  if (!canClose(s)) return false;
  finishBook(s, emit); reveal(s, emit);
  return true;
}
function settle(s: GameState, emit: Emit) {
  if (s.desk.second && has(s, 'two_desks')) for (let i = 0; i < 5000 && s.desk.second.done.gte(s.desk.second.need); i++) finishSecond(s, emit);
  if (!rulesOf(s).manual) for (let i = 0; i < 5000 && s.desk.book.done.gte(bookTarget(s).times(1 - 1e-12)); i++) finishBook(s, emit);
}
function reveal(s: GameState, emit: Emit) {
  const r = s.stats.reveal, d = s.desk;
  const show = (id: string, when: boolean) => { if (when && !r[id]) { r[id] = true; emit({ type: 'reveal', id }); } };
  show('words', d.totalWords.gte(1));
  show('quill', d.totalWords.gte(3));
  show('typesetter', d.helpers.quill >= 3 || d.totalWords.gte(45));
  show('candle', d.helpers.typesetter >= 1 || d.books >= 1);
  show('scribe', d.helpers.typesetter >= 3 || d.books >= 2);
  show('binder', d.helpers.scribe >= 3 || d.books >= 4);
  show('burn', d.books >= 2);
  show('next', d.helpers.quill >= 1);
  show('below', belowOpen(s)); settleFloor(s);
}
function checkLive(s: GameState, emit: Emit) {
  const d = s.desk;
  if (d.presses >= 500) earn(s, 'insistent_hand', emit);
  if (HELPER_IDS.reduce((n, h) => n + d.helpers[h], 0) >= 20 && d.words.gte(cheapest(s).times(10))) earn(s, 'miser', emit);
  const n = HELPER_IDS.map(h => d.helpers[h]);
  if (n.some((a, i) => a >= 25 && n.indexOf(a) !== i)) earn(s, 'two_clerks', emit);
  if (n.reduce((a, b) => a + b, 0) >= 200) earn(s, 'census', emit);
  if (n.every(a => a >= 100)) earn(s, 'last_proof', emit);
  if (d.clock >= 10800) earn(s, 'clockmaker', emit);
  if (d.candleMoves >= 40) earn(s, 'tide_table', emit);
  if (Object.values(s.shelves.owned).some(o => o.edition >= 3)) earn(s, 'second_copy', emit);
  if (Object.keys(s.shelves.owned).length >= 24) earn(s, 'umbrella', emit);
}

/**
 * Move the library forward. Jumps from event to event (book finished, rush over, glow
 * gone), so one long step gives the same result as many short ones.
 */
export function advance(s: GameState, seconds: number, emit: Emit = quiet, stopAfterFire = false): number {
  if (s.phase !== 'writing' || !(seconds > 0)) return 0;
  powersTick(s, emit); // so next door's clock starts when you do, not when a long stretch ends
  let left = seconds; const harbour = place(s).id === 'harbour';
  for (let guard = 0; left > 1e-9 && guard < 400000; guard++) {
    const fire = autoBurn(s, emit);
    if (fire === 'stopped') { s.stats.bankedAway += left; left = 0; break; }
    if (fire && stopAfterFire) return left;
    clerkHires(s, emit);
    const d = s.desk, r = rulesOf(s), q = rates(s);
    let dt = Math.min(left, Math.max(0.25, d.clock * 0.01)); // slow bonuses drift, so steps stay small beside the clock
    const until = (t: number) => { if (t > 1e-9 && t < dt) dt = t; };
    if (r.sprintFor) until(r.sprintFor + d.sprintExtra - d.clock);
    if (r.still || r.ghost) until(r.stillDelay - d.still);
    for (const st of STAGES) until(d.glow[st] ?? 0);
    if (d.lampOn) until(s.shelves.oil);
    if (r.tide) until(60 - (d.clock % 60));
    if (r.haunt && d.still < HAUNT.step * HAUNT.steps) until(HAUNT.step - (d.still % HAUNT.step));
    if (r.waves) until(inWave(d.clock) ? WAVE.every - (d.clock % WAVE.every) : WAVE.from - (d.clock % WAVE.every));
    if (d.spell) until(d.spell);
    if (s.garden.left) until(s.garden.left);
    if (harbour) until(highTide(d.clock) ? 360 - (d.clock % 360) : 240 - (d.clock % 360));
    if (staffed(s, 'hiring') || mouseSkill(s)) until(s.characters.nextHire - d.clock);
    if (staffed(s, 'lights')) until(s.characters.nextLight - d.clock);
    const litPages = d.candle === 'pages' || d.wander === 'pages';
    const ghost = pressesForYou(s, r);
    const pushStage = ghost && r.pressPush ? d.candle ?? d.wander : null;
    const ghostWork = pushStage ? ghost * r.pressPush : 0; // extra seconds of lit-stage work per second
    let bookRate = q.books;
    if (pushStage) bookRate = bookRate.plus(flowToBook(q, pushStage).times(ghostWork));
    if (!r.manual && bookRate.gt(0)) {
      const gap = d.book.need.times(d.book.thick).minus(d.book.done);
      const net = bookRate.times(litPages ? 1 - thickShare(r) : 1);
      until(Math.max(1e-6, gap.div(net).toNumber()));
    }
    d.letters = d.letters.plus(q.letters.times(dt));
    if (r.rot) { // never below the price of the next hire, or nobody could ever be hired
      const f = Math.exp(-r.rot * dt), safe = cheapest(s).times(1.05).min(d.words.plus(q.words.times(dt)));
      d.words = d.words.times(f).plus(q.words.times((1 - f) / r.rot)).max(safe);
    }
    else d.words = d.words.plus(q.words.times(dt));
    d.totalWords = d.totalWords.plus(q.words.times(dt));
    d.pages = d.pages.plus(q.pages.times(dt));
    work(s, q.books.times(dt));
    if (ghost) {
      pour(s, 'letters', q.press.times(ghost * dt), q.light);
      if (!r.noPress) nourish(s, 'octopus', (clerkPresses(s) + inkHands(s)) * dt, emit); // somebody else's hands count just like yours, and so do its own
      if (pushStage) pour(s, pushStage, rateOf(q, pushStage).times(ghostWork * dt), q.light);
    }
    d.clock += dt; d.still += dt; d.spell = d.spell - dt > 1e-9 ? d.spell - dt : 0; s.garden.left = s.garden.left - dt > 1e-9 ? s.garden.left - dt : 0; d.sinceBurst += dt; s.stats.totalTime += dt;
    if (d.candle || d.wander) { d.book.litFor += dt; d.litClock += dt; }
    if (d.candle === 'words' || d.wander === 'words') d.vocab += dt / 60;
    for (const st of STAGES) if (d.glow[st]) d.glow[st] = Math.max(0, d.glow[st]! - dt);
    if (d.lampOn) { s.shelves.oil = Math.max(0, s.shelves.oil - dt); if (!s.shelves.oil) d.lampOn = false; }
    else if (r.lampStill && d.still >= 20) s.shelves.oil = Math.min(OIL_MAX, s.shelves.oil + r.lampStill * dt);
    left -= dt;
    peopleWork(s, dt, emit); petTime(s, dt, emit);
    settle(s, emit);
    if (guard % 20 === 0) { checkLive(s, emit); reveal(s, emit); }
  }
  checkLive(s, emit);
  reveal(s, emit);
  readersTick(s, emit); townTick(s, emit); powersTick(s, emit); postTick(s, emit);
  return 0;
}
/**
 * Time away. When people are running fires by themselves, hundreds of near-identical libraries
 * would go by, so play one of each batch for real and credit the rest as copies of it.
 */
export function awayWork(s: GameState, seconds: number, emit: Emit = quiet) {
  let left = seconds;
  const batch = seconds / 12;
  while (left > 0 && staffed(s, 'fire') && staffed(s, 'shelves') && s.phase === 'writing') {
    left = advance(s, left, emit, true);
    if (left <= 0) return;
    let ash = ZERO, next = ZERO;
    const from = left, learned = { ...s.genres.xp }, paid = s.town.total, had = s.shelves.totalAsh, rose = s.rail.rises[s.rail.phoenix] ?? 0;
    left = advance(s, left, e => { if (e.type === 'autoburn') ash = e.ash; if (e.type === 'nextdoor') next = next.plus(e.ash); emit(e); }, true);
    if (left <= 0) return;
    const length = from - left, times = Math.floor(Math.min(left, batch - length) / length);
    if (times < 1 || s.garden.left > 0) continue; // a library written in ink isn't like the ones after it
    if (ash.gt(0)) ash = s.shelves.totalAsh.minus(had).minus(next).max(ash); // with the Slow Burn, books pay as they go as well
    const more = ash.times(times), sh = s.shelves;
    if (has(s, 'phoenix') && s.rail.phoenix) { s.rail.rises[s.rail.phoenix] = (s.rail.rises[s.rail.phoenix] ?? 0) + times * ((s.rail.rises[s.rail.phoenix] ?? 0) - rose); touch(s); }
    sh.ash = sh.ash.plus(more); sh.eraAsh = sh.eraAsh.plus(more); sh.totalAsh = sh.totalAsh.plus(more); sh.burns += times;
    deliver(s, (s.town.total - paid) * times, true);
    for (const [id, xp] of Object.entries(s.genres.xp)) learn(s, id, (xp - (learned[id] ?? 0)) * times * 0.25, emit, true); // libraries nobody watched teach less
    s.stats.totalTime += times * length; left -= times * length;
    peopleWork(s, times * length, emit); petTime(s, times * length, emit);
    emit({ type: 'autoburn', ash: more, times });
  }
  if (left > 0) advance(s, left, emit);
}
export const OIL_MAX = 900;
const rateOf = (q: Rates, st: Stage) => q[st];
const flowToBook = (q: Rates, st: Stage): Num => {
  let v = q[st];
  if (st === 'letters') { v = v.div(B.lettersPerWord).times(q.light.words); st = 'words'; }
  if (st === 'words') { v = v.div(B.wordsPerPage).times(q.light.pages); st = 'pages'; }
  return st === 'pages' ? v.times(q.light.books) : v;
};

// ---------- what the player can do ----------
export function press(s: GameState, emit: Emit = quiet) {
  if (s.phase !== 'writing' || rulesOf(s).noPress) return;
  const d = s.desk, r = rulesOf(s);
  d.presses++; d.book.presses++; d.still = 0; if (r.spell) d.spell = Math.min(SPELL.most, d.spell + SPELL.press); nourish(s, 'octopus', 1, emit); if (third(s, 'squid')) deliver(s, 0.02 * (1 + d.books));
  const q = rates(s);
  pour(s, 'letters', q.press, q.light);
  const st = d.candle ?? d.wander;
  if (r.pressPush && st) pour(s, st, q[st].times(r.pressPush), q.light);
  if (r.toll && st && d.presses % r.tollEvery === 0) pour(s, st, q[st].times(r.toll), q.light);
  if (r.recruit) {
    const kind = HELPER_IDS.find(h => d.helpers[h] > 0);
    if (kind && roomFor(s) && ++d.recruitCount >= recruitNeed(s)) { d.recruitCount = 0; d.helpers[kind]++; }
  }
  settle(s, emit); checkLive(s, emit); reveal(s, emit);
}
export function recruitNeed(s: GameState): number {
  const kind = HELPER_IDS.find(h => s.desk.helpers[h] > 0);
  return rulesOf(s).recruit + (kind ? s.desk.helpers[kind] * 2 : 0);
}
/** How many more helpers fit, where somebody's counting. */
export const roomFor = (s: GameState) => { const c = rulesOf(s).cap; return c ? Math.max(0, c - HELPER_IDS.reduce((n, h) => n + s.desk.helpers[h], 0)) : Infinity; };
export function canHire(s: GameState, id: HelperId, count = 1) {
  return s.phase === 'writing' && helperShown(s, id) && canHireKind(s, id) && roomFor(s) >= count && s.desk.words.gte(price(s, id, count));
}
export function hire(s: GameState, id: HelperId, count = 1, emit: Emit = quiet): boolean {
  if (!canHire(s, id, count)) return false;
  const d = s.desk;
  d.words = d.words.minus(price(s, id, count)).max(0);
  d.helpers[id] += count * (third(s, 'wildfire') && inRush(s) ? 2 : 1); d.hired[id] += count; nourish(s, 'mouse', count, emit); practise(s, id, s.staff[id].met ? count * lessons(s) : count, emit);
  d.kinds = HELPER_IDS.filter(h => d.helpers[h] > 0).length;
  reveal(s, emit);
  return true;
}
/** The most of one helper you can pay for now. */
export function affordable(s: GameState, id: HelperId): number {
  let n = 0;
  while (n < 100 && canHire(s, id, n + 1)) n++;
  return n;
}
export function canMoveCandle(s: GameState, which: 'candle' | 'wander' = 'candle'): boolean {
  if (s.phase !== 'writing' || !s.stats.reveal.candle) return false;
  const r = rulesOf(s);
  if (r.noCandle) return false;
  if (which === 'wander') return r.second;
  return !(r.fixed && s.desk.placed);
}
export function moveCandle(s: GameState, to: Stage | null, which: 'candle' | 'wander' = 'candle', emit: Emit = quiet): boolean {
  const d = s.desk, r = rulesOf(s), from = d[which];
  if (!canMoveCandle(s, which) || from === to) return false;
  if (to && to === d[which === 'candle' ? 'wander' : 'candle']) return false;
  if (which === 'candle' && !d.placed) { if (to) { d.placed = true; d.placedAtBook = d.books; } }
  else if (which === 'candle' || from) d.candleMoves++;
  if (from && r.glowFor) d.glow[from] = r.glowFor;
  d[which] = to;
  if (to) {
    d.book.lit[to] = true;
    if (r.burst && d.sinceBurst >= r.burstWait) {
      const q = rates(s);
      pour(s, to, q[to].times(r.burst), q.light);
      d.sinceBurst = 0;
    }
  }
  settle(s, emit);
  return true;
}
export function toggleLamp(s: GameState): boolean {
  if (!rulesOf(s).lamp || s.shelves.oil <= 0 || s.phase !== 'writing') return false;
  s.desk.lampOn = !s.desk.lampOn;
  return true;
}

// ---------- time away ----------
/** Real seconds away turned into seconds of work: 50% for 8h, 25% to 24h, then 10%. */
export function awaySeconds(real: number, fullHours = 0): number {
  const bands: [number, number][] = [[8 * 3600, 0.5], [24 * 3600, 0.25], [Infinity, 0.1]];
  let out = 0, from = 0;
  if (!(real > 0) || !isFinite(real)) return 0;
  for (const [to, k] of bands) {
    const t = Math.max(0, Math.min(real, to) - from);
    out += t * (from === 0 && fullHours >= 8 ? 1 : k);
    from = to;
    if (real <= to) break;
  }
  return out;
}
/** Before the first fire, time away only tops you up. */
export const FIRST_LIBRARY_AWAY = 60;
export interface AwayReport { real: number; books: number; words: Num; ash: Num; burnt: boolean; oil: number; endings: string[]; banked: boolean }
export function goAway(s: GameState, real: number, emit: Emit = quiet): AwayReport | null {
  if (!(real > 0) || !isFinite(real)) return null;
  const r = rulesOf(s), d = s.desk;
  const before = { words: d.totalWords, ash: d.ash, oil: s.shelves.oil };
  const endings: string[] = [];
  let burnt = ZERO;
  let count = 0;
  const tell: Emit = e => { if (e.type === 'book') count++; if (e.type === 'autoburn') burnt = burnt.plus(e.ash);
    if (e.type === 'ending') endings.push(e.id); emit(e); };
  if (real >= 3600) earn(s, 'locked_door', tell);
  if (r.lampPerHour) s.shelves.oil = Math.min(OIL_MAX, s.shelves.oil + (real / 3600) * r.lampPerHour);
  nourish(s, 'owl', real / 3600, tell);
  gardenTick(s, real, tell);
  let secs = awaySeconds(real, r.awayFull);
  if (s.shelves.burns === 0) secs = Math.min(secs, FIRST_LIBRARY_AWAY); // the opening is meant to be played
  d.lampOn = false;
  if (s.phase === 'shelving') s.stats.bankedAway += secs;
  else { s.stats.away = true; try { awayWork(s, secs, tell); } finally { s.stats.away = false; } if (real >= 21600) s.desk.slept = true; nightPost(s, real, tell); }
  if (count >= 10) earn(s, 'night_shift', tell);
  return { real, books: count, words: s.desk === d ? d.totalWords.minus(before.words) : s.desk.totalWords, ash: burnt.gt(0) ? burnt : d.ash.minus(before.ash), burnt: burnt.gt(0), oil: s.shelves.oil - before.oil, endings, banked: s.phase === 'shelving' };
}
