// The desk as a room, drawn in code on a 1440 by 900 board. Everything here is a still picture; `deskroom.ts` decides what's in it.
import type { Reader } from '../content/readers';
import type { HelperId } from '../core/types';
import { once, seed } from './townart';

const P = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const L = (d: string, c: string, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const R = (x: number, y: number, w: number, h: number, fill: string, rx = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${rx ? `rx="${rx}"` : ''} fill="${fill}" ${more}/>`;
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');

/** Where things stand. The four tables, left to right, and the shelf the finished books go on. */
export const TABLE = { x: [34, 312, 590, 868], y: 424, w: 258 };
export const CASE = { x: 214, y: 104, w: 300, h: 262, rows: 4 };
const CASE2 = { x: 884, y: 100, w: 246, h: 266, rows: 4 };
const BRIGHT = ['#a8402e', '#2f7560', '#3f62a0', '#c0842c', '#854480', '#2d7a88', '#7c8a38', '#9c5a2e', '#b9a06a'];

// ---------- shelves ----------
export interface Spine { x: number; y: number; w: number; h: number; hue: number; kind: number }
/** Places for books on a case, from the top left. The same every time, so a book never jumps. */
function places(c: typeof CASE, id: string): Spine[] {
  const r = seed(id), out: Spine[] = [], rh = (c.h - 26) / c.rows;
  for (let i = 0; i < c.rows; i++) for (let x = c.x + 16; ;) {
    const w = 9 + Math.floor(r() * 9), h = Math.round((rh - 13) * (0.64 + r() * 0.32)), hue = Math.floor(r() * 97), kind = Math.floor(r() * 4);
    if (x + w > c.x + c.w - 17) break; out.push({ x, y: Math.round(c.y + 20 + i * rh + rh - 9 - h), w, h, hue, kind }); x += w + 1;
  }
  return out;
}
export const SHELF = places(CASE, 'this library'), KEPT = places(CASE2, 'the kept ones');
const bookcase = (c: typeof CASE, tilt: number) => { const rh = (c.h - 26) / c.rows; return `<g transform="rotate(${tilt} ${c.x + c.w / 2} ${c.y + c.h})">${R(c.x, c.y, c.w, c.h, '#6b3e26', 4)}${R(c.x, c.y, 10, c.h, '#94603a')}${many(c.rows, i => R(c.x + 12, c.y + 20 + i * rh, c.w - 24, rh - 8, '#2a1526') + R(c.x + 8, c.y + 20 + (i + 1) * rh - 9, c.w - 16, 9, '#8a5630') + R(c.x + 8, c.y + 20 + (i + 1) * rh - 9, c.w - 16, 2.5, '#c98a4e'))}${P(`M${c.x - 10} ${c.y + 6}q${c.w / 2 + 10}-26 ${c.w + 20} 0v12h${-(c.w + 20)}Z`, '#94603a')}${L(`M${c.x - 10} ${c.y + 6}q${c.w / 2 + 10}-26 ${c.w + 20} 0`, '#c98a4e', 3)}`; };
/** The stories you've kept, one spine each. They outlive every fire. */
const keptBooks = (hues: string[]) => hues.slice(0, KEPT.length).map((c, i) => { const b = KEPT[i]; return `${R(b.x, b.y, b.w, b.h, c, 1.5)}${R(b.x, b.y, b.w * 0.3, b.h, '#fff', 1.5, 'opacity=".14"')}${R(b.x + b.w * 0.78, b.y, b.w * 0.22, b.h, '#1a0820', 0, 'opacity=".3"')}${b.kind ? L(`M${b.x + 1.5} ${b.y + b.h * 0.2}h${b.w - 3}M${b.x + 1.5} ${b.y + b.h * 0.8}h${b.w - 3}`, '#ffd98a', 1.5, 'opacity=".8"') : ''}`; }).join('');

// ---------- the walls ----------
export interface Furniture { kept: string[]; cabinet: boolean; lamps: boolean; rug: string; clock: boolean; cards: number; chain: boolean; gold: boolean }
const lampArt = (x: number, y: number) => `<path d="M${x} -460V${y - 24}" stroke="#3a1c22" stroke-width="3"/>${P(`M${x - 24} ${y}Q${x - 20} ${y - 26} ${x} ${y - 27}T${x + 24} ${y}Z`, '#3f8a72')}${L(`M${x - 24} ${y}Q${x - 20} ${y - 26} ${x} ${y - 27}`, '#8fd0ae', 3)}<ellipse cx="${x}" cy="${y + 1}" rx="17" ry="6" fill="#fff0b8"/>`;
function doorShut(): string {
  const x = 46, y = 148, w = 128, h = 246;
  return P(`M${x - 14} ${y + h}V${y + 56}Q${x + w / 2} ${y - 34} ${x + w + 14} ${y + 56}V${y + h}Z`, '#94603a', 'stroke="#c98a4e" stroke-width="3"') + P(DOORWAY, '#3f7068') + L(`M${x + 32} ${y + 44}V${y + h}M${x + 64} ${y + 28}V${y + h}M${x + 96} ${y + 44}V${y + h}`, '#2c524e', 3)
    + L(`M${x + 4} ${y + 92}h42M${x + 4} ${y + 196}h42`, '#2a1a1e', 9) + `<circle cx="${x + 108}" cy="${y + 150}" r="7" fill="#ffcf7a"/>`;
}
/** The hole in the wall where the door is, and the one where the window is. Used as clip paths too. */
export const DOORWAY = 'M46 394V210Q110 134 174 210V394Z', PANE = 'M582 330V211Q582 112 700 112T818 211V330Z';
function hearthArt(): string {
  const x = 1166, y = 226, w = 246, by = 582, r = seed('hearth'); let st = '';
  for (let j = 0; j < 11; j++) for (let i = -1; i < 7; i++) st += R(x + i * 44 + (j % 2) * 22 + 1.5, y + 26 + j * 30, 41, 27, ['#7a6478', '#84708a', '#6d5870', '#8f7a88'][Math.floor(r() * 4)], 5);
  const c = x + w / 2;
  return `<clipPath id="chimney"><path d="M${x} ${by}L${x + 8} ${y + 24}H${x + w - 8}L${x + w} ${by}Z"/></clipPath><g clip-path="url(#chimney)">${R(x, y, w, by - y, '#4f3f56')}${st}</g>${P(`M${x + 42} ${by}V${y + 122}Q${c} ${y + 58} ${x + w - 42} ${y + 122}V${by}Z`, '#1c0b12', 'stroke="#4a394e" stroke-width="10"')}
  ${L(`M${c - 56} ${by - 10}L${c + 48} ${by - 24}M${c - 46} ${by - 24}L${c + 58} ${by - 8}`, '#5a3320', 17)}${L(`M${c - 56} ${by - 12}L${c + 48} ${by - 27}`, '#8a5330', 5)}${P(`M${x - 22} ${y + 6}h${w + 44}l-10 22H${x - 12}Z`, '#8a5630')}${R(x - 26, y - 4, w + 52, 13, '#b57843', 3)}${R(x - 26, y - 4, w + 52, 4, '#e5a868', 2)}`;
}
/** Chequered panels, stones, a hill of boards: everything that never moves, behind the people. */
export function walls(f: Furniture): string {
  return once(`walls ${JSON.stringify(f)}`, () => {
    const x0 = -700, x1 = 2140, w = x1 - x0, T = TABLE;
    const motif = many(50 * 20, i => { const a = i % 50, b = Math.floor(i / 50) - 11; return `M${a * 58 + x0 + (b & 1) * 29} ${70 + b * 48}q7-11 0-20q-7 9 0 20m-9 3q9-1 9 9q0-10 9-9`; });
    const bare = T.x.map(x => { const top = T.y, c = x + T.w / 2; return `<ellipse cx="${c}" cy="${top + 170}" rx="${T.w * 0.56}" ry="14" fill="url(#pool)"/>${P(`M${x + 14} ${top + 120}l-7 50h20l5-50ZM${x + T.w - 14} ${top + 120}l7 50h-20l-5-50Z`, '#4f2c20')}${P(`M${x + 4} ${top + 8}H${x + T.w - 4}L${x + T.w - 9} ${top + 150}H${x + 9}Z`, '#7c4a2c')}${P(`M${x + 4} ${top + 8}H${x + T.w - 4}V${top + 20}H${x + 4}Z`, '#3a1c1a', 'opacity=".45"')}${L(`M${x + 12} ${top + 52}h${T.w - 30}M${x + 14} ${top + 96}h${T.w - 30}`, '#63371f', 2.5)}${P(`M${x - 9} ${top - 3}Q${c} ${top - 8} ${x + T.w + 9} ${top - 2}V${top + 12}H${x - 9}Z`, '#a9693c')}${L(`M${x - 9} ${top - 3}Q${c} ${top - 8} ${x + T.w + 9} ${top - 2}`, '#e5a868', 3)}`; }).join('');
    const right = f.cabinet ? `${bookcase(CASE2, 1.1)}${keptBooks(f.kept)}${f.chain ? L(`M${CASE2.x + 12} ${CASE2.y + 62}q55 18 111 0t111 0`, '#a98fc4', 3, 'stroke-dasharray="1 7"') : ''}</g>`
      : `<g transform="rotate(3 1000 220)">${R(948, 158, 104, 124, '#94603a', 3)}${R(957, 167, 86, 106, '#d9c9a0')}${P('M967 262q30-62 66 0Z', '#b39a78')}<circle cx="1000" cy="206" r="16" fill="#b39a78"/></g>${L('M912 130l12 30-9 16 15 24', '#16262c', 2.5, 'opacity=".7"')}`;
    const cards = many(Math.min(4, f.cards), i => `<g transform="rotate(${[-7, 5, -4, 8][i]} ${1232 + i * 21} 210)">${R(1222 + i * 21, 196, 26, 27, '#f3e6c4', 1.5)}${R(1224 + i * 21, 198, 22, 15, ['#3f7f96', '#7a6aa0', '#4f8a5a', '#b5603a'][i])}</g>`);
    return `<svg viewBox="${x0} -500 ${w} 1140" aria-hidden="true"><defs><linearGradient id="wallpaper" gradientUnits="userSpaceOnUse" x1="0" y1="54" x2="0" y2="400"><stop stop-color="#3c6a6c"/><stop offset="1" stop-color="#4d8078"/></linearGradient><radialGradient id="pool"><stop stop-color="#0a0410" stop-opacity=".7"/><stop offset="1" stop-color="#0a0410" stop-opacity="0"/></radialGradient></defs>
    ${R(x0, -500, w, 900, 'url(#wallpaper)')}<path d="${motif}" stroke="#8fc0b4" stroke-width="1.600" fill="none" opacity=".16"/>
    ${R(x0, 398, w, 136, '#6b3e30')}${L(`M${x0} 400H${x1}`, '#a9693c', 7)}${many(37, i => R(x0 + 10 + i * 78, 414, 58, 104, '#5a3228', 3, 'stroke="#7c4a34" stroke-width="2"'))}
    ${R(x0, 532, w, 108, '#7a4630')}${many(5, j => L(`M${x0} ${534 + j * 20 + j * j * 3}H${x1}`, '#2c1420', 2.5, 'opacity=".5"'))}${many(36, i => L(`M${720 + (i - 18) * 78} 532L${720 + (i - 18) * 130} 700`, '#2c1420', 2, 'opacity=".28"'))}
    ${P(`M${x0} -500H${x1}V80Q720 60 ${x0} 80Z`, '#4a2a22')}${many(10, i => P(`M${-490 + i * 300} -500h26V94h-34Z`, '#5a3428'))}
    ${bookcase(CASE, -0.8)}</g>${right}${doorShut()}${hearthArt()}${cards}${f.clock ? `${P('M1180 222v-34q0-22 17-22t17 22v34Z', '#94603a')}<circle cx="1197" cy="190" r="12" fill="#fff0cf"/>${L('M1197 182v8l6 3', '#2b1a12', 2)}` : ''}${f.gold ? `<g transform="rotate(-3 860 190)">${R(828, 150, 40, 70, '#c98a4e', 3)}${R(833, 155, 30, 60, '#3a1c30')}${P('M842 208q4-32 16-46-1 26-12 42Z', '#ffd98a')}</g>` : ''}
    ${f.rug ? `<ellipse cx="620" cy="604" rx="570" ry="46" fill="${f.rug}"/><ellipse cx="620" cy="604" rx="542" ry="37" fill="none" stroke="#e0a548" stroke-width="5" stroke-dasharray="16 10"/>` : ''}
    <ellipse cx="1290" cy="580" rx="160" ry="18" fill="url(#pool)"/>${f.lamps ? lampArt(312, 128) + lampArt(1030, 122) : ''}${bare}</svg>`;
  });
}
/** The frame, the sill and the curtains, which go in front of the weather. */
export const windowFrame = () => once('frame', () => {
  const x = 582, y = 112, w = 236, h = 218, c = x + w / 2, drape = (s: number) => { const X = (d: number) => (s < 0 ? x + d : x + w - d); return P(`M${X(-46)} ${y - 8}C${X(26)} ${y + 20} ${X(4)} ${y + 90} ${X(-26)} ${y + 135}C${X(-40)} ${y + 157} ${X(-44)} ${y + h} ${X(-34)} ${y + 254}H${X(-66)}V${y - 8}Z`, '#8f2f3c') + P(`M${X(-46)} ${y - 8}C${X(6)} ${y + 20} ${X(-14)} ${y + 90} ${X(-40)} ${y + 135}L${X(-52)} ${y + 254}H${X(-66)}V${y - 8}Z`, '#6f2233') + L(`M${X(-34)} ${y + 131}q${s * 12} 6 ${s * 24} 2`, '#ffcf7a', 6); };
  return `<svg viewBox="480 60 440 340" aria-hidden="true"><path d="${PANE}" fill="none" stroke="#8a5630" stroke-width="18"/><path d="${PANE}" fill="none" stroke="#c98a4e" stroke-width="3" transform="translate(0 -8)" opacity=".8"/>${L(`M${c} ${y}V${y + h}M${x} ${y + 122}H${x + w}M${x + w * 0.25} ${y + 18}V${y + h}M${x + w * 0.75} ${y + 18}V${y + h}`, '#8a5630', 7)}${R(x - 22, y + h, w + 44, 14, '#94603a', 3)}${R(x - 22, y + h, w + 44, 4, '#d79a5c', 2)}${drape(-1)}${drape(1)}${L(`M${x - 78} ${y - 12}H${x + w + 78}`, '#d79a5c', 8)}</svg>`;
});

// ---------- somebody at the door ----------
const COAT = ['#5d4a7a', '#3f6a6a', '#8a4a3c', '#4a5f8c', '#6a6a3a', '#7a4468'], SKIN = ['#f0c9a0', '#b97a50', '#e3ae82', '#8a5638', '#f4d6b4', '#cf9468'];
const HATS: Record<Reader['hat'], string> = {
  none: '<path d="M143 62c0-16 8-22 17-22s17 6 17 22c-5-8-10-10-17-10s-12 2-17 10Z"/>', bowler: '<path d="M136 56c6-4 42-4 48 0 1 4-49 4-48 0ZM145 54c-2-22 32-22 30 0Z"/>',
  hood: '<path fill-rule="evenodd" d="M134 96c0-40 8-62 26-62s26 22 26 62c-8 5-14-2-14-26 0-12-24-12-24 0 0 24-6 31-14 26Z"/>', bonnet: '<path d="M140 76c-7-26 5-40 20-40s27 14 20 40c-5-2-4-20-20-20s-15 18-20 20Z"/>',
  cap: '<path d="M143 56c-1-20 34-20 34 0l13 4c-2 4-47 2-47-4Z"/>', top: '<path d="M138 54c8-4 36-4 44 0 1 4-45 4-44 0ZM146 52l-2-32h32l-2 32Z"/>',
  umbrella: '<path d="M96 42c10-34 118-34 128 0-10-7-20-7-26 0-8-7-22-7-30 0h-16c-8-7-22-7-30 0-6-7-16-7-26 0ZM159 20h3v20h-3Z"/><path d="M143 62c0-14 8-18 17-18s17 4 17 18Z"/>', bun: '<path d="M143 66c-3-20 6-26 17-26s20 6 17 26c-4-9-9-11-17-11s-13 2-17 11Z"/><circle cx="160" cy="35" r="8.500"/>',
};
/** Somebody standing with their feet at a spot. Each of them always has the same coat, face and hair. */
function guest(r: Reader, x: number, y: number, scale: number, extra = ''): string {
  const k = seed(r.who), coat = COAT[Math.floor(k() * COAT.length)], skin = SKIN[Math.floor(k() * SKIN.length)], hair = ['#3a2a50', '#4a2c22', '#2a2a38', '#6a4a3a'][Math.floor(k() * 4)], s = scale * r.size;
  return `<g class="guest" transform="translate(${x - 160 * s} ${y - 216 * s}) scale(${s})">${P('M160 82c-9 0-10 6-14 9-16 6-22 22-26 62-2 24-3 42-3 62h86c0-20-1-38-3-62-4-40-10-56-26-62-4-3-5-9-14-9Z', coat)}${P('M146 91c-16 6-22 22-26 62-2 24-3 42-3 62h12c0-60 6-100 24-122Z', '#fff', 'opacity=".14"')}<path d="M160 46c10 0 15 8 15 19s-7 21-15 21-15-10-15-21 5-19 15-19Z" fill="${skin}"/><g fill="${hair}">${HATS[r.hat]}</g><circle cx="154.500" cy="67" r="2.200" fill="#1d1009"/><circle cx="166" cy="67" r="2.200" fill="#1d1009"/>${L('M156 76q4.500 3 9 0', '#8a4a3a', 1.8)}${extra}</g>`;
}
/** No story for them yet, so they've found something to read by the stove. */
const stoveReader = (r: Reader) => { const k = seed(r.who), skin = SKIN[Math.floor((k(), k()) * SKIN.length)]; return `<svg class="bystove" viewBox="0 0 120 200" aria-hidden="true"><ellipse cx="60" cy="192" rx="44" ry="7" fill="#0a0410" opacity=".5"/>${guest(r, 60, 194, 1.02, `${P('M134 138L160 146 186 138V112L160 120 134 112Z', '#8f2f3c')}${P('M137 134L160 141V118L137 111Z', '#fbf0d4')}${P('M183 134L160 141V118L183 111Z', '#f0dfb6')}<circle cx="137" cy="134" r="6.500" fill="${skin}"/><circle cx="183" cy="134" r="6.500" fill="${skin}"/>`)}</svg>`; };
/** The door stands open, and there they are. */
export const callerArt = (r: Reader, waiting: boolean) => once(`caller ${r.who} ${waiting}`, () => {
  if (waiting) return stoveReader(r);
  const k = seed(`${r.who} rain`), rain = many(14, () => { const x = 80 + k() * 96, y = 150 + k() * 236; return `M${x.toFixed(0)} ${y.toFixed(0)}l-4 15`; }), who = guest(r, 118, 400, 1.08);
  return `<svg viewBox="20 120 180 280" aria-hidden="true"><clipPath id="doorhole"><path d="${DOORWAY}"/></clipPath><g clip-path="url(#doorhole)"><path d="${DOORWAY}" fill="#27466a"/><path d="M46 340c30-26 54-14 128-34v90H46Z" fill="#1d2f4c"/><circle cx="126" cy="244" r="90" fill="#ffd27a" opacity=".3"/>${L(rain, '#cfe6f2', 1.6, 'opacity=".6"')}${who}</g>${P('M46 394V210Q66 184 84 176V404Z', '#3f7068')}${P('M84 176l5 2V403l-5 1Z', '#2c524e')}${L('M58 200V396M71 186V400', '#2c524e', 2.5)}<circle cx="79" cy="298" r="4.500" fill="#ffcf7a"/></svg>`;
});

// ---------- the people at the tables ----------
const HAIR = ['#4a2c22', '#2a1a1e', '#7a4a28', '#b9a088', '#8f8a94', '#a5552c'];
const COATS: Record<string, string[]> = { typesetter: ['#c0705a', '#5a86a8', '#4a6a8c', '#6a8a5a', '#8a6a9c'], scribe: ['#8a5f9c', '#4f8a86', '#6a5478', '#54688a', '#8c6a4a'], binder: ['#58805a', '#a8603c', '#7a4a40', '#4f6a50', '#5a6a8a'] };
const arm = (x1: number, y1: number, x2: number, y2: number, c: string, skin: string) => L(`M${x1} ${y1}Q${(x1 + x2) / 2 - 6} ${Math.max(y1, y2) + 4} ${x2} ${y2}`, c, 11) + `<circle cx="${x2}" cy="${y2}" r="6" fill="${skin}"/>`;
const sheet = (x: number, y: number, w = 40) => `<g transform="translate(${x} ${y})"><path d="M0 0L${w} 0L${w - 7} -14L8 -14Z" fill="#fbf0d4"/>${L(`M12-10h${w - 24}M10-6h${w - 20}M9-2.600h${w - 24}`, '#8a6a4a', 1.3, 'opacity=".7"')}</g>`;
const pen = (x: number, y: number, k: number, c = '#fff6e0') => `<g class="tool nib"><g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0C6-30 20-62 46-84 50-52 34-22 6-6Z" fill="${c}"/>${L('M-4 8C8-24 24-56 46-84', '#b08a5c', 2.4)}${P('M-4 8l5-10 3 3Z', '#2b1a12')}</g></g>`;
/** One helper, seen over the top of a table. `front` ones have hands, and something in them. */
export const worker = (kind: 'typesetter' | 'scribe' | 'binder', i: number, front: boolean) => once(`worker ${kind} ${i} ${front}`, () => {
  const skin = SKIN[(i * 5 + kind.length) % 6], coat = COATS[kind][i % 5], H = HAIR[(i * 7 + kind.length) % 6], odd = i % 2;
  let hat = '', body = '', face = '<circle cx="-6" cy="-76" r="2.500" fill="#1d1009"/><circle cx="7" cy="-76" r="2.500" fill="#1d1009"/><circle cx="-11" cy="-70" r="3.600" fill="#e0654a" opacity=".4"/><circle cx="12" cy="-70" r="3.600" fill="#e0654a" opacity=".4"/>' + L('M0-75q4 4 0 6', '#8a5238', 1.8);
  if (kind === 'typesetter') { hat = (odd ? P('M-17-78Q-22-100 0-100T17-78Q16-88 8-90-6-86-17-78Z', H) + `<circle cx="0" cy="-103" r="7" fill="${H}"/>` : P('M-17-80Q-20-98 0-99T17-80Q10-90 0-90T-17-80Z', H)) + P('M-20-82Q0-95 20-82L23-76Q0-86-23-76Z', '#57b583') + L('M-20-82Q0-95 20-82', '#2c6a50', 3); body = P('M-9-52L0-42 9-52 5-22H-5Z', '#fff0cf') + L('M-22-36l9 4M22-36l-9 4', '#2a1a1e', 4); }
  if (kind === 'scribe') { hat = P('M-23-62Q-27-104 0-106T23-62Q20-92 0-92T-23-62Z', coat) + L('M-23-62Q-27-104 0-106T23-62', '#ffffff30', 2.5) + L('M-12-88q12-7 24 0', H, 5); body = L('M-14-50Q0-34 14-50', '#ffd98a', 3) + '<circle cx="0" cy="-36" r="4" fill="#ffd98a"/>'; if (odd) face += '<g fill="none" stroke="#ffd98a" stroke-width="1.800"><circle cx="-6" cy="-76" r="6"/><circle cx="8" cy="-76" r="6"/></g>'; }
  if (kind === 'binder') { hat = P('M-18-82Q-18-102 0-102T18-82Q0-90-18-82Z', '#c24a36') + L('M12-98q12 0 11 12', '#c24a36', 6); body = P('M-15-50H15L19 40H-19Z', '#c99b5f') + L('M-15-50L-8-56M15-50L8-56', '#c99b5f', 5) + R(-9, -30, 18, 13, '#a5753f'); face += odd ? P('M-14-72Q-14-52 0-52T14-72Q8-64 0-64T-14-72Z', H) : P('M-10-66Q0-73 10-66 14-60 8-62 0-66-8-62-14-60-10-66Z', H); }
  const L1 = 'AEGMR'[i % 5], L2 = 'bkqsw'[i % 5];
  const tool = !front ? '' : kind === 'typesetter' ? `${arm(-22, -34, -24, -8, coat, skin)}${P('M-44 0l4-13h32l4 13Z', '#8a5630')}${L('M-36-9h24M-38-4h28', '#f3e6c4', 3, 'stroke-dasharray=".1 5"')}<g class="tool settype">${arm(22, -34, 33, -12, coat, skin)}<rect x="24" y="-20" width="20" height="20" rx="2" fill="#e5a868" transform="rotate(-5 34 -10)"/><text x="34" y="-5" font-family="IM Fell English" font-size="16" fill="#4a2418" text-anchor="middle">${L1}</text></g>${R(47, -17, 17, 17, '#c98a4e', 2)}<text x="55.500" y="-4" font-family="IM Fell English" font-size="14" fill="#4a2418" text-anchor="middle">${L2}</text>`
    : kind === 'scribe' ? `${sheet(-22, 0, 50)}${arm(-22, -34, -18, -6, coat, skin)}${arm(22, -34, 12, -10, coat, skin)}${pen(14, -12, 0.42)}${many(1 + (i % 4), q => R(34 + (q % 2) * 3, -5 - q * 5, 34, 5, q % 2 ? '#e2cfa2' : '#fbf0d4'))}`
    : `${arm(-22, -34, -22, -20, coat, skin)}${R(-26, -15, 52, 15, BRIGHT[(i * 3) % 9], 2)}${R(-22, -11, 48, 8, '#fbf0d4')}<g class="tool hammer">${arm(22, -34, 24, -44, coat, skin)}${L('M24-44l10-18', '#8a5630', 5)}${P('M24-68l20 11-5 9-20-11Z', '#9aa0b4')}</g>`;
  return `<svg viewBox="-46 -118 112 122" aria-hidden="true">${P('M-27 44C-30-32-22-56 0-57S30-32 27 44Z', coat)}${P('M-27 44C-30-32-22-56 0-57-12-46-15-20-14 44Z', '#fff', 'opacity=".13"')}${body}<circle cx="0" cy="-76" r="18" fill="${skin}"/>${face}${hat}${tool}</svg>`;
});
/** A quill that writes by itself, and the sheet it's writing on. */
export const quillAt = (i: number) => once(`quill ${i % 5}`, () => `<svg viewBox="-20 -84 64 88" aria-hidden="true">${sheet(-18, 0, 42)}${pen(-2, -12, 0.78, ['#fff6e0', '#e9dcf2', '#ffe9c4', '#dfeef2', '#f6e2d4'][i % 5])}</svg>`);
/** What's on each table whoever's there: ink, type, paper, the press. */
export const clutter = (id: HelperId) => once(`clutter ${id}`, () => {
  const ink = (x: number, c: string) => P(`M${x - 10} 0q-4-15 5-17v-5h10v5q9 2 5 17Z`, c) + L(`M${x - 6}-4q-2-7 3-9`, '#ffffff80', 2.4);
  const all: Record<HelperId, string> = { quill: ink(62, '#33406e') + ink(172, '#6a2f48'), typesetter: R(112, -11, 30, 11, '#8a5630', 2) + R(114, -20, 11, 9, '#e5a868', 1) + R(126, -20, 11, 9, '#c98a4e', 1), scribe: many(4, q => R(112 + (q % 2) * 3, -5 - q * 5, 34, 5, q % 2 ? '#e2cfa2' : '#fbf0d4')),
    binder: `<g transform="translate(106 0)">${R(-4, -7, 40, 7, '#6b3e26')}<path d="M0-7V-46H32V-7M16-46v22" stroke="#6b3e26" stroke-width="6" fill="none"/>${R(2, -26, 28, 6, '#94603a')}${R(3, -19, 26, 12, '#2f7560')}${L('M6-52H26', '#ffcf7a', 5)}</g>` };
  return `<svg viewBox="0 -60 258 62" aria-hidden="true">${all[id]}</svg>`;
});
/** Nobody's in charge here yet. */
export const emptyChair = () => once('chair', () => `<svg viewBox="0 -96 66 100" aria-hidden="true">${P('M8 4V-74Q8-92 33-92T58-74V4H50V-70Q48-82 33-82T16-70V4Z', '#8a5630')}${L('M8 4V-74Q8-92 33-92T58-74', '#c98a4e', 2.5)}${P('M16-58H50V-46H16ZM16-32H50V-22H16Z', '#6b3e26')}${L('M26-82V-22M33-83V-22M40-82V-22', '#6b3e26', 3.5)}</svg>`);
export const dustSheet = () => once('dustsheet', () => `<svg viewBox="0 -100 258 172" aria-hidden="true">${P('M14 4C20-40 50-30 70-64 100-92 130-40 160-50S222-74 244 4l-4 58q-16 12-30 0t-34 2-36-2-36 4-36-4-34 0Z', '#b7a9b8')}${L('M70-60Q62-10 54 50M150-48Q152 0 140 52M200-52Q212-10 214 48', '#8f8098', 4)}</svg>`);

// ---------- light and fire ----------
export const flame = (i: number) => `<svg viewBox="-14 -36 28 42" aria-hidden="true"><path d="M0 4C-13 0-12-14-4-22-4-15 1-15 2-34 13-22 15-4 0 4Z" fill="#f0752a"/><path d="${i % 2 ? 'M0 2C-7-1-6-9-1-14 0-10 3-11 3-18 8-10 8-1 0 2Z' : 'M1 2C-5 0-5-7 0-12 1-9 3-9 4-15 8-8 7 0 1 2Z'}" fill="#ffd977"/></svg>`;
/** Where a fire takes hold: along the tables, up the shelf of new books, and in the curtains. Never the stories you've kept. [x, y of its foot, size] */
export const BLAZE: [number, number, number][] = [[78, 424, 2.6], [150, 426, 3.7], [232, 424, 2.9], [352, 424, 3.2], [430, 426, 2.5], [512, 424, 3.8], [628, 424, 2.7], [704, 426, 3.6], [790, 424, 2.8], [906, 424, 3.5], [984, 426, 2.6], [1062, 424, 3.1],
  [256, 174, 1.7], [330, 174, 2.2], [452, 174, 1.8], [292, 233, 2.1], [410, 233, 1.6], [470, 292, 2.2], [262, 292, 1.9], [366, 351, 2.1], [544, 352, 3], [858, 352, 2.8], [556, 196, 1.9], [846, 210, 2]];
/** The one that stands on a table. Its flame is a separate piece, so it can flicker without redrawing the room. */
export const CANDLE = `<svg viewBox="-30 -104 66 112" aria-hidden="true" class="candle">${P('M-24 0q24 9 48 0l-4-7h-40Z', '#e0a548')}${L('M22-4q16-2 12-14', '#e0a548', 5)}<g class="wax">${P('M-9-6V-50q9-6 18 0V-6Z', '#fff0cc')}${L('M-9-46q-2 14 2 20M9-46q3 9 0 14', '#ffdf9a', 4)}${L('M0-52v-8', '#2b1a12', 2.5)}</g><g class="fl"><path class="o" d="M0-52C-15-56-13-76 0-98 13-76 15-56 0-52Z"/><path class="i" d="M0-54C-8-58-6-70 0-84 7-70 8-58 0-54Z"/></g></svg>`;

// ---------- your own desk ----------
export const BOOK = { x: 412, y: 612, w: 616, h: 196 };
export const woodtop = () => once('woodtop', () => `<svg viewBox="-700 560 2840 640" aria-hidden="true"><defs><linearGradient id="deskfront" x2="0" y2="1"><stop stop-color="#0a0410" stop-opacity="0"/><stop offset="1" stop-color="#0a0410" stop-opacity=".8"/></linearGradient><radialGradient id="desklight" gradientUnits="userSpaceOnUse" cx="720" cy="690" r="640"><stop stop-color="#1c0d1e" stop-opacity="0"/><stop offset=".5" stop-color="#1c0d1e" stop-opacity=".06"/><stop offset="1" stop-color="#1c0d1e" stop-opacity=".5"/></radialGradient><radialGradient id="hearthlight" gradientUnits="userSpaceOnUse" cx="1300" cy="590" r="330"><stop stop-color="#ff8a34" stop-opacity=".4"/><stop offset="1" stop-color="#ff8a34" stop-opacity="0"/></radialGradient></defs>${R(-700, 566, 2840, 34, 'url(#deskfront)')}${P('M-700 606Q720 582 2140 606V1200H-700Z', '#8f5230')}${many(9, i => L(`M-700 ${636 + i * 46 + i * i * 2}Q${500 + i * 90} ${618 + i * 46} 2140 ${640 + i * 46 + i * i * 2}`, '#70391f', 2.4, 'opacity=".55"'))}${L('M180 712q26-12 52 0t-52 0M1230 830q20-9 40 0t-40 0M-200 760q30-12 60 0t-60 0M1660 740q26-10 52 0t-52 0', '#70391f', 2.4, 'opacity=".6"')}${P('M-700 606Q720 582 2140 606V1200H-700Z', 'url(#desklight)')}${P('M-700 606Q720 582 2140 606V1200H-700Z', 'url(#hearthlight)')}${L('M-700 606Q720 582 2140 606', '#eab074', 5)}</svg>`);
const mid = BOOK.x + BOOK.w / 2, side = (s: number) => `M${mid} ${BOOK.y + 10}Q${mid + s * 120} ${BOOK.y - 14} ${mid + s * 300} ${BOOK.y + 2}L${mid + s * 314} ${BOOK.y + BOOK.h}Q${mid + s * 130} ${BOOK.y + BOOK.h - 16} ${mid} ${BOOK.y + BOOK.h + 8}Z`;
export const openBook = () => once('openbook', () => `<svg viewBox="340 590 760 270" aria-hidden="true"><defs><radialGradient id="bookpool"><stop offset=".55" stop-color="#0a0410" stop-opacity=".75"/><stop offset="1" stop-color="#0a0410" stop-opacity="0"/></radialGradient><linearGradient id="leafL"><stop stop-color="#fdf1d2"/><stop offset=".8" stop-color="#f4e2b8"/><stop offset="1" stop-color="#c9aa78"/></linearGradient><linearGradient id="leafR"><stop stop-color="#c9aa78"/><stop offset=".14" stop-color="#f8e8c2"/><stop offset="1" stop-color="#fff5da"/></linearGradient></defs><ellipse cx="${mid}" cy="${BOOK.y + BOOK.h + 10}" rx="370" ry="26" fill="url(#bookpool)"/>${P(`M${BOOK.x - 14} ${BOOK.y + 12}L${BOOK.x - 24} ${BOOK.y + BOOK.h + 14}Q${mid} ${BOOK.y + BOOK.h + 30} ${BOOK.x + BOOK.w + 24} ${BOOK.y + BOOK.h + 14}L${BOOK.x + BOOK.w + 14} ${BOOK.y + 12}Z`, '#8f2f3c')}${L(`M${BOOK.x - 24} ${BOOK.y + BOOK.h + 14}Q${mid} ${BOOK.y + BOOK.h + 30} ${BOOK.x + BOOK.w + 24} ${BOOK.y + BOOK.h + 14}`, '#d9655a', 4)}<g class="sheets">${[10, 6, 2].map((d, i) => P(side(-1), ['#c9b083', '#e0cb9c', '#f0dfb6'][i], `transform="translate(${-d / 2} ${d})"`) + P(side(1), ['#c9b083', '#e0cb9c', '#f0dfb6'][i], `transform="translate(${d / 2} ${d})"`)).join('')}${P(side(-1), 'url(#leafL)')}${P(side(1), 'url(#leafR)')}${L(`M${mid} ${BOOK.y + 10}V${BOOK.y + BOOK.h + 8}`, '#7a4a2c', 2, 'opacity=".4"')}</g></svg>`);
