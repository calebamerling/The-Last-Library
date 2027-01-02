// The light in the desk's room. A dark sheet lies over everything (multiplied in) with holes of light in it, and a second sheet
// puts the glow on top (screened). Light is soft, so both are drawn small and stretched, about a dozen times a second.
// Fourteen see-through circles as big as the window looked the same and cost ten times as much.

/** The sheets cover this much of the desk's board, so there's light beyond its edges too. */
const LEFT = -700, TOP = -500, W = 2840, H = 1140, SMALL = 1 / 5;
type RGB = [number, number, number];
/** x, y and reach on the board; how strong. */
interface Pool { x: number; y: number; r: number; a: number }
const POOLS = ['moon', 'hearth', 'one', 'two', 'stoop', 'candle', 'wander'] as const;
type Name = (typeof POOLS)[number];
const SHADE: Record<Name, RGB> = { moon: [169, 196, 236], hearth: [255, 207, 154], one: [255, 241, 208], two: [255, 241, 208], stoop: [255, 230, 176], candle: [255, 243, 214], wander: [207, 230, 255] };
const GLOW: Record<Name, RGB> = { moon: [95, 143, 208], hearth: [255, 106, 36], one: [255, 154, 60], two: [255, 154, 60], stoop: [255, 154, 60], candle: [255, 154, 60], wander: [63, 154, 224] };
/** How a pool fades from its middle to its edge. */
const FADE: [number, number][] = [[0, 1], [0.35, 0.72], [0.7, 0.22], [1, 0]], HOT: [number, number][] = [[0, 1], [0.14, 0.6], [0.34, 0.333], [0.66, 0.11], [1, 0]];
/** Flickers, as [when, how bright] over one round. */
const CANDLE: [number, number][] = [[0, 1], [0.17, 0.9], [0.23, 1], [0.52, 0.94], [0.58, 0.84], [0.63, 1], [0.84, 0.92], [1, 1]];
const HALO: [number, number][] = [[0, 0.62], [0.21, 0.5], [0.27, 0.66], [0.61, 0.48], [0.66, 0.62], [1, 0.62]];
const EMBERS: [number, number][] = [[0, 1], [0.3, 0.86], [0.55, 0.97], [0.78, 0.8], [1, 1]];
const wave = (keys: [number, number][], round: number, t: number) => { const u = (t / round) % 1, i = keys.findIndex(k => k[0] >= u), b = keys[Math.max(1, i)], a = keys[Math.max(1, i) - 1], f = (u - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * f * f * (3 - 2 * f); };
/** Soot on the walls after a fire, in the sheet's own pixels: [x, y, across, down, how black], and the ceiling black right over. */
const SOOT = [[1064, 660, 230, 330, 0.9], [1244, 700, 90, 250, 0.85], [1560, 710, 90, 250, 0.85], [780, 860, 250, 210, 0.78], [1400, 880, 300, 190, 0.7], [1700, 870, 260, 210, 0.78], [1990, 640, 190, 300, 0.85]];
function sootArt(): HTMLCanvasElement {
  const v = document.createElement('canvas'), c = v.getContext('2d')!; v.width = W * SMALL; v.height = H * SMALL; c.scale(SMALL, SMALL);
  const roof = c.createLinearGradient(0, 0, 0, H); for (const [at, a] of [[0.46, 1], [0.54, 0.48], [0.68, 0]]) roof.addColorStop(at, `rgba(8,3,6,${a})`); c.fillStyle = roof; c.fillRect(0, 0, W, H);
  for (const [x, y, rx, ry, a] of SOOT) { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(8,3,6,${a})`); if (a === 0.9) g.addColorStop(0.55, 'rgba(8,3,6,.55)'); g.addColorStop(1, 'rgba(8,3,6,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
  return v;
}
/** The same sum a browser does for hue-rotate, so the glow matches the flames. */
function turned([r, g, b]: RGB, deg: number): RGB {
  if (!deg) return [r, g, b];
  const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180), fit = (v: number) => Math.max(0, Math.min(255, v));
  return [fit(r * (0.213 + c * 0.787 - s * 0.213) + g * (0.715 - c * 0.715 - s * 0.715) + b * (0.072 - c * 0.072 + s * 0.928)),
    fit(r * (0.213 - c * 0.213 + s * 0.143) + g * (0.715 + c * 0.285 + s * 0.14) + b * (0.072 - c * 0.072 - s * 0.283)),
    fit(r * (0.213 - c * 0.213 - s * 0.787) + g * (0.715 - c * 0.715 + s * 0.715) + b * (0.072 + c * 0.928 + s * 0.072))];
}

/** What's lit in the room at the moment. */
export interface Lit { candle: { x: number; y: number } | null; wander: { x: number; y: number } | null; lamps: boolean; door: boolean; fire: boolean; dark: boolean; opening: boolean; ablaze: boolean; flare: boolean; turn: number; soot: number }
export class RoomLight {
  private cx: [CanvasRenderingContext2D, CanvasRenderingContext2D]; private base: RGB = [0, 0, 0]; private now: [Record<Name, Pool>, Record<Name, Pool>] | null = null; private drawn = 0; private settled = false; private was = ''; private black = sootArt(); private soot = 0;
  constructor(dusk: HTMLCanvasElement, gleam: HTMLCanvasElement) { this.cx = [dusk, gleam].map(c => { c.width = W * SMALL; c.height = H * SMALL; return c.getContext('2d', { alpha: false })!; }) as [CanvasRenderingContext2D, CanvasRenderingContext2D]; }
  private want(l: Lit): { base: RGB; pools: [Record<Name, Pool>, Record<Name, Pool>] } {
    const base: RGB = l.ablaze ? [201, 138, 106] : l.dark ? [66, 57, 104] : !l.candle ? (l.lamps ? [80, 69, 119] : [59, 53, 102]) : l.lamps ? [92, 79, 130] : [71, 63, 112];
    const hearth = l.opening ? 0 : l.fire ? 1 : 0.16, lamp = l.lamps ? (l.dark ? 0.1 : 0.85) : 0, c = l.candle ?? { x: 720, y: 366 }, w = l.wander ?? { x: 720, y: 366 }, on = (p: unknown, a: number) => (p ? a : 0);
    return { base, pools: [
      { moon: { x: 700, y: 200, r: 310, a: l.opening ? 0.4 : 0.7 }, hearth: { x: 1290, y: 506, r: 420, a: hearth }, one: { x: 312, y: 160, r: 400, a: lamp }, two: { x: 1030, y: 160, r: 400, a: lamp }, stoop: { x: 116, y: 270, r: 220, a: on(l.door, 0.9) }, candle: { ...c, r: 580, a: on(l.candle, 1) }, wander: { ...w, r: 450, a: on(l.wander, 1) } },
      { moon: { x: 700, y: 200, r: 230, a: l.opening ? 0 : 0.2 }, hearth: { x: 1290, y: 506, r: l.ablaze ? 850 : l.flare ? 560 : 330, a: l.opening ? 0 : l.fire ? 0.9 : 0.05 }, one: { x: 312, y: 132, r: 125, a: lamp * 0.59 }, two: { x: 1030, y: 132, r: 125, a: lamp * 0.59 }, stoop: { x: 116, y: 270, r: 150, a: on(l.door, 0.2) }, candle: { ...c, r: 310, a: on(l.candle, 1) }, wander: { ...w, r: 250, a: on(l.wander, 0.4) } },
    ] };
  }
  /** Call every frame. It draws when something's changing, and otherwise only as often as a flicker needs. */
  tick(t: number, l: Lit, calm: boolean, lean = false) {
    const tag = JSON.stringify(l) + calm; if (tag !== this.was) { this.was = tag; this.settled = false; }
    const first = !this.now; if (!first && t - this.drawn < (!this.settled ? 24 : calm ? 1e9 : lean ? 180 : 82)) return;
    const dt = first ? 9 : Math.min(0.5, (t - this.drawn) / 1000), to = this.want(l); this.drawn = t; if (first) this.now = to.pools; this.soot += (l.soot - this.soot) * (first ? 1 : 1 - Math.exp(-dt / 0.8)); let off = Math.abs(l.soot - this.soot) * 100;
    // the candle is carried quickly, lamps warm up, and the dark takes longer than either
    const quick = 1 - Math.exp(-dt / 0.11), soft = 1 - Math.exp(-dt / (l.flare ? 0.06 : 0.28)), slow = 1 - Math.exp(-dt / 0.45);
    this.base = this.base.map((v, i) => v + (to.base[i] - v) * (first ? 1 : slow)) as RGB; this.base.forEach((v, i) => { off = Math.max(off, Math.abs(to.base[i] - v)); });
    const s = t / 1000, flick = (n: Name, sheet: number) => { const f = (k: [number, number][], round: number, still: number) => (calm ? still : wave(k, round, s)); return n === 'hearth' ? (sheet ? f(EMBERS, 2.3, 0.9) / 0.9 : f(EMBERS, 3.1, 1)) : n === 'candle' ? (sheet ? f(HALO, 3.9, 0.62) : f(CANDLE, 4.7, 1)) : 1; };
    this.cx.forEach((c, sheet) => {
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = sheet ? '#000' : `rgb(${this.base.map(Math.round).join()})`; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(SMALL, 0, 0, SMALL, -LEFT * SMALL, -TOP * SMALL);
      for (const n of POOLS) {
        const p = this.now![sheet][n], g = to.pools[sheet][n]; if (p.a < 0.004) { p.x = g.x; p.y = g.y; } // a flame that's out is picked up where it's wanted
        p.x += (g.x - p.x) * quick; p.y += (g.y - p.y) * quick; p.r += (g.r - p.r) * soft; p.a += (g.a - p.a) * soft; off = Math.max(off, Math.abs(g.a - p.a) * 200, Math.abs(g.x - p.x), Math.abs(g.r - p.r) / 2); if (p.a < 0.004) continue;
        const a = Math.min(1, p.a * flick(n, sheet)), rgb = (sheet && n === 'hearth' ? turned(GLOW.hearth, l.turn) : (sheet ? GLOW : SHADE)[n]).map(Math.round), hot = sheet === 1 && n === 'candle', f = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        for (const [at, v] of hot ? HOT : FADE) f.addColorStop(at, hot && !at ? 'rgba(255,208,138,1)' : `rgba(${rgb.join()},${v})`);
        c.globalAlpha = a; c.fillStyle = f; c.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      if (!sheet && this.soot > 0.004) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = this.soot; c.drawImage(this.black, 0, 0); }
    });
    this.settled = off < 0.5;
  }
}
