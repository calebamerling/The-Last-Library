// Pictures for burnt pages and for the people at the door. Every burn and every face in the rain is different.
import { PAGE } from '../content/pages';
import { WORD, titleText } from '../content/words';
import type { Hat, Prop, Reader } from '../content/readers';
import { esc } from './morph';
const c = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** One mark for each word, branded into the cover. */
export const SIGIL: Record<string, string> = {
  fire: 'M24 4c3 10 14 15 14 27a14 14 0 0 1-28 0c0-7 4-10 6-15 3 2 4 5 4 8 4-5 6-12 4-20ZM24 27c3 4 5 6 5 10a5 5 0 0 1-10 0c0-4 2-6 5-10Z',
  clock: c(24, 24, 19) + 'M24 11v13l9 6M24 5v3M24 40v3M5 24h3M40 24h3',
  door: 'M13 44V6h22v38M7 44h34M13 6l14 5v37l-14-4' + c(23, 28, 1.6),
  moth: 'M24 13v24M24 17C13 3 2 11 6 21c3 7 11 7 18 3 7 4 15 4 18-3 4-10-7-18-18-4M24 26c-8 0-12 8-7 13 4 3 7-4 7-9 0 5 3 12 7 9 5-5 1-13-7-13M24 13l-6-8M24 13l6-8' + c(14, 16, 2) + c(34, 16, 2),
  key: c(24, 13, 9) + c(24, 13, 3) + 'M24 22v22M24 43h9v-6h-5M24 33h6',
  river: 'M16 3c12 8-12 13 2 21S4 38 14 45M30 3c12 8-12 13 2 21s-14 14-4 21M22 13c4 4-3 7 0 12',
  soup: 'M5 24h38c0 11-8 18-19 18S5 35 5 24ZM15 42h18M16 18c-4-5 4-7 0-13M24 18c-4-5 4-7 0-13M32 18c-4-5 4-7 0-13',
  ladder: 'M15 45 19 3M33 45 29 3M18 12h12M17 20h14M16.500 28h15M16 36h16',
  salt: 'M24 4 42 14v20L24 44 6 34V14ZM6 14l18 10 18-10M24 24v20M15 9l18 10M33 9 15 19',
  moon: 'M30 4a20 20 0 1 0 13 29A17 17 0 0 1 30 4ZM36 12l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z',
  bell: 'M24 5c-9 0-11 8-11 16 0 8-3 11-6 15h34c-3-4-6-7-6-15 0-8-2-16-11-16ZM24 2v3M19 36a5 5 0 0 0 10 0M4 15c-2 5-2 8 0 13M44 15c2 5 2 8 0 13',
  chair: 'M14 4v40M34 26v18M14 26h20v6H14M14 4h3v22M14 9h9v11h-9',
  patient: 'M13 4h22M13 44h22M15 4c0 12 8 14 8 20s-8 8-8 20M33 4c0 12-8 14-8 20s8 8 8 20M18 40c3-6 9-6 12 0M24 16v2',
  hungry: 'M6 20c6-14 30-14 36 0-6 22-30 22-36 0ZM6 20l5 6 4-7 5 7 4-7 4 7 5-7 4 7 5-6M12 31l4-5 4 6 4-6 4 6 4-6 4 5',
  quiet: 'M5 22c8 13 30 13 38 0M10 28l-4 6M18 32l-2 7M30 32l2 7M38 28l4 6M24 33v7',
  second: 'M10 8h18v24H10ZM20 32v10h18V16H28M15 15h8M15 21h8',
  borrowed: 'M4 28c6-7 12-8 18-4h8c3 0 3 5 0 5h-9M22 29l14-7c4-2 7 2 4 5L26 38H4M28 16V5M23 10l5-5 5 5',
  burning: 'M14 45 32 27l4 4-18 14ZM35 27c-5-6 3-9 1-17 8 5 10 13 5 18M26 12l-3-5M19 20l-6-2',
  forgotten: 'M15 16c0-14 20-14 20 0 0 8-11 8-11 17' + c(24, 41, 1.8) + 'M5 24l5 1M43 24l-5 1M9 38l4-3M39 38l-4-3',
  drowned: 'M3 16c5-5 9-5 14 0s9 5 14 0 9-5 14 0M12 25v17h24V25M12 31h24M18 31v7M24 31v7M30 31v7' + c(38, 6, 2),
  brave: 'M24 4 41 10v13c0 11-8 17-17 21C15 40 7 34 7 23V10ZM24 15c-4-6-11 0-7 6l7 9 7-9c4-6-3-12-7-6Z',
  small: c(24, 38, 3) + 'M4 44h40M24 30V6M19 11l5-5 5 5M12 44V30M36 44V30',
  honest: 'M24 4c-9 0-13 7-13 15s4 15 13 15 13-7 13-15S33 4 24 4ZM24 34v10M16 44h16M18 20l4 5 8-10',
  late: 'M4 34h40M8 34V18h24v16M32 24h7l5 6v4M13 18v-6h5v6' + c(15, 38, 4) + c(34, 38, 4) + 'M38 6l3 3M44 4v5M36 13h5',
};
export const sigil = (id: string, cls = '') => `<svg viewBox="0 0 48 48" aria-hidden="true" class="sigil ${cls}"><path d="${SIGIL[id] ?? SIGIL.forgotten}"/></svg>`;
function seeded(key: string) { let h = 2166136261; for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return () => { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; }; }
/** A sheet with bitten edges, and one corner the fire got to first. */
function torn(key: string, bite: number, rough: number): string {
  const r = seeded(key), corner = Math.floor(r() * 4), cx = corner % 2 ? 100 : 0, cy = corner > 1 ? 100 : 0, pts: string[] = [], n = 13;
  const put = (x: number, y: number) => { const d = Math.hypot(x - cx, y - cy), eat = Math.max(0, 1 - d / 42) * bite * (0.6 + r() * 0.7), j = r() * rough; const ix = x < 50 ? 1 : -1, iy = y < 50 ? 1 : -1; const ex = x === 0 || x === 100 ? 1 : 0, ey = y === 0 || y === 100 ? 1 : 0; pts.push(`${(x + ix * (ex * j + eat * (cx === x || ex ? 1 : 0.4))).toFixed(1)}% ${(y + iy * (ey * j + eat * (cy === y || ey ? 1 : 0.4))).toFixed(1)}%`); };
  for (let i = 0; i < n; i++) put((i / n) * 100, 0); for (let i = 0; i < n; i++) put(100, (i / n) * 100); for (let i = 0; i < n; i++) put(100 - (i / n) * 100, 100); for (let i = 0; i < n; i++) put(0, 100 - (i / n) * 100);
  return `polygon(${pts.join(',')})`;
}
function cracks(key: string): string {
  const r = seeded(`${key}!`); let d = '';
  for (let k = 0; k < 4; k++) { let x = r() > 0.5 ? 0 : 100, y = r() * 140, a = (x ? Math.PI : 0) + (r() - 0.5); d += `M${x} ${y.toFixed(0)}`; for (let i = 0; i < 6; i++) { a += (r() - 0.5) * 1.5; x += Math.cos(a) * (5 + r() * 8); y += Math.sin(a) * (5 + r() * 9); d += `L${x.toFixed(0)} ${y.toFixed(0)}`; if (r() > 0.66) { const b = a + (r() > 0.5 ? 1 : -1); d += `l${(Math.cos(b) * 9).toFixed(0)} ${(Math.sin(b) * 9).toFixed(0)}M${x.toFixed(0)} ${y.toFixed(0)}`; } } }
  return `<svg viewBox="0 0 100 140" preserveAspectRatio="none" class="cracks" aria-hidden="true"><path d="${d}"/></svg>`;
}
const memo = new Map<string, string>();
const keep = (key: string, make: () => string) => { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; };
/** The book a title makes: first word's mark large, second word's small, burnt its own way. */
export function tome(a: string, b: string, cls = ''): string {
  return keep(`t ${a} ${b} ${cls}`, () => `<span class="tome ${`${a} ${b}` in PAGE ? 'true' : ''} ${cls}" aria-hidden="true" style="--a:${WORD[a]?.hue ?? '#777'};--b:${WORD[b]?.hue ?? '#777'};--cut:${torn(`${a}-${b}`, 17, 2.6)}"><i class="rim"></i><span class="skin">${cracks(a + b)}${sigil(a, 'lead')}<b>${esc(titleText(a, b))}</b>${sigil(b, 'wee')}</span></span>`);
}
/** A word on its scrap of paper, with how many copies you have. */
export function scrap(id: string, have = 0): string {
  return keep(`s ${id} ${have}`, () => { const tilt = (seeded(id)() - 0.5) * 7; return `<span class="scrap" style="--a:${WORD[id]?.hue ?? '#777'};--tilt:${tilt.toFixed(1)}deg;--cut:${torn(id, 9, 7)}"><i class="rim"></i><span class="skin">${sigil(id)}<b>${esc(WORD[id]?.text ?? '?')}</b>${have ? `<small>×${have}</small>` : ''}</span></span>`; });
}

// ---------- the doorway ----------
const HAT: Record<Hat, string> = {
  none: '<path d="M143 62c0-16 8-22 17-22s17 6 17 22c-5-8-10-10-17-10s-12 2-17 10Z"/>',
  bowler: '<path d="M136 56c6-4 42-4 48 0 1 4-49 4-48 0ZM145 54c-2-22 32-22 30 0Z"/>',
  hood: '<path d="M134 96c0-40 8-62 26-62s26 22 26 62c-8 5-14-2-14-26 0-12-24-12-24 0 0 24-6 31-14 26Z"/>',
  bonnet: '<path d="M140 76c-7-26 5-40 20-40s27 14 20 40c-5-2-4-20-20-20s-15 18-20 20ZM176 70l9 12-11-3Z"/>',
  cap: '<path d="M143 56c-1-20 34-20 34 0l13 4c-2 4-47 2-47-4Z"/>',
  top: '<path d="M138 54c8-4 36-4 44 0 1 4-45 4-44 0ZM146 52l-2-32h32l-2 32Z"/>',
  umbrella: '<path d="M96 42c10-34 118-34 128 0-10-7-20-7-26 0-8-7-22-7-30 0h-16c-8-7-22-7-30 0-6-7-16-7-26 0ZM159 20h3v104h-3Z"/><path d="M143 62c0-14 8-18 17-18s17 4 17 18Z"/>',
  bun: '<path d="M143 66c-3-20 6-26 17-26s20 6 17 26c-4-9-9-11-17-11s-13 2-17 11Z"/><circle cx="160" cy="35" r="8.500"/>',
};
const PROP: Record<Prop, [string, string]> = {
  none: ['', ''],
  case: ['<path d="M189 168h40v32h-40ZM202 168v-8h14v8h-4v-4h-6v4Z"/>', '<path d="M189 181h40M208 178v7"/>'],
  lamp: ['<path d="M196 150h20l3 30h-26ZM199 150c0-16 14-16 14 0h-3c0-10-8-10-8 0Z"/>', '<path class="flame2" d="M206 176c-7-6-1-10 0-17 2 6 8 11 0 17Z"/>'],
  loaf: ['<path d="M127 128c8-12 62-16 66-4 3 10-58 20-66 4Z"/>', '<path d="M142 124l5 7M156 120l5 8M170 118l5 8"/>'],
  board: ['<path d="M172 112l34-6 6 42-34 6Z"/>', '<path d="M180 120l20-3M181 128l20-3M182 136l13-2"/>'],
  chair: ['<path d="M194 130h5v36h26v44h-5v-34h-21v34h-5Z"/>', '<path d="M199 142h12v12h-12"/>'],
  letter: ['<path d="M172 118l34-4 3 23-34 4Z"/>', '<path d="M173 119l18 12 15-16"/>'],
  box: ['<path d="M134 122h52v30h-52Z"/>', '<path d="M134 132h52M160 122v30M160 122c-12-12-18 0 0 0 18 0 12-12 0 0Z"/>'],
};
const WEATHER = ['rain', 'snow', 'stars', 'leaves'] as const;
function sky(key: string): string {
  const r = seeded(`${key}?`), kind = WEATHER[Math.floor(r() * 4)]; let d = '';
  for (let i = 0; i < 34; i++) {
    const x = 96 + r() * 128, y = r() * 200;
    for (const dy of kind === 'stars' ? [0] : [0, -200]) d += kind === 'rain' ? `<path d="M${x.toFixed(0)} ${(y + dy).toFixed(0)}l-3 13"/>` : kind === 'snow' ? `<circle cx="${x.toFixed(0)}" cy="${(y + dy).toFixed(0)}" r="${(0.8 + r() * 1.3).toFixed(1)}"/>` : kind === 'stars' ? `<circle cx="${x.toFixed(0)}" cy="${(y * 0.55).toFixed(0)}" r="${(0.5 + r()).toFixed(1)}" style="animation-delay:${(-r() * 4).toFixed(1)}s"/>` : i % 3 ? '' : `<path d="M${x.toFixed(0)} ${(y + dy).toFixed(0)}q5-5 9 0-5 5-9 0Z"/>`;
  }
  return `<g class="sky ${kind}">${d}</g>`;
}
/** Somebody on the step, lit from inside by your candle. */
export function doorway(r: Reader, key: string, cls = ''): string {
  return keep(`d ${key} ${r.who} ${cls}`, () => {
    const side = (d: string) => (['case', 'chair', 'lamp'].includes(r.prop) ? `<g transform="translate(326 0) scale(-1 1)">${d}</g>` : d); // clear of the open door
    const head = 46 * r.size + 215 * (1 - r.size);
    const body = '<path d="M160 82c-9 0-10 6-14 9-16 6-22 22-26 62-2 24-3 42-3 62h86c0-20-1-38-3-62-4-40-10-56-26-62-4-3-5-9-14-9Z"/><path d="M160 46c10 0 15 8 15 19s-7 21-15 21-15-10-15-21 5-19 15-19Z"/>' + HAT[r.hat] + side(PROP[r.prop][0]);
    const at = `translate(${(160 * (1 - r.size)).toFixed(1)} ${(215 * (1 - r.size)).toFixed(1)}) scale(${r.size})`;
    return `<span class="doorway ${cls}" aria-hidden="true"><svg viewBox="${cls === 'mini' ? `98 ${(head - 26).toFixed(0)} 124 114` : '60 0 200 226'}" preserveAspectRatio="${cls === 'mini' ? 'xMidYMid slice' : 'xMidYMax meet'}">
<path class="wall" d="M-600 -60h1520v300H-600Z"/><path class="planks" d="M-96 0v226M-54 0v226M-12 0v226M30 0v226M72 0v226M248 0v226M290 0v226M332 0v226M374 0v226M416 0v226"/>
<svg x="92" y="8" width="136" height="208" viewBox="92 8 136 208"><path class="night" d="M92 216V74a68 66 0 0 1 136 0v142Z"/><path class="hills" d="M92 178c24-20 44-12 66-20 26-8 44 10 70 4v54H92Z"/><circle class="lampfar" cx="208" cy="150" r="2.500"/>${sky(key)}
<g class="caller"><g transform="${at}"><g class="edge" transform="translate(-2.5 -1)">${body}</g><g class="shape">${body}</g><g class="shine">${side(PROP[r.prop][1])}</g>${r.hat === 'hood' && r.size > 1 ? '' : '<path class="eyes" d="M153 66v2M166 66v2"/>'}</g></g></svg>
<path class="frame" d="M92 218V74a68 66 0 0 1 136 0v144"/><path class="step" d="M-600 214h1520v20H-600Z"/><path class="leafdoor" d="M228 218V72c-3-18-12-32-22-42l-3 2v194Z"/><circle class="knob" cx="210" cy="140" r="3.200"/></svg></span>`;
  });
}
/** The bitten edge of a whole page. Gentler than a scrap's, so the words stay readable. */
export const leafCut = (key: string) => keep(`leaf ${key}`, () => torn(key, 3.5, 1.1));
