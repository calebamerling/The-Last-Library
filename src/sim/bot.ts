// A scripted player. It uses only the actions a person has.
import { PAIR_BY_KEY, pairKey } from '../content/pairs';
import { FUSIONS } from '../content/fusions';
import { TREE } from '../content/tree';
import { CURSES } from '../content/curses';
import { AUTHOR_TREE } from '../content/author';
import { MEMORY_TREE, WING_TREE } from '../content/latertrees';
import { JOBS } from '../content/people';
import { assign, bestHire, jobOpen, levelCost, offers, skill, staffed, train } from '../core/people';
import { cursesOpen, authorCost, buyAuthor, buyDeep, buyLater, canBuyLater, clausesOpen, decreeProblem, decreeTarget, deepCost, deepOpen, endStory, forget, forgetReady, hasLater, lastReady, lecterns, toggleCurse, toggleClause, unwrite, unwriteReady } from '../core/resets';
import { advance, affordable, awayWork, bookFill, openEndings, canClose, canHire, canMoveCandle, closeBook, hire, moveCandle, nextMilestone, press, price, rates, thickness, toggleLamp } from '../core/engine';
import { beginLibrary, bindingOpen, burn, halfBurn, buyNode, canBurn, canBuy, editionNeed, keepable, ownedIds, placeEnding, slotCount } from '../core/shelves';
import { deserialize, serialize } from '../core/save';
import { rulesOf, touch } from '../core/rules';
import { GENRES } from '../content/genres';
import { canBlend, chooseGenre, genreLevel, genresOpen } from '../core/genres';
import { PLANT, PLANTS, wrapRate } from '../content/garden';
import { coldEgg, tuckPlant, canGrow, dig, gardenOpen, gardenTick, inkMatches, movePlant, pickPlant, plant, plantsKnown, plotCount, pourInk, pourSize, pressGarden } from '../core/garden';
import { ownedWords } from '../core/charred';
import { canLend, isTitle, lend } from '../core/readers';
import { build, buildCost, canRaise, levelOf, moveBuilding, raise, spirits, townOpen, unbuilt, upCost } from '../core/town';
import { BUILDINGS } from '../content/town';
import { depart, departReady, offer } from '../core/rail';
import { bringOut, canFeed, canFuse, feed, fuse, onDesk, menuFor, petMet, petsMet, places, seats, stageOf } from '../core/pets';
import { canHalf, canTempt, seatChoices, sit, tempt } from '../core/powers';
import { BALANCE, HELPERS } from '../core/state';
import { HELPER_IDS, type GameEvent, type GameState, type ShelfSlot, type Stage } from '../core/types';

export type Skill = 'careless' | 'sensible' | 'hunter';
export type Shelf = (ShelfSlot | null)[];
export const clone = (s: GameState) => deserialize(serialize(s));
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };

export class Bot {
  target: string | null = null;
  closedAt = 0; typical = 8; tries: Record<string, number> = {}; roster = '';
  rand: () => number;
  log: (what: string, big?: boolean) => void = () => {};
  emit = (e: GameEvent) => {
    if (e.type === 'book') this.log('book');
    else if (e.type === 'nightpost' || e.type === 'petlevel') return;
    else if (e.type === 'autoburn') this.log('autoburn');
    else if (e.type === 'genre') { if (e.stays) this.log(`genre ${e.id} ${e.level}`, true); }
    else if (e.type === 'grew') return;
    else if (e.type === 'manager') { if (e.part) this.log(`manager ${e.id} ${e.level}`, true); }
    else if (e.type === 'crossed') this.log(`crossed ${e.id}`, true);
    else if (e.type === 'together') this.log(`together ${e.index}`, true);
    else if (e.type === 'decree') this.log(`decree ${e.library} +${e.authority}`, true);
    else if (e.type === 'nextdoor' || e.type === 'post' || e.type === 'blaze') return;
    else if (e.type === 'knock' || e.type === 'returned') this.log(`${e.type} ${e.want}`, true);
    else this.log(`${e.type} ${e.id}${e.type === 'scene' ? ` ${e.scene}` : ''}`, e.type !== 'reveal');
  };
  constructor(public s: GameState, public skill: Skill, seed = 7, public evaluating = false) { this.rand = rng(seed); }

  // ---- one visit ----
  visit(seconds: number) {
    let t = 0;
    if (!this.evaluating && this.s.characters.forgets) this.s.characters.fireAt = 0; // hold the match while here
    if (!this.evaluating) this.garden();
    while (t < seconds) {
      if (!this.evaluating && this.s.phase === 'writing') this.pour();
      if (this.s.phase === 'shelving') { this.arrange(); t += this.evaluating ? 0 : 20; this.spend(20); }
      const dt = this.s.desk.clock < 120 ? 1 : 3;
      this.act(dt);
      t += dt; this.spend(dt);
    }
    this.leave();
  }
  spend(dt: number) { if (this.evaluating) return; this.s.stats.playTime += dt; gardenTick(this.s, dt, this.emit); }

  act(dt: number) {
    const s = this.s, d = s.desk, r = rulesOf(s);
    // pressing: when it matters, or when something wants it
    const q = rates(s);
    const useful = q.press.times(3).gt(q.letters.times(0.15)) && d.totalWords.lt(3000);
    const wants = this.target === 'insistent_hand' || (r.pressPush > 0 && !r.still) || r.recruit > 0;
    if ((useful || wants) && this.target !== 'silence' && !r.noPress) for (let i = 0; i < dt * 3; i++) press(s, this.emit);
    advance(s, dt, this.emit);
    this.candle();
    this.hiring();
    if (r.manual && canClose(s) && (thickness(s) >= 6 || d.clock - this.closedAt > 90 || this.wantBurn())) { closeBook(s, this.emit); this.closedAt = d.clock; }
    if (d.clock < this.closedAt) this.closedAt = 0;
    if (d.clock > 1500 && !this.evaluating && this.target !== 'clockmaker') this.target = null; // it isn’t working
    if (s.shelves.oil > 30 && r.lamp && !d.lampOn) toggleLamp(s);
    if (!this.evaluating) {
      if (this.bigReset()) return;
      this.nodes(); this.people(); this.reader(); if (!this.evaluating) { this.town(); if (canTempt(s) && this.rand() < 0.1) tempt(s); } if (canHalf(s) && this.rand() < 0.3) { const o = keepable(s).filter(k => k.ok); halfBurn(s, o[0]?.id ?? null, this.emit); } if (canBurn(s) && this.wantBurn()) this.doBurn(); }
  }

  candle() {
    const s = this.s, d = s.desk, r = rulesOf(s);
    if (!s.stats.reveal.candle || r.noCandle || (staffed(s, 'lights') && !['restless_light', 'dark_chapter', 'tide_table', 'would_not_close'].includes(this.target ?? ''))) return;
    if (this.target === 'tide_table' && !r.fixed) { moveCandle(s, d.candle === 'words' ? 'books' : 'words'); return; }
    if (this.target === 'dark_chapter' || (r.dark && !r.fixed) || (r.dark && r.darkGrow)) { if (d.candle) moveCandle(s, null); return; }
    if (this.target === 'would_not_close') { moveCandle(s, 'pages'); return; }
    if (this.target === 'restless_light' && !d.found.includes('restless_light')) {
      const next = (['letters', 'words', 'pages', 'books'] as Stage[]).find(x => !d.book.lit[x]);
      if (next) moveCandle(s, next);
      return;
    }
    if (this.target === 'faithful_moth' && d.placed) return;
    if (r.fixed && d.placed) return;
    if (r.glowFor) { const order: Stage[] = ['words', 'pages', 'books', 'letters']; if (d.sinceBurst >= 15) { moveCandle(s, order[Math.floor(d.clock / 24) % 4]); } return; }
    if (this.skill === 'careless') { if (!d.candle || this.rand() < 0.005) moveCandle(s, (['words', 'pages', 'books'] as Stage[])[Math.floor(this.rand() * 3)]); return; }
    moveCandle(s, r.fixed ? 'books' : d.clock < 240 ? 'words' : d.books < 3 ? 'books' : Math.floor(d.clock / 180) % 2 ? 'books' : 'pages');
    if (r.second) moveCandle(s, d.candle === 'books' ? 'words' : 'books', 'wander');
  }
  leave() {
    const s = this.s;
    if (!this.evaluating && staffed(s, 'fire') && staffed(s, 'shelves')) this.setFire();
    if (!this.evaluating && s.wing.open.some(c => !s.wing.beaten[c])) s.characters.fireAt = Math.max(s.characters.fireAt, ...s.wing.open.map(c => CURSES.find(x => x.id === c)!.goal));
    if (canMoveCandle(s) && s.stats.reveal.candle && !rulesOf(s).dark && this.target !== 'dark_chapter' && this.target !== 'faithful_moth') moveCandle(s, this.skill === 'careless' ? 'books' : 'words');
    if (canMoveCandle(s, 'wander')) moveCandle(s, 'books', 'wander');
  }

  hiring() {
    const s = this.s, d = s.desk, r = rulesOf(s);
    if (this.target === 'miser' && !d.found.includes('miser') && HELPER_IDS.reduce((n, h) => n + d.helpers[h], 0) >= 20) return;
    if (['two_clerks', 'last_proof'].includes(this.target ?? '') && !d.found.includes(this.target!)) {
      for (let i = 0; i < 10; i++) { const low = [...HELPER_IDS].filter(h => this.target !== 'two_clerks' || h === 'quill' || h === 'typesetter').sort((a, b) => d.helpers[a] - d.helpers[b])[0]; if (!hire(s, low, 1, this.emit)) return; }
      return;
    }
    if (d.helpers.quill > 60 && this.skill !== 'careless' && this.target !== 'letter_never_sent') { // late libraries: buy in bulk like a person would
      for (let i = 0; i < 12; i++) { const id = bestHire(s); if (!id) return; const b = d.helpers[id], n = affordable(s, id); hire(s, id, n >= 10 ? Math.floor(n / 2) : 1, this.emit); if (Math.floor(d.helpers[id] / 10) > Math.floor(b / 10)) this.log(`${id} x${d.helpers[id]}`); }
      return;
    }
    for (let i = 0; i < 40; i++) {
      let best: { id: (typeof HELPER_IDS)[number]; score: number } | null = null;
      const q = rates(s);
      for (const id of HELPER_IDS) {
        if (!canHire(s, id)) continue;
        if (this.target === 'letter_never_sent' && id === 'quill') continue;
        if (!r.who[id]) continue;
        if (this.target === 'staff_of_one' && id !== 'quill' && !d.found.includes('staff_of_one')) continue;
        if (r.hoard && price(s, id).times(6).gt(d.words)) continue;
        // value in words per second (economy) or in book progress
        const h = HELPERS[id], n = d.helpers[id], soon = nextMilestone(n);
        const gain = h.out * (soon && soon - n <= 3 ? 3 : 1);
        const wps = id === 'quill' ? gain / 5 : id === 'typesetter' ? gain : 0;
        const bps = id === 'scribe' ? gain : id === 'binder' ? gain : wps / 60;
        const bookRate = Math.max(1e-9, q.books.toNumber());
        const wordRate = Math.max(1e-9, q.words.toNumber());
        const score = this.skill === 'careless' ? this.rand() : ((wps * q.general) / wordRate + (bps * q.general) / bookRate) / price(s, id).toNumber();
        if (!best || score > best.score) best = { id, score };
      }
      if (!best) return;
      const before = d.helpers[best.id];
      if (!hire(s, best.id, 1, this.emit)) return;
      if (before === 0) this.log(`first ${best.id}`);
      else if (nextMilestone(before) === before + 1) this.log(`${best.id} x${before + 1}`);
      if (this.skill === 'careless' && this.rand() < 0.5) return;
    }
  }
  nodes() {
    const s = this.s;
    // Save for the cheapest open node; a hunter goes for shelf space first.
    for (;;) {
      const open = TREE.filter(n => !s.shelves.tree[n.id] && (!n.needs || s.shelves.tree[n.needs]));
      const pick = open.sort((a, b) => a.cost * (this.skill === 'hunter' && a.branch === 'spines' ? 0.4 : 1) - b.cost * (this.skill === 'hunter' && b.branch === 'spines' ? 0.4 : 1))[0];
      if (!pick) { while (buyDeep(s)) this.log(`deep ${s.shelves.deep}`); return; }
      if (!canBuy(s, pick.id)) return;
      buyNode(s, pick.id); this.log(`node ${pick.id}`, true);
    }
  }

  // ---- people, curses, big resets, decrees ----
  people() {
    const s = this.s, c = s.characters;
    if (!c.forgets) return;
    if (['letter_never_sent', 'staff_of_one'].includes(this.target ?? '')) { delete c.jobs.hiring; this.roster = ''; if (this.s.desk.clock > 5) return; }
    for (let i = 0; i < 20; i++) {
      const node = MEMORY_TREE.filter(n => !hasLater(s, n.id) && (!n.needs || hasLater(s, n.needs))).sort((a, b) => a.cost - b.cost)[0];
      const who = Object.values(c.jobs).sort((a, b) => c.met[a].level - c.met[b].level)[0], lv = who ? levelCost(c.met[who].level) : Infinity;
      if (node && node.cost <= lv * 1.5) { if (!canBuyLater(s, node.id)) break; buyLater(s, node.id); this.log(`node ${node.id}`, true); }
      else if (who && train(s, who)) this.log(`level ${who} ${c.met[who].level}`, true);
      else break;
    }
    for (let i = 0; i < 12; i++) { const n = WING_TREE.filter(x => canBuyLater(s, x.id)).sort((a, b) => a.cost - b.cost)[0]; if (!n) break; buyLater(s, n.id); this.log(`node ${n.id}`, true); }
    const jobs = JOBS.filter(j => jobOpen(s, j.id) && !(j.id === 'hiring' && ['letter_never_sent', 'staff_of_one'].includes(this.target ?? ''))).map(j => j.id), ids = Object.keys(c.met), sig = jobs.join() + ids.join() + this.scenes();
    if (sig === this.roster) return;
    this.roster = sig;
    let best: Record<string, string> = {}, top = -1;
    for (let t = 0; t < (this.skill === 'careless' ? 1 : 40); t++) {
      // people with unfinished stories get a seat first, like a curious player would do
      const order = [...ids].sort((a, b) => (c.met[a].scene >= 4 ? 1 : 0) - (c.met[b].scene >= 4 ? 1 : 0) + (this.rand() - 0.5) * 0.9), seats = [...jobs].sort(() => this.rand() - 0.5);
      const plan: Record<string, string> = {}; seats.forEach((j, i) => { if (order[i]) plan[j] = order[i]; });
      const was = c.jobs; c.jobs = plan;
      const v = jobs.reduce((n, j) => n + Math.log(1 + skill(s, j)), 0) + Object.values(plan).filter(p => c.met[p].scene < 4).length * 0.35;
      c.jobs = was;
      if (v > top) { top = v; best = plan; }
    }
    for (const [j, id] of Object.entries(best)) if (c.jobs[j] !== id) assign(s, id, j as never);
  }
  scenes() { return Object.values(this.s.characters.met).filter(m => m.scene >= 4).length; }
  setFire() {
    const s = this.s, c = s.characters;
    const guess = Math.round(this.typical);
    if (this.skill === 'careless') { c.fireAt = Math.max(3, guess); return; }
    let top = -1, best = Math.max(3, guess);
    for (const n of [guess - 6, guess - 3, guess, guess + 2]) { if (n < 2) continue; const t = clone(s); t.characters.fireAt = n; t.stats.away = true; const a = t.shelves.totalAsh; awayWork(t, 3600); const v = t.shelves.totalAsh.minus(a).plus(t.desk.ash.times(0.5)).log10(); if (v > top) { top = v; best = n; } }
    c.fireAt = best;
  }
  curses() {
    const s = this.s;
    if (!s.wing.unwrites) return;
    for (const id of [...s.wing.open]) toggleCurse(s, id);
    const todo = cursesOpen(s).filter(c => !s.wing.beaten[c.id] && c.goal <= this.typical + 2 + Math.floor((this.tries[c.id] ?? 0) / 2)).sort((a, b) => (this.tries[a.id] ?? 0) - (this.tries[b.id] ?? 0) || a.goal - b.goal);
    const pick = this.target ? [] : todo.slice(0, 1);
    if (!pick.length && this.skill === 'hunter') pick.push(...CURSES.filter(c => s.wing.beaten[c.id] && ['hymnal', 'blind_codex'].includes(c.id)).slice(0, lecterns(s)));
    for (const c of pick) if (toggleCurse(s, c.id)) this.tries[c.id] = (this.tries[c.id] ?? 0) + 1;
  }
  bigReset(): boolean {
    const s = this.s;
    if (lastReady(s)) { endStory(s, this.emit); this.log('LAST PAGE', true); this.target = null; return true; }
    if (departReady(s)) { const o = offer(s), only = globalThis.process?.env.POWER?.split(','), pick = only?.find(x => o.includes(x)) ?? o[Math.floor(this.rand() * o.length)] ?? null; if (depart(s, pick, this.emit)) { this.log(`DEPART ${pick}`, true); this.target = null; this.typical = 8; this.roster = ''; return true; } }
    if (unwriteReady(s)) { const g = unwrite(s, this.emit); this.log(`UNWRITE +${g}`, true); this.target = null; this.typical = 8; this.roster = ''; return true; }
    if (forgetReady(s)) { const o = offers(s), g = forget(s, o[0] ?? null, this.emit); this.log(`FORGET +${g} meet ${o[0] ?? '-'}`, true); this.target = null; this.typical = 8; return g !== null; }
    return false;
  }
  decree() {
    const s = this.s, a = s.author;
    if (!a.ended) return;
    for (let i = 0; i < 30; i++) { const n = AUTHOR_TREE.filter(x => !(x.max && (a.tree[x.id] ?? 0) >= x.max)).sort((x, y) => authorCost(s, x.id) - authorCost(s, y.id))[0]; if (!n || !buyAuthor(s, n.id)) break; this.log(`author ${n.id}`); }
    let best: string[] = [], top = -1;
    for (let t = 0; t < 8; t++) {
      const d = clausesOpen(s).map(c => c.id).sort(() => this.rand() - 0.5).slice(0, 3);
      if (decreeProblem(s, d)) continue;
      const c = clone(s); c.author.decree = d; touch(c); const v = evaluate(c, s.shelves.slots, 240, 3600);
      if (v > top) { top = v; best = d; }
    }
    for (const id of [...a.decree]) toggleClause(s, id);
    for (const id of best) toggleClause(s, id);
  }

  // ---- burning ----
  wantBurn(): boolean {
    const s = this.s, d = s.desk, t = this.target;
    if (d.books < 1 && !rulesOf(s).longBook) return false;
    if (t === 'clockmaker' && d.clock < 10800 && d.clock > 600) return false;
    if (t === 'rehearsal' && d.clock < 90) return d.books >= 4;
    const wall = d.book.need.times(d.book.thick).minus(d.book.done).div(rates(s).books.max(1e-9)).abs().toNumber() > 600 && d.clock > 420;
    if (wall && canBurn(s) && (s.author.ended || s.wing.open.length)) return true;
    if (s.author.ended && d.books < decreeTarget(s) && d.clock < 3600) return false;
    if (s.wing.open.some(c => !s.wing.beaten[c] && d.books < CURSES.find(x => x.id === c)!.goal) && d.clock < 2400) return false;
    if (t === 'short_goodbye' && d.clock < 300) return d.books >= 1;
    if (t === 'unfinished') return d.books >= 4 && bookFill(s) >= 0.9;
    if (keepable(s).some(k => k.ok && k.fresh)) return true;
    const ready = keepable(s).some(k => k.ok);
    const node = TREE.filter(n => !s.shelves.tree[n.id] && (!n.needs || s.shelves.tree[n.needs])).sort((a, b) => a.cost - b.cost)[0];
    const pays = node ? s.shelves.ash.plus(d.ash).gte(node.cost) : deepOpen(s) && s.shelves.ash.plus(d.ash).gte(deepCost(s));
    const next = d.book.need.times(d.book.thick).minus(d.book.done).div(rates(s).books.max(1e-9)).toNumber();
    const slow = next > 240; // the next book is a long way off
    return slow && d.clock > 240 && (ready || pays || next > 600 || (deepOpen(s) && d.ash.gt(s.shelves.lastBurn.times(0.5))));
  }
  doBurn() {
    const s = this.s, opts = keepable(s).filter(k => k.ok);
    const pick = opts.find(o => o.id === this.target) ?? opts.sort((a, b) => a.edition - b.edition)[0];
    const res = burn(s, pick?.id ?? null, this.emit);
    if (res) this.typical = this.typical * 0.6 + res.books * 0.4;
    if (res) this.log(`BURN +${res.ash} keep ${pick?.id ?? '-'}${pick && !pick.fresh ? ` ed${pick.edition}` : ''} after ${res.books} books`, true);
  }
  arrange() {
    const s = this.s;
    this.nodes();
    if (!this.evaluating) this.chooseTarget();
    if (!this.evaluating) this.genre();
    const shelf = this.chooseShelf();
    applyShelf(s, shelf);
    if (!this.evaluating) { this.title(); this.town(); this.powers(); this.pets(); this.people(); this.curses(); this.decree(); }
    beginLibrary(s, this.emit);
  }
  /** Puts two untried parents side by side, fills the rest with what it hasn't grown, and picks what it doesn't need. */
  garden() {
    const s = this.s, g = s.garden; if (!gardenOpen(s) || globalThis.process?.env.NOGARDEN) return;
    while (coldEgg(s)) { const i = g.plots.map((p, i) => ({ p, i })).filter(x => x.p?.ready).sort((a, b) => wrapRate(b.p!.id) - wrapRate(a.p!.id) || PLANT[b.p!.id].minutes - PLANT[a.p!.id].minutes)[0]?.i; if (i === undefined || !tuckPlant(s, i)) break; }
    if (pressGarden(s)) this.log('pressed the garden', true);
    const next = PLANTS.find(p => p.of && !g.known[p.id] && p.of.every(o => canGrow(s, o))), pool = plantsKnown(s).sort((a, b) => Number(!!g.raised[a.id]) - Number(!!g.raised[b.id]) || b.tier - a.tier);
    if (next) next.of!.forEach((o, i) => { const was = g.plots.findIndex(p => p?.id === o); if (was === i) return; if (was >= 0) movePlant(s, was, i); else { dig(s, i); plant(s, i, o); } });
    for (let i = next ? 2 : 0; i < plotCount(s); i++) {
      const p = g.plots[i], fresh = pool.find(k => !g.raised[k.id] && !g.plots.some(x => x?.id === k.id));
      if (p?.ready) { pickPlant(s, i); if (fresh) dig(s, i); }
      if (!g.plots[i]) { const k = fresh ?? pool.find(k => !g.plots.some(x => x?.id === k.id)) ?? pool[0]; if (k) plant(s, i, k.id); }
    }
  }
  pour() { const s = this.s; if (!gardenOpen(s) || s.garden.left > 0 || globalThis.process?.env.NOGARDEN) return; const best = Object.keys(s.garden.ink).filter(i => pourSize(s, i) >= 3).sort((a, b) => Number(inkMatches(s, b)) - Number(inkMatches(s, a)))[0]; if (best) pourInk(s, best); }
  /** Whichever kind it knows least, now and then whatever it fancies. */
  genre() {
    const s = this.s; if (!genresOpen(s) || globalThis.process?.env.NOGENRES) return;
    const list = GENRES.map(g => g.id).sort((a, b) => genreLevel(s, a) - genreLevel(s, b)), at = this.skill === 'careless' || this.rand() < 0.3 ? Math.floor(this.rand() * 6) : 0;
    s.genres.pick = s.genres.second = ''; chooseGenre(s, list[at]); if (canBlend(s)) chooseGenre(s, list[at ? 0 : 1]);
  }
  /** Two charred words: a reader's request first, then whatever earns best of a few tries. */
  title() {
    const s = this.s, own = ownedWords(s), want = s.readers.visit?.want;
    if (globalThis.process?.env.NOWORDS || own.length < 2) return;
    if (want && isTitle(want) && want.split(' ').every(x => own.includes(x)) && this.rand() < 0.6) { s.charred.title = want.split(' '); touch(s); return; }
    const pick = () => [...own].sort(() => this.rand() - 0.5).slice(0, 2);
    let best = pick(), top = -1;
    if (this.skill !== 'careless') for (let i = 0; i < 5; i++) {
      const t = i ? pick() : s.charred.title.length === 2 ? s.charred.title : best, c = clone(s); c.charred.title = t; touch(c);
      const v = evaluate(c, s.shelves.slots, 240, 3600); if (v > top) { top = v; best = t; }
    }
    s.charred.title = best; touch(s);
  }
  /** Raise whoever isn't grown; after that, take whoever it feels like. */
  pets() {
    const s = this.s, met = petsMet(s); if (!met.length || globalThis.process?.env.NOPETS) return;
    const young = met.filter(p => stageOf(s, p.id) < 3), pool = young.length ? young : met;
    if (!petMet(s, s.pets.out) || (stageOf(s, s.pets.out) >= 3 && this.rand() < 0.5)) bringOut(s, pool[Math.floor(this.rand() * pool.length)].id);
    for (const p of [...young, ...met]) if (seats(s).length < places(s)) bringOut(s, p.id);
    if (!globalThis.process?.env.NOFUSE) for (const f of [...FUSIONS].sort(() => this.rand() - 0.5)) if (canFuse(s, f.of[0], f.of[1])) { fuse(s, f.of[0], f.of[1]); this.log?.(`first fusion ${f.id}`, true); bringOut(s, f.of[0]); }
    for (const id of onDesk(s)) if (canFeed(s, id) && !s.pets.met[id].taste) feed(s, id, menuFor(s, id)[0] ?? '');
  }
  powers() {
    const s = this.s, ed = (id: string) => s.shelves.owned[id]?.edition ?? 0, top = (l: string[]) => [...l].sort((a, b) => ed(b) - ed(a))[0] ?? '';
    if (!s.rail.powers.length) return;
    if (!s.rail.phoenix) sit(s, 'phoenix', top(seatChoices(s, 'blank')));
    const b = seatChoices(s, 'blank'); sit(s, 'blank', b[Math.floor(this.rand() * b.length)] ?? '');
    sit(s, 'next0', top(seatChoices(s, 'next0'))); sit(s, 'next1', top(seatChoices(s, 'next1')));
  }
  /** Spend lamplight on whatever is cheapest, and between fires try a few swaps. */
  town() {
    const s = this.s;
    if (!townOpen(s) || globalThis.process?.env.NOTOWN) return;
    for (let i = 0; i < 20; i++) {
      const up = BUILDINGS.filter(b => canRaise(s, b.id)).sort((a, b) => upCost(s, a.id) - upCost(s, b.id))[0], left = unbuilt(s), free = s.town.plots.indexOf(null);
      if (left.length && free >= 0 && s.town.light >= buildCost(s)) { const b = left[Math.floor(this.rand() * left.length)]; build(s, b.id, free); this.log(`town builds ${b.id}`); }
      else if (up && (!left.length || upCost(s, up.id) < buildCost(s))) { raise(s, up.id); this.log(`town raises ${up.id} to ${levelOf(s, up.id)}`); }
      else break;
    }
    if (s.phase !== 'shelving' || this.skill === 'careless') return;
    const joy = () => BUILDINGS.reduce((n, b) => n + (levelOf(s, b.id) ? spirits(s, b.id) : 0), 0);
    for (let i = 0; i < 6; i++) { const a = Math.floor(this.rand() * 8), b = Math.floor(this.rand() * 8), was = joy(); if (moveBuilding(s, a, b) && joy() < was) { if (!moveBuilding(s, b, a)) moveBuilding(s, a, b); } }
  }
  reader() {
    const s = this.s, v = s.readers.visit;
    if (!v || !canLend(s)) return;
    const left = v.shown.filter(x => !v.wrong.includes(x));
    lend(s, this.rand() < 0.6 ? v.want : left[Math.floor(this.rand() * left.length)]);
  }
  chooseTarget() {
    const s = this.s, r = rulesOf(s);
    const can = openEndings(s).filter(e => !s.shelves.owned[e.id] && !s.shelves.pile.includes(e.id) && (s.story.seen[e.id] ?? 0) >= (this.skill === 'careless' ? 3 : 2)).map(e => e.id)
      .filter(id => !(r.fixed && id === 'restless_light') && !(r.manual && (id === 'unfinished' || id === 'would_not_close')) && id !== 'locked_door' && id !== 'no_hands'
        && !['night_shift', 'clockmaker', 'borrowed_name', 'second_copy', 'umbrella', 'polite_curse', 'bonfire', 'hungry_atlas'].includes(id) && !(id === 'borrowed_name') && !(id === 'last_proof' && this.typical < 18)
        && !(id === 'staff_of_one' && HELPER_IDS.some(h => h !== 'quill' && s.desk.helpers[h] > 0)));
    this.target = can.length ? can[Math.floor(this.rand() * can.length)] : null;
  }
  chooseShelf(): Shelf {
    const s = this.s, n = slotCount(s), own = ownedIds(s);
    if (this.evaluating) return s.shelves.slots;
    if (this.target === 'understudy') return [];
    if (this.target === 'mirror') { const ps = Object.values(PAIR_BY_KEY).filter(p => p.of.every(i => own.includes(i))); const a = ps[0], b = ps.find(p => a && !p.of.some(i => a.of.includes(i))); if (a && b && n > 1) return [{ a: a.of[0], b: a.of[1] }, { a: b.of[0], b: b.of[1] }]; }
    const random = () => randomShelf(own, n, bindingOpen(s), this.rand);
    if (this.skill === 'careless') return random();
    const tries = this.skill === 'hunter' ? 16 : 5;
    let best: Shelf = s.shelves.slots, score = -1;
    for (let i = 0; i < tries; i++) {
      const shelf = i === 0 ? s.shelves.slots : this.skill === 'hunter' && i % 2 && best.some(Boolean) ? mutate(best, own, n, bindingOpen(s), this.rand) : random();
      // trying a new pair has value of its own
      const novelty = shelf.some(x => x?.b && PAIR_BY_KEY[pairKey(x.a, x.b)] && !(PAIR_BY_KEY[pairKey(x.a, x.b)].id in s.shelves.pairs)) ? 1.03 : 1;
      const v = evaluate(s, shelf, this.skill === 'hunter' ? 360 : 240, 7200) * novelty;
      if (v > score) { score = v; best = shelf; }
    }
    return best;
  }
}

export function applyShelf(s: GameState, shelf: Shelf) {
  s.shelves.slots = Array(slotCount(s)).fill(null); touch(s);
  shelf.forEach((x, i) => { if (!x) return; placeEnding(s, x.a, i); if (x.b) placeEnding(s, x.b, i); });
}
export function randomShelf(own: string[], n: number, bind: boolean, rand: () => number): Shelf {
  const pool = [...own].sort(() => rand() - 0.5), out: Shelf = [];
  for (let i = 0; i < n; i++) { const a = pool.pop(); out.push(a ? { a } : null); }
  if (bind) for (const x of out) if (x && pool.length && rand() < 0.75) {
    const special = pool.find(p => PAIR_BY_KEY[pairKey(x.a, p)]);
    const b = special && rand() < 0.5 ? special : pool[0];
    pool.splice(pool.indexOf(b), 1); x.b = b;
  }
  return out;
}
export function mutate(shelf: Shelf, own: string[], n: number, bind: boolean, rand: () => number): Shelf {
  const out: Shelf = Array.from({ length: n }, (_, i) => (shelf[i] ? { ...shelf[i]! } : null));
  const fresh = randomShelf(own, n, bind, rand), i = Math.floor(rand() * n), take = fresh[i];
  if (!take) return out;
  const used = [take.a, take.b];
  for (let j = 0; j < n; j++) { const x = out[j]; if (!x || j === i) continue; if (used.includes(x.a)) out[j] = x.b && !used.includes(x.b) ? { a: x.b } : null; else if (x.b && used.includes(x.b)) out[j] = { a: x.a }; }
  out[i] = take;
  return out;
}
/** Ash from one library on this shelf: some play, then some time away. */
export function evaluate(s: GameState, shelf: Shelf, live: number, away: number): number {
  const c = clone(s);
  c.phase = 'shelving'; c.stats.bankedAway = 0;
  applyShelf(c, shelf);
  beginLibrary(c);
  const b = new Bot(c, 'sensible', 3, true);
  b.visit(live);
  if (away) awayWork(c, away);
  if (rulesOf(c).manual && canClose(c)) closeBook(c);
  // finished ash plus a share of the open book, so results aren't lumpy
  return Math.log10(1 + c.shelves.totalAsh.minus(s.shelves.totalAsh).toNumber() + c.desk.ash.toNumber() + (rulesOf(c).manual ? 0 : bookFill(c) * BALANCE.worthGrowth ** c.desk.book.index));
}
export const needFor = editionNeed;
