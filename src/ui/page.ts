import { fmt } from '../core/num';
import { STORIES, FRAGMENTS } from '../content/stories';
import { ENDING } from '../content/endings';
import { rates, thickness } from '../core/engine';
import { BALANCE } from '../core/state';
import { rulesOf } from '../core/rules';
import type { GameState } from '../core/types';
import { GENRE, GENRE_OF } from '../content/genres';
import { wholeText } from '../content/pages';
import { pagesDone } from '../core/charred';
import { QUILL } from './art';

const PER_PAGE = BALANCE.lettersPerWord * BALANCE.wordsPerPage;
/** Text of page `n` of a book: the story first, then scraps, cut so each page holds exactly 300 letters. */
function pageText(story: string, whole: boolean, seed: number, n: number, tale = '', kind = '', short: [string, string] | null = null): string {
  const st = STORIES[story] ?? STORIES.ordinary_fire, own = kind ? GENRE[kind].scraps : [];
  const pick = (i: number) => (own.length && i % 2 === 0 ? own[(seed + i / 2) % own.length] : FRAGMENTS[(seed * 7 + i * 5) % FRAGMENTS.length]);
  const parts = [short ? short[1] : whole ? `${st.body} ${st.end}` : `${st.body} . . .`, ...(tale ? [tale] : [])];
  const count = (t: string) => t.replace(/\s/g, '').length;
  let total = parts.reduce((a, p) => a + count(p), 0), i = 0;
  while (total < (n + 1) * PER_PAGE) { const f = pick(i++); parts.push(f); total += count(f); }
  return slice(parts.join('\n'), n * PER_PAGE, PER_PAGE);
}
/** `len` letters starting at letter `from`, with the spaces between them. */
function slice(t: string, from: number, len: number): string {
  let seen = 0, a = -1, i = 0;
  for (; i < t.length; i++) { if (/\s/.test(t[i])) continue; if (seen === from) a = i; seen++; if (seen === from + len) { i++; break; } }
  return a < 0 ? '' : t.slice(a, i);
}
function firstLetters(t: string, n: number): number { let seen = 0; for (let i = 0; i < t.length; i++) if (!/\s/.test(t[i]) && ++seen > n) return i; return t.length; }

/** Every second book of a library with a genre is one of that genre's short ones, so a small shelf of stories isn't read to pieces. */
function shortOne(s: GameState): { kind: string; tale: [string, string] | null } {
  const x = s.genres, n = s.desk.books - s.desk.side + s.shelves.burns; if (!x.pick) return { kind: '', tale: null };
  const kind = x.pick === 'last' ? 'last' : GENRE_OF[s.desk.book.story] ?? '', l = GENRE[kind]?.tales;
  return { kind, tale: l && n % 2 && (s.story.seen[s.desk.book.story] ?? 0) > 2 ? l[((n - 1) / 2) % l.length] : null };
}

export class PageView {
  private key = ''; private text = ''; private shown = -1;
  private ink: HTMLElement; private wet: HTMLElement; private dry: Text; private head: HTMLElement; private foot: HTMLElement; private canvas: HTMLCanvasElement; private cx: CanvasRenderingContext2D; private pens: HTMLElement[];
  private blur = 0; private scroll = 0; private w = 0; private h = 0; private flipped = 0; private lines: string[] = []; private linesFor = ''; private tipX = 40; private tipY = 70; private size = 21;
  /** An open book on the desk: two pages, and the writing runs from the left one to the right. */
  spread = false; private k = 1; private sheet = -1;
  /** Called when a sheet turns. */
  onFlip = () => {};
  constructor(public el: HTMLElement) {
    el.innerHTML = `<div class="p-head"></div><p class="p-ink" aria-live="off"></p><canvas aria-hidden="true"></canvas><div class="p-foot"></div><i class="p-mark" aria-hidden="true"></i>${'<span class="quill"></span>'.repeat(3)}`;
    this.head = el.querySelector('.p-head')!; this.ink = el.querySelector('.p-ink')!; this.foot = el.querySelector('.p-foot')!;
    this.dry = document.createTextNode(''); this.wet = document.createElement('span'); this.wet.className = 'wet'; this.ink.append(this.dry, this.wet);
    this.pens = [...el.querySelectorAll<HTMLElement>('.quill')]; for (const q of this.pens) q.innerHTML = QUILL;
    this.canvas = el.querySelector('canvas')!; this.cx = this.canvas.getContext('2d')!;
    new ResizeObserver(() => this.resize()).observe(el); this.resize(); void document.fonts?.ready.then(() => { this.linesFor = ''; this.shown = -1; });
  }
  private resize() { this.k = this.el.getBoundingClientRect().width / (this.el.offsetWidth || 1) || 1; const k = Math.min(2.5, devicePixelRatio * this.k); this.w = this.el.clientWidth; this.h = this.el.clientHeight; this.canvas.width = this.w * k; this.canvas.height = this.h * k; this.cx.setTransform(k, 0, 0, k, 0, 0); this.linesFor = ''; this.shown = -1; }
  /** Where the nib is, in window pixels. */
  tip() { const b = this.el.getBoundingClientRect(); return { x: b.left + this.tipX * this.k, y: b.top + this.tipY * this.k }; }
  /** The window changed size round it. */
  refit() { this.resize(); }
  update(s: GameState, dt: number, calm: boolean) {
    const b = s.desk.book, pages = b.done.toNumber(), speed = rates(s).books.toNumber();
    const target = speed > 0.5 ? 1 : speed > 0.25 ? 0.5 : 0;
    this.blur += (target - this.blur) * Math.min(1, dt * 3);
    const n = Math.floor(pages + 1e-9), part = Math.min(1, pages - n);
    const whole = !!s.shelves.owned[b.story] || s.desk.found.includes(b.story) || s.shelves.pile.includes(b.story);
    const g = shortOne(s), key = `${b.story}|${s.desk.books - s.desk.side}|${Math.min(n, 1e6)}|${whole}`, busy = this.blur > 0.5;
    if (!busy) {
      this.pens[0].classList.remove('rest');
      if (key !== this.key) { if (this.key && this.shown > 40) this.turn(calm); this.key = key; this.text = pageText(b.story, whole, s.desk.books - s.desk.side + s.shelves.burns * 3, n % 40, wholeText(pagesDone(s).pop()?.key ?? ''), g.kind, g.tale); this.shown = -1; }
      const c = firstLetters(this.text, Math.round(part * PER_PAGE + 1e-6));
      if (c !== this.shown) {
        const grew = c > this.shown && this.shown >= 0; this.shown = c; const cut = Math.max(0, c - 5); this.dry.nodeValue = this.text.slice(0, cut); this.wet.textContent = this.text.slice(cut, c);
        const box = this.el.getBoundingClientRect(), q = this.wet.getClientRects(), r = q[q.length - 1];
        const k = this.k; if (r && c) { this.tipX = (r.right - box.left) / k; this.tipY = (r.top - box.top + r.height * 0.72) / k; } else { const i = this.ink.getBoundingClientRect(); this.tipX = (i.left - box.left) / k + 4; this.tipY = (i.top - box.top) / k + (this.spread ? 18 : 22); }
        this.pen(0, this.tipX, this.tipY, calm); if (grew && !calm) { const q0 = this.pens[0]; q0.classList.remove('dab'); void q0.offsetWidth; q0.classList.add('dab'); }
      }
    } else if ((this.flipped += dt) > 2.6) { this.flipped = 0; this.turn(calm); }
    this.ink.style.opacity = busy ? '0' : '1'; this.canvas.style.opacity = busy ? '1' : '0';
    this.el.classList.toggle('blank', s.desk.totalWords.lt(1) && s.shelves.burns === 0);
    const title = g.tale?.[0] ?? ENDING[b.story]?.title ?? '';
    const head = s.desk.letters.gt(20) || s.shelves.burns ? title : '';
    if (this.head.textContent !== head) this.head.textContent = head;
    const total = Math.max(1, b.need.times(b.thick).toNumber());
    const foot = rulesOf(s).blind ? 'page unknown' : s.desk.books || s.shelves.burns ? (rulesOf(s).manual ? `page ${big(n + 1)}, ${fmt(thickness(s), 1)}× the usual length` : `page ${big(n + 1)} of ${big(Math.ceil(total))}`) : '';
    if (this.foot.textContent !== foot) this.foot.textContent = foot;
    const hands = busy ? Math.min(3, 1 + Math.floor(Math.log10(1 + s.desk.helpers.quill) / 0.95)) : 1;
    for (let i = 0; i < 3; i++) this.pens[i].hidden = i >= hands || (!!rulesOf(s).dark && !s.desk.candle && i > 0);
    if (busy) this.fast(b.story, dt, Math.min(speed, 12), hands, calm);
  }
  private pen(i: number, x: number, y: number, calm: boolean) { const q = this.pens[i]; q.classList.toggle('glide', !calm && !(this.blur > 0.5)); q.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
  /** A finished sheet lifts and turns over the spine. */
  turn(calm: boolean) {
    this.onFlip(); if (calm || document.hidden) return;
    const leaf = document.createElement('div'); leaf.className = 'leaf'; if (this.blur < 0.5) { const t = document.createElement('p'); t.className = 'p-ink'; t.textContent = this.text; leaf.append(t); }
    this.el.append(leaf); setTimeout(() => leaf.remove(), 720);
  }
  /** Fast writing: real lines from the book, with up to three quills finishing them at once. */
  private fast(story: string, dt: number, speed: number, hands: number, calm: boolean) {
    const c = this.cx, { left, room, gap, top, rows, size } = this.plan(); this.size = size; const font = `${this.size}px "IM Fell English", serif`, tag = `${story}|${Math.round(this.w)}|${this.spread}`;
    if (tag !== this.linesFor) {
      this.linesFor = tag; this.lines = []; c.font = font; let line = '';
      for (const w of `${STORIES[story]?.body ?? ''} ${FRAGMENTS.join(' ')}`.split(/\s+/)) { if (c.measureText(`${line} ${w}`).width > room) { this.lines.push(line); line = w; } else line = line ? `${line} ${w}` : w; }
    }
    this.scroll += dt * (calm ? 0.4 : 1.1 + speed * (this.spread ? 0.25 : 0.4));
    const sheet = this.spread ? Math.floor(this.scroll / rows) : -1; if (sheet !== this.sheet) { if (this.sheet >= 0 && sheet > 0) this.turn(calm); this.sheet = sheet; } // a real book fills both pages, and then you turn over
    c.clearRect(0, 0, this.w, this.h); c.font = font; c.textBaseline = 'alphabetic';
    const line = Math.floor(this.scroll), f = this.scroll - line, base = this.spread ? sheet * rows : line, now = this.spread ? line - base : rows - 1, feed = this.spread ? 0 : gap * (1 - Math.min(1, f / 0.16)) ** 2;
    for (let r = 0; r <= now; r++) {
      const text = this.lines[(base + r) % this.lines.length], back = now - r, [x0, y0] = this.spot(r, left, top, gap), y = y0 + feed, seen = back < hands ? Math.min(1, (f + back) / hands) : 1;
      const cut = Math.round(text.length * seen), t = text.slice(0, cut);
      c.globalAlpha = r === 0 && !this.spread ? Math.max(0, 1 - f * 1.4) : 0.72 + 0.28 * (r / rows); c.fillStyle = back < hands ? '#150e22' : '#332013'; c.fillText(t, x0, y);
      if (back < hands) { const x = x0 + c.measureText(t).width + 1; this.pen(back, x, y, calm); if (!back) { this.tipX = x; this.tipY = y; } this.pens[back].style.setProperty('--w', `${Math.sin(this.scroll * 47 + back * 2) * 5}deg`); }
    }
    c.globalAlpha = 1; this.pens.forEach((q, i) => q.classList.toggle('rest', i > now)); // on a fresh sheet, the others wait until there’s a line for them
  }
  /** How the quick writing is laid out: one column, or seven lines on each page of the spread. */
  private plan() {
    if (this.spread) return { left: 30, room: 256, gap: 24, top: 30, rows: 14, size: 17.5 };
    const small = this.w < 480, size = small ? 18 : 21, gap = size * 1.42, top = small ? 66 : 84; return { left: this.w * 0.09 + 8, room: this.w * 0.82 - 8, gap, top, rows: Math.floor((this.h - top - 44) / gap) + 1, size };
  }
  private spot(r: number, left: number, top: number, gap: number): [number, number] { return this.spread && r > 6 ? [left + 302, top + (r - 7) * gap] : [left, top + r * gap]; }
  /** Where each visible letter sits on screen, for the fire to lift. */
  letters(): Glyph[] {
    const out: Glyph[] = [], box = this.el.getBoundingClientRect();
    if (this.blur <= 0.5) {
      for (const node of [this.dry, this.wet.firstChild]) { const t = node?.nodeValue ?? '', r = document.createRange(); for (let i = 0; i < t.length; i++) { if (/\s/.test(t[i])) continue; r.setStart(node!, i); r.setEnd(node!, i + 1); const q = r.getBoundingClientRect(); out.push({ ch: t[i], x: q.left - box.left, y: q.top - box.top + q.height * 0.72, size: parseFloat(getComputedStyle(this.ink).fontSize) * this.k }); } }
      return out;
    }
    const c = this.cx, k = this.k, { left, gap, top, rows } = this.plan(), line = Math.floor(this.scroll), base = this.spread ? Math.floor(line / rows) * rows : line, last = this.spread ? line - base : rows - 1; c.font = `${this.size}px "IM Fell English", serif`;
    for (let r = 0; r <= last; r++) { const t = this.lines[(base + r) % this.lines.length] ?? ''; for (let i = 0; i < t.length; i++) if (t[i] !== ' ') { const [x0, y0] = this.spot(r, left, top, gap); out.push({ ch: t[i], x: (x0 + c.measureText(t.slice(0, i)).width) * k, y: y0 * k, size: this.size * k }); } }
    return out;
  }
  title() { const b = this.el.getBoundingClientRect(), h = this.head.getBoundingClientRect(); return { text: this.head.textContent ?? '', x: h.left - b.left + h.width / 2, y: h.top - b.top + h.height * (this.spread ? 0.72 : 0.6), size: parseFloat(getComputedStyle(this.head).fontSize) * this.k }; }
}
export interface Glyph { ch: string; x: number; y: number; size: number }
const big = (n: number) => (n < 1e4 ? String(n) : n < 1e6 ? `${Math.floor(n / 1000)}K` : n < 1e9 ? `${(n / 1e6).toFixed(1)}M` : n.toExponential(1).replace('+', ''));
