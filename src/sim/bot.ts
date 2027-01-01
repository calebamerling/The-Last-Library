// A scripted player. It uses only the actions a person has.
import { ENDINGS } from '../content/endings';
import { PAIR_BY_KEY, pairKey } from '../content/pairs';
import { TREE } from '../content/tree';
import { advance, bookFill, canClose, canHire, canMoveCandle, closeBook, hire, moveCandle, nextMilestone, press, price, rates, thickness, toggleLamp } from '../core/engine';
import { beginLibrary, bindingOpen, burn, buyNode, canBurn, canBuy, editionNeed, keepable, ownedIds, placeEnding, slotCount } from '../core/shelves';
import { deserialize, serialize } from '../core/save';
import { rulesOf } from '../core/rules';
import { BALANCE, HELPERS } from '../core/state';
import { HELPER_IDS, type GameEvent, type GameState, type ShelfSlot, type Stage } from '../core/types';

export type Skill = 'careless' | 'sensible' | 'hunter';
export type Shelf = (ShelfSlot | null)[];
export const clone = (s: GameState) => deserialize(serialize(s));
export const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };

export class Bot {
  target: string | null = null;
  lastBurnBook = 0;
  rand: () => number;
  log: (what: string, big?: boolean) => void = () => {};
  emit = (e: GameEvent) => {
    if (e.type === 'book') this.log('book');
    else this.log(`${e.type} ${e.id}`, e.type !== 'reveal');
  };
  constructor(public s: GameState, public skill: Skill, seed = 7, public evaluating = false) { this.rand = rng(seed); }

  // ---- one visit ----
  visit(seconds: number) {
    let t = 0;
    while (t < seconds) {
      if (this.s.phase === 'shelving') { this.arrange(); t += this.evaluating ? 0 : 20; this.spend(20); }
      const dt = this.s.desk.clock < 120 ? 1 : 3;
      this.act(dt);
      t += dt; this.spend(dt);
    }
    this.leave();
  }
  spend(dt: number) { if (!this.evaluating) this.s.stats.playTime += dt; }

  act(dt: number) {
    const s = this.s, d = s.desk, r = rulesOf(s);
    // pressing: when it matters, or when something wants it
    const q = rates(s);
    const useful = q.press.times(3).gt(q.letters.times(0.15)) && d.totalWords.lt(3000);
    const wants = this.target === 'insistent_hand' || (r.pressPush > 0 && !r.still) || r.recruit > 0;
    if (useful || wants) for (let i = 0; i < dt * 3; i++) press(s, this.emit);
    advance(s, dt, this.emit);
    this.candle();
    this.hiring();
    if (r.manual && canClose(s) && (thickness(s) >= 6 || this.wantBurn())) { closeBook(s, this.emit); }
    if (s.shelves.oil > 30 && r.lamp && !d.lampOn) toggleLamp(s);
    if (!this.evaluating) { this.nodes(); if (canBurn(s) && this.wantBurn()) this.doBurn(); }
  }

  candle() {
    const s = this.s, d = s.desk, r = rulesOf(s);
    if (!s.stats.reveal.candle) return;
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
    if (canMoveCandle(s) && s.stats.reveal.candle && !rulesOf(s).dark && this.target !== 'dark_chapter' && this.target !== 'faithful_moth') moveCandle(s, this.skill === 'careless' ? 'books' : 'words');
    if (canMoveCandle(s, 'wander')) moveCandle(s, 'books', 'wander');
  }

  hiring() {
    const s = this.s, d = s.desk, r = rulesOf(s);
    if (this.target === 'miser' && !d.found.includes('miser') && HELPER_IDS.reduce((n, h) => n + d.helpers[h], 0) >= 20) return;
    for (let i = 0; i < 40; i++) {
      let best: { id: (typeof HELPER_IDS)[number]; score: number } | null = null;
      const q = rates(s);
      for (const id of HELPER_IDS) {
        if (!canHire(s, id)) continue;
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
      if (!pick || !canBuy(s, pick.id)) return;
      buyNode(s, pick.id); this.log(`node ${pick.id}`, true);
    }
  }

  // ---- burning ----
  wantBurn(): boolean {
    const s = this.s, d = s.desk, t = this.target;
    if (d.books < 1 && !rulesOf(s).longBook) return false;
    if (t === 'short_goodbye' && d.clock < 300) return d.books >= 1;
    if (t === 'unfinished') return d.books >= 4 && bookFill(s) >= 0.9;
    if (keepable(s).some(k => k.ok && k.fresh)) return true;
    const ready = keepable(s).some(k => k.ok);
    const node = TREE.filter(n => !s.shelves.tree[n.id] && (!n.needs || s.shelves.tree[n.needs])).sort((a, b) => a.cost - b.cost)[0];
    const pays = node ? s.shelves.ash.plus(d.ash).gte(node.cost) : false;
    const next = d.book.need.times(d.book.thick).minus(d.book.done).div(rates(s).books.max(1e-9)).toNumber();
    const slow = next > 240; // the next book is a long way off
    return slow && d.clock > 300 && (ready || pays || next > 900);
  }
  doBurn() {
    const s = this.s, opts = keepable(s).filter(k => k.ok);
    const pick = opts.find(o => o.id === this.target) ?? opts.sort((a, b) => a.edition - b.edition)[0];
    const res = burn(s, pick?.id ?? null, this.emit);
    if (res) this.log(`BURN +${res.ash} keep ${pick?.id ?? '-'}${pick && !pick.fresh ? ` ed${pick.edition}` : ''} after ${res.books} books`, true);
  }
  arrange() {
    const s = this.s;
    this.nodes();
    const shelf = this.chooseShelf();
    applyShelf(s, shelf);
    this.chooseTarget();
    beginLibrary(s, this.emit);
  }
  chooseTarget() {
    const s = this.s, r = rulesOf(s);
    const can = ENDINGS.filter(e => !s.shelves.owned[e.id] && !s.shelves.pile.includes(e.id) && (s.story.seen[e.id] ?? 0) >= (this.skill === 'careless' ? 3 : 2)).map(e => e.id)
      .filter(id => !(r.fixed && id === 'restless_light') && !(r.manual && (id === 'unfinished' || id === 'would_not_close')) && id !== 'locked_door' && id !== 'no_hands'
        && !(id === 'staff_of_one' && HELPER_IDS.some(h => h !== 'quill' && s.desk.helpers[h] > 0)));
    this.target = can.length ? can[Math.floor(this.rand() * can.length)] : null;
  }
  chooseShelf(): Shelf {
    const s = this.s, n = slotCount(s), own = ownedIds(s);
    if (this.evaluating) return s.shelves.slots;
    const random = () => randomShelf(own, n, bindingOpen(s), this.rand);
    if (this.skill === 'careless') return random();
    const tries = this.skill === 'hunter' ? 24 : 6;
    let best: Shelf = s.shelves.slots, score = -1;
    for (let i = 0; i < tries; i++) {
      const shelf = i === 0 ? s.shelves.slots : this.skill === 'hunter' && i % 2 && best.some(Boolean) ? mutate(best, own, n, bindingOpen(s), this.rand) : random();
      // trying a new pair has value of its own
      const novelty = shelf.some(x => x?.b && PAIR_BY_KEY[pairKey(x.a, x.b)] && !(PAIR_BY_KEY[pairKey(x.a, x.b)].id in s.shelves.pairs)) ? 1.3 : 1;
      const v = evaluate(s, shelf, this.skill === 'hunter' ? 360 : 240, 7200) * novelty;
      if (v > score) { score = v; best = shelf; }
    }
    return best;
  }
}

export function applyShelf(s: GameState, shelf: Shelf) {
  s.shelves.slots = Array(slotCount(s)).fill(null);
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
  if (away) advance(c, away);
  if (rulesOf(c).manual && canClose(c)) closeBook(c);
  // finished ash plus a share of the open book, so results aren't lumpy
  return c.desk.ash.toNumber() + (rulesOf(c).manual ? 0 : bookFill(c) * BALANCE.worthGrowth ** c.desk.book.index);
}
export const needFor = editionNeed;
