import { fmt } from '../core/num';
import { STORIES, FRAGMENTS } from '../content/stories';
import { ENDING } from '../content/endings';
import { rates, thickness } from '../core/engine';
import { BALANCE } from '../core/state';
import { rulesOf } from '../core/rules';
import type { GameState } from '../core/types';

const PER_PAGE = BALANCE.lettersPerWord * BALANCE.wordsPerPage;
/** Text of page `n` of a book: the story first, then scraps, cut so each page holds exactly 300 letters. */
function pageText(story: string, whole: boolean, seed: number, n: number): string {
  const st = STORIES[story] ?? STORIES.ordinary_fire;
  const pick = (i: number) => FRAGMENTS[(seed * 7 + i * 5) % FRAGMENTS.length];
  const parts = [whole ? `${st.body} ${st.end}` : `${st.body} . . .`];
  const count = (t: string) => t.replace(/\s/g, '').length;
  let total = count(parts[0]), i = 0;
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

export class PageView {
  private key = ''; private text = ''; private shown = -1;
  private ink: HTMLElement; private head: HTMLElement; private foot: HTMLElement; private canvas: HTMLCanvasElement; private cx: CanvasRenderingContext2D;
  private blur = 0; private scroll = 0; private w = 0; private h = 0;
  constructor(public el: HTMLElement) {
    el.innerHTML = '<div class="p-head"></div><p class="p-ink" aria-live="off"></p><canvas aria-hidden="true"></canvas><div class="p-foot"></div>';
    this.head = el.querySelector('.p-head')!; this.ink = el.querySelector('.p-ink')!; this.foot = el.querySelector('.p-foot')!;
    this.canvas = el.querySelector('canvas')!; this.cx = this.canvas.getContext('2d')!;
    new ResizeObserver(() => this.size()).observe(el); this.size();
  }
  private size() { const r = this.el.getBoundingClientRect(), k = Math.min(2, devicePixelRatio); this.w = r.width; this.h = r.height; this.canvas.width = r.width * k; this.canvas.height = r.height * k; this.cx.setTransform(k, 0, 0, k, 0, 0); }
  update(s: GameState, dt: number, calm: boolean) {
    const b = s.desk.book, pages = b.done.toNumber(), speed = rates(s).books.toNumber();
    const target = speed > 0.5 ? 1 : speed > 0.25 ? 0.5 : 0;
    this.blur += (target - this.blur) * Math.min(1, dt * 3);
    const n = Math.floor(pages + 1e-9), part = Math.min(1, pages - n);
    const whole = !!s.shelves.owned[b.story] || s.desk.found.includes(b.story) || s.shelves.pile.includes(b.story);
    const key = `${b.story}|${s.desk.books}|${Math.min(n, 1e6)}|${whole}`;
    if (this.blur < 0.95) {
      if (key !== this.key) { this.key = key; this.text = pageText(b.story, whole, s.desk.books + s.shelves.burns * 3, n % 40); this.shown = -1; }
      const c = firstLetters(this.text, Math.round(part * PER_PAGE + 1e-6));
      if (c !== this.shown) { this.shown = c; this.ink.textContent = this.text.slice(0, c); }
    }
    this.ink.style.opacity = String(Math.max(0, 1 - this.blur * 1.3));
    this.el.classList.toggle('blank', s.desk.totalWords.lt(1) && s.shelves.burns === 0);
    const title = ENDING[b.story]?.title ?? '';
    const head = s.desk.letters.gt(20) || s.shelves.burns ? title : '';
    if (this.head.textContent !== head) this.head.textContent = head;
    const total = Math.max(1, b.need.times(b.thick).toNumber());
    const foot = rulesOf(s).blind ? 'page unknown' : s.desk.books || s.shelves.burns ? (rulesOf(s).manual ? `page ${big(n + 1)}, ${fmt(thickness(s), 1)}× the usual length` : `page ${big(n + 1)} of ${big(Math.ceil(total))}`) : '';
    if (this.foot.textContent !== foot) this.foot.textContent = foot;
    this.lines(dt, Math.min(speed, 12), calm);
  }
  /** Fast writing: lines of ink running up the page. */
  private lines(dt: number, speed: number, calm: boolean) {
    const c = this.cx;
    c.clearRect(0, 0, this.w, this.h);
    if (this.blur < 0.05) return;
    this.scroll += dt * (calm ? 0.4 : 1.2 + speed * 0.5);
    const gap = 21, left = this.w * 0.09, right = this.w * 0.91, top = 58, rows = Math.floor((this.h - 100) / gap);
    c.strokeStyle = '#2b1a12'; c.lineWidth = 1.5; c.lineCap = 'round';
    const base = Math.floor(this.scroll), frac = this.scroll - base;
    for (let r = 0; r < rows; r++) {
      const line = base + r, end = r === rows - 1 ? left + (right - left) * frac : right - (hash(line, 99) < 0.14 ? (right - left) * hash(line, 7) * 0.6 : 0);
      c.globalAlpha = this.blur * (0.5 + 0.35 * (r / rows));
      c.beginPath();
      let x = left, w = 0;
      while (x < end) {
        const word = 12 + hash(line, w++) * 46, y = top + r * gap;
        c.moveTo(x, y);
        for (let t = 0; t < word && x + t < end; t += 1.5) c.lineTo(x + t, y + (Math.sin((x + t) * 1.05 + line) * 2.3 + Math.sin((x + t) * 0.37 + line * 3) * 1.7));
        x += word + 8;
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  /** Where each visible letter sits, for the fire to lift. */
  letters(): { ch: string; x: number; y: number }[] {
    const node = this.ink.firstChild, out: { ch: string; x: number; y: number }[] = [], box = this.el.getBoundingClientRect();
    if (node && this.blur < 0.5) {
      const t = node.nodeValue ?? '', r = document.createRange();
      for (let i = 0; i < t.length; i++) { if (/\s/.test(t[i])) continue; r.setStart(node, i); r.setEnd(node, i + 1); const q = r.getBoundingClientRect(); out.push({ ch: t[i], x: q.left - box.left + q.width / 2, y: q.top - box.top + q.height * 0.72 }); }
    } else for (let i = 0; i < 260; i++) out.push({ ch: 'abcdefghiklmnoprstuwy'[Math.floor(Math.random() * 21)], x: this.w * (0.1 + Math.random() * 0.8), y: 60 + Math.random() * (this.h - 110) });
    return out;
  }
}
const big = (n: number) => (n < 1e4 ? String(n) : n < 1e6 ? `${Math.floor(n / 1000)}K` : n < 1e9 ? `${(n / 1e6).toFixed(1)}M` : n.toExponential(1).replace('+', ''));
const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
