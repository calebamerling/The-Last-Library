// The other rooms, drawn in code on a 1440 by 760 board that runs on past its edges. Still pictures, with their light painted in.
import { BRIGHT, CANDLE, L, P, R, bookcase, flame, lampArt, many } from './deskart';
import { dusk } from './light';
import { once, seed } from './townart';

export const PLACE = { w: 1440, h: 760 };
const X0 = -700, W = 2840, Y0 = -500, H = 1900, X1 = X0 + W;
interface Shell { top: string; low: string; motif: string; panel: string; panelEdge: string; rail: string; floor: string; beam: string; line: number }
/** Wallpaper, panelling, boards and beams. */
function shell(id: string, c: Shell): string {
  const f = c.line, motif = many(50 * 20, i => { const a = i % 50, b = Math.floor(i / 50) - 11; return `M${a * 58 + X0 + (b & 1) * 29} ${20 + b * 48}q7-11 0-20q-7 9 0 20m-9 3q9-1 9 9q0-10 9-9`; });
  return `<defs><linearGradient id="${id}wall" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${f - 90}"><stop stop-color="${c.top}"/><stop offset="1" stop-color="${c.low}"/></linearGradient><radialGradient id="${id}pool"><stop stop-color="#0a0410" stop-opacity=".7"/><stop offset="1" stop-color="#0a0410" stop-opacity="0"/></radialGradient></defs>
  ${R(X0, Y0, W, f - Y0, `url(#${id}wall)`)}<path d="${motif}" stroke="${c.motif}" stroke-width="1.6" fill="none" opacity=".16"/>
  ${R(X0, f - 110, W, 110, c.panel)}${L(`M${X0} ${f - 109}H${X1}`, c.rail, 7)}${many(37, i => R(X0 + 10 + i * 78, f - 95, 58, 80, '#00000026', 3, `stroke="${c.panelEdge}" stroke-width="2"`))}
  ${R(X0, f, W, Y0 + H - f, c.floor)}${many(12, j => L(`M${X0} ${f + 4 + j * 26 + j * j * 4}H${X1}`, '#1c0c16', 2.5, 'opacity=".45"'))}${many(36, i => L(`M${720 + (i - 18) * 78} ${f}L${720 + (i - 18) * 210} ${f + 420}`, '#1c0c16', 2, 'opacity=".25"'))}
  ${P(`M${X0} ${Y0}H${X1}V16Q720-4 ${X0} 16Z`, c.beam)}${many(10, i => P(`M${-490 + i * 300} ${Y0}h26V32h-34Z`, c.beam))}`;
}
export const svgBoard = (inner: string) => `<svg viewBox="${X0} ${Y0} ${W} ${H}" aria-hidden="true">${inner}</svg>`;
const shelfBoard = (x: number, y: number, w: number) => R(x, y, w, 13, '#94603a', 3) + R(x, y, w, 4, '#dca060', 2) + P(`M${x + 24} ${y + 13}h16l-16 26ZM${x + w - 24} ${y + 13}h-16l16 26Z`, '#6b3e26');
const shadow = (id: string, x: number, y: number, rx: number, ry = 12) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}pool)"/>`;
const rug = (x: number, y: number, rx: number, ry: number, c: string, edge = '#e0a548') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="${rx * 0.94}" ry="${ry * 0.82}" fill="none" stroke="${edge}" stroke-width="5" stroke-dasharray="16 10"/>`;
const books = (x: number, y: number, n: number, id: string) => { const r = seed(id); return many(n, i => { const w = 78 + r() * 34, h = 13 + r() * 6, yy = y - (i + 1) * 17, xx = x - w / 2 + (r() - 0.5) * 16; return R(xx, yy, w, h + 2, BRIGHT[Math.floor(r() * 9)], 2) + R(xx + 5, yy + 3, w - 5, h - 4, '#f4e2b8') + R(xx, yy, 9, h + 2, '#00000033', 2); }); };
/** A round window with the night in it. */
const oculus = (x: number, y: number, r: number) => `<clipPath id="ocu"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#ocu)">${R(x - r, y - r, r * 2, r * 2, '#3b67a8')}<circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#fff6d8"/>${many(9, i => `<circle cx="${x - r + ((i * 67) % (r * 2))}" cy="${y - r + ((i * 41) % r)}" r="1.8" fill="#fff"/>`)}${P(`M${x - r} ${y + r}V${y + r * 0.45}l${r * 0.3}-${r * 0.25} ${r * 0.3} ${r * 0.22} ${r * 0.25}-${r * 0.3} ${r * 0.4} ${r * 0.34} ${r * 0.3}-${r * 0.24} ${r * 0.45} ${r * 0.3}V${y + r}Z`, '#243a63')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#94603a" stroke-width="15"/><circle cx="${x}" cy="${y}" r="${r + 5}" fill="none" stroke="#dca060" stroke-width="3"/>${L(`M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}`, '#94603a', 7)}`;

// ---------- the den ----------
/** Where everybody lives: [x of the middle, y of their feet]. */
export const HOME: Record<string, [number, number]> = { owl: [392, 232], moth: [556, 232], snail: [896, 232], mouse: [1060, 232], phoenix: [160, 462], worm: [392, 436], crab: [556, 436], octopus: [896, 436], toad: [1060, 436], fox: [392, 664] };
export const NEST_AT: [number, number][] = [[634, 628], [742, 628], [850, 628]];
export const den = () => once('place den', () => svgBoard(`${shell('dn', { top: '#5d4468', low: '#7d5670', motif: '#e0a8b8', panel: '#6b3e38', panelEdge: '#85503f', rail: '#b87848', floor: '#7f4c34', beam: '#4a2a22', line: 520 })}
  ${oculus(726, 140, 84)}
  ${shelfBoard(312, 232, 324)}${shelfBoard(816, 232, 324)}
    ${[[312, 324], [816, 324]].map(([x, w]) => shadow('dn', x + w / 2, 540, w * 0.58, 15) + R(x + 6, 448, w - 12, 86, '#7c4a2c') + many(3, i => R(x + 16 + i * 102, 474, 90, 50, '#6a3c22', 3, 'stroke="#94603a" stroke-width="2"') + `<circle cx="${x + 61 + i * 102}" cy="499" r="5" fill="#ffcf7a"/>`) + R(x - 4, 436, w + 8, 14, '#a9693c', 3) + R(x - 4, 436, w + 8, 4, '#e0a468', 2)).join('')}
  ${hearth(38, 196, 246, 542)}
  ${P('M1212 536V300Q1212 214 1290 214T1368 300V536Z', '#94603a', 'stroke="#dca060" stroke-width="3"')}${P('M1226 536V304Q1226 230 1290 230T1354 304V536Z', '#547a4c')}${L('M1258 240V536M1290 231V536M1322 240V536', '#3c5c3a', 3)}${P('M1260 300a30 34 0 0 1 60 0v42h-60Z', '#9fd0e8')}${L('M1290 266V342M1260 312H1320', '#94603a', 5)}<circle cx="1340" cy="412" r="7" fill="#ffcf7a"/>${L('M1196 540q24-60 8-120M1386 540q-20-70-4-150', '#6f9a56', 5)}${many(9, i => `<ellipse cx="${(i % 2 ? 1384 : 1200) + ((i * 7) % 18) - 8}" cy="${412 + i * 13}" rx="10" ry="6" fill="#7fb060" transform="rotate(${i * 50} ${(i % 2 ? 1384 : 1200)} ${412 + i * 13})"/>`)}
  ${rug(700, 664, 560, 78, '#7a3348')}
  ${shadow('dn', 392, 668, 120, 16)}<ellipse cx="392" cy="660" rx="104" ry="24" fill="#c05a4a"/><ellipse cx="392" cy="653" rx="92" ry="17" fill="#e08a68"/>
  ${shadow('dn', 742, 690, 210, 18)}${P('M560 640H924L908 694H576Z', '#7c4a2c')}${P('M548 626H936V644H548Z', '#a9693c')}${R(548, 626, 388, 4, '#e0a468')}
  ${NEST_AT.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="48" ry="13" fill="#4a2a1c"/>${many(13, i => L(`M${x - 46 + i * 7} ${y + 7 - Math.sin((i / 12) * 3.1) * -3}q${i % 2 ? 6 : -5}-12 ${i % 2 ? 11 : 4}-16`, i % 2 ? '#c99a55' : '#a8763f', 3))}`).join('')}
  ${books(1106, 672, 4, 'den pile')}${shadow('dn', 1106, 674, 74, 9)}
  ${dusk('dnl', '#6a5480', [{ x: 160, y: 450, r: 470, c: '#ffd09a' }, { x: 742, y: 560, r: 430, c: '#ffe8c0' }, { x: 476, y: 170, r: 330, c: '#ffe3b4', a: 0.85 }, { x: 978, y: 170, r: 330, c: '#ffe3b4', a: 0.85 }, { x: 726, y: 150, r: 240, c: '#a9c4ec', a: 0.7 }, { x: 1290, y: 320, r: 250, c: '#bfe0c0', a: 0.55 }, { x: 980, y: 440, r: 330, c: '#ffe3b4', a: 0.75 }], [{ x: 160, y: 430, r: 300, c: '#ff6a24', a: 0.3 }, { x: 742, y: 590, r: 210, c: '#ff9a3c', a: 0.2 }])}`));
function hearth(x: number, y: number, w: number, by: number): string {
  const c = x + w / 2, r = seed(`hearth${x}`);
  return `<clipPath id="chim${x}"><path d="M${x} ${by}L${x + 8} ${y + 24}H${x + w - 8}L${x + w} ${by}Z"/></clipPath><g clip-path="url(#chim${x})">${R(x, y, w, by - y, '#4f3f56')}${many(12 * 8, k => { const i = (k % 8) - 1, j = Math.floor(k / 8); return R(x + i * 44 + (j % 2) * 22 + 1.5, y + 26 + j * 30, 41, 27, ['#7a6478', '#84708a', '#6d5870', '#8f7a88'][Math.floor(r() * 4)], 5); })}</g>${P(`M${x + 38} ${by}V${y + 122}Q${c} ${y + 52} ${x + w - 38} ${y + 122}V${by}Z`, '#1c0b12', 'stroke="#4a394e" stroke-width="10"')}${R(x + 48, by - 12, w - 96, 10, '#2e1a1c', 3)}${P(`M${x - 22} ${y + 6}h${w + 44}l-10 22H${x - 12}Z`, '#8a5630')}${R(x - 26, y - 4, w + 52, 13, '#b57843', 3)}${R(x - 26, y - 4, w + 52, 4, '#e5a868', 2)}`;
}
export { BRIGHT, CANDLE, L, P, R, many, bookcase, books, flame, hearth, lampArt, rug, shadow, shelfBoard, shell };
