// The only file that knows which big-number library is used.
import Decimal from 'break_infinity.js';
export type Num = Decimal;
export const N = (v: number | string | Decimal): Num => new Decimal(v);
export const isNum = (v: unknown): v is Num => v instanceof Decimal;
export const ZERO = N(0);

const SMALL = ['', 'K', 'M', 'B', 'T'];
/** 950, 12.3K, 4.56M ... then 1.23e18. */
let hidden = false;
/** The Unopened Book hides every number on screen. */
export const hideNumbers = (on: boolean) => { hidden = on; };
export function fmt(v: number | Num, places = 0): string {
  if (hidden) return '▒▒';
  const d = isNum(v) ? v : N(v);
  if (d.lt(0)) return '-' + fmt(d.neg(), places);
  if (d.lt(1000)) {
    const n = d.toNumber();
    return places && n < 100 && n % 1 > 0.001 ? n.toFixed(places) : String(Math.floor(n + 1e-9));
  }
  if (d.gte(1e15)) {
    const e = d.exponent;
    return `${d.mantissa.toFixed(2)}e${e >= 1e6 ? fmt(e) : e}`;
  }
  const tier = Math.floor(d.exponent / 3);
  const n = d.toNumber() / 10 ** (tier * 3);
  return (n >= 100 ? Math.floor(n).toString() : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + SMALL[tier];
}
export function fmtTime(s: number): string {
  if (!isFinite(s)) return 'a very long time';
  s = Math.max(0, Math.round(s));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m${s % 60 && s < 600 ? ` ${s % 60}s` : ''}`;
  if (s < 86400) return `${Math.floor(s / 3600)}h${Math.floor((s % 3600) / 60) ? ` ${Math.floor((s % 3600) / 60)}m` : ''}`;
  const d = Math.floor(s / 86400); return d < 1000 ? `${d}d ${Math.floor((s % 86400) / 3600)}h` : `${fmt(d)}d`;
}
