// The street, drawn in code: six buildings that grow, a house for every story, and the weather.
import { HOUSES, type BuildingId } from '../content/town';
import { CLOTH, EMBLEM } from './art';

const order = Object.keys(EMBLEM);
const memo = new Map<string, string>();
export const once = (k: string, f: () => string) => { let v = memo.get(k); if (!v) { if (memo.size > 400) memo.clear(); memo.set(k, v = f()); } return v; };
export const seed = (t: string) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 2 ** 32); };

/** A row of windows. The first `lit` of them have somebody in. */
export class Lights {
  private n = 0; constructor(private lit: number) {}
  win(x: number, y: number, w = 13, h = 18, arch = true) {
    const on = this.n++ < this.lit, d = arch ? `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`;
    return `<path class="${on ? 'w on' : 'w'}" d="${d}"/><path class="mull" d="M${x + w / 2} ${y + 1}v${h - 1}M${x} ${y + h * 0.55}h${w}"/>`;
  }
  row(x0: number, x1: number, y: number, n: number, w = 13, h = 18, arch = true) { let o = ''; for (let i = 0; i < n; i++) o += this.win(x0 + ((x1 - x0 - w) * (n === 1 ? 0.5 : i / (n - 1))), y, w, h, arch); return o; }
}
export const wall = (x: number, y: number, w: number, h: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/><rect x="${x}" y="${y}" width="${w * 0.3}" height="${h}" fill="#0000003a"/><path class="edge" d="M${x + w - 0.7} ${y}v${h}"/>`;
export const bricks = (x: number, y: number, w: number, h: number, id: string) => { const r = seed(id); let d = ''; for (let i = 0; i < (w * h) / 420; i++) d += `M${(x + 4 + r() * (w - 16)).toFixed(0)} ${(y + 5 + r() * (h - 10)).toFixed(0)}h${(5 + r() * 5).toFixed(0)}`; return `<path class="brick" d="${d}"/>`; };
export const roof = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/><path class="edge" d="${d}" fill="none"/>`;
const door = (x: number, w = 22, h = 34, fill = '#3a1a10') => `<path d="M${x} 230v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V230Z" fill="${fill}"/><path class="glowline" d="M${x + 1} 230v${-h + w / 2}a${w / 2 - 1} ${w / 2 - 1} 0 0 1 ${w - 2} 0V230"/><circle cx="${x + w - 5}" cy="${230 - h * 0.42}" r="1.600" fill="#ffd98a"/>`;
const smoke = (x: number, y: number) => `<g class="smoke"><circle cx="${x}" cy="${y}" r="5"/><circle cx="${x}" cy="${y}" r="7"/><circle cx="${x}" cy="${y}" r="6"/></g>`;
const flame = (x: number, y: number, k = 1) => `<g class="wick" style="transform-origin:${x}px ${y}px"><path transform="translate(${x} ${y}) scale(${k})" fill="#ff9f3e" d="M0 -26c2 9 10 13 10 20a10 10 0 0 1-20 0c0-7 8-11 10-20Z"/><path transform="translate(${x} ${y}) scale(${k})" fill="#fff0b8" d="M0 -12c1 4 5 6 5 10a5 5 0 0 1-10 0c0-4 4-6 5-10Z"/></g>`;

const DRAW: Record<BuildingId, (t: number, l: Lights) => string> = {
  school(t, l) {
    const y = 158 - t * 14, top = y - 26 - t * 8;
    return wall(18, y, 132, 230 - y, '#7d3527') + bricks(18, y, 132, 230 - y, 'school') + (t > 1 ? wall(8, 186, 22, 44, '#672a20') + wall(138, 186, 22, 44, '#672a20') + l.win(13, 196, 11, 16) + l.win(144, 196, 11, 16) : '')
      + roof(`M10 ${y + 2}L30 ${y - 20}H138L158 ${y + 2}Z`, '#3c2733') + wall(68, top, 32, y - top, '#8a3d2c') + roof(`M62 ${top + 2}L84 ${top - 30}L106 ${top + 2}Z`, '#3c2733')
      + `<path d="M76 ${top + 24}v-8a8 8 0 0 1 16 0v8Z" fill="#1a0f14"/><g class="swing" style="transform-origin:84px ${top + 9}px"><path d="M78 ${top + 21}c2-3 2-10 6-10s4 7 6 10Z" fill="#f0c060"/><circle cx="84" cy="${top + 22}" r="1.800" fill="#f0c060"/></g>`
      + (t > 2 ? `<path d="M84 ${top - 30}v-20" stroke="#d9a441" stroke-width="2"/><path class="flag" style="transform-origin:84px ${top - 45}px" d="M84 ${top - 50}h20l-5 6 5 6H84Z" fill="#e0b04f"/>` : '')
      + Array.from({ length: t }, (_, i) => l.row(28, 62, 172 - i * 26 + (t === 1 ? 6 : 0), 2) + l.row(106, 140, 172 - i * 26 + (t === 1 ? 6 : 0), 2)).join('') + door(73) + '<path d="M62 230h44v-4H66Z" fill="#a98b66"/><path class="chalk" d="M30 207h22v12H30ZM34 215l3-5 3 5M43 210h5M43 214h4"/>';
  },
  mill(t, l) {
    const y = 152 - t * 18; let sheets = '';
    for (let i = 0; i < 3 + t * 2; i++) sheets += `<path class="sheet" style="animation-delay:${-i * 0.5}s;transform-origin:${62 + i * 12}px ${y - 12}px" d="M${58 + i * 12} ${y - 12}h9v13h-9Z"/>`;
    return wall(50, y, 100, 230 - y, '#5f4a33') + Array.from({ length: 4 + t }, (_, i) => `<path d="M50 ${y + 14 + i * 17}h100" stroke="#0003" stroke-width="1.500"/>`).join('') + roof(`M42 ${y + 2}L62 ${y - 28}H140L158 ${y + 2}Z`, '#274247') + wall(122, y - 46, 12, 30, '#4a3525') + smoke(128, y - 50)
      + `<path d="M56 ${y - 13}H148" stroke="#c9ad7a" stroke-width="1"/>${sheets}` + Array.from({ length: t }, (_, i) => l.row(74, 142, 166 - i * 30, 3, 13, 17, false)).join('') + door(98, 24, 36, '#2b2f2a')
      + `<g class="wheel" style="transform-origin:38px 196px"><circle cx="38" cy="196" r="30" fill="none" stroke="#8a6238" stroke-width="5"/><circle cx="38" cy="196" r="20" fill="none" stroke="#6e4c2a" stroke-width="2"/>${[0, 45, 90, 135].map(a => `<path transform="rotate(${a} 38 196)" d="M8 196h60M6 190v12M70 190v12" stroke="#8a6238" stroke-width="3.500"/>`).join('')}</g><circle cx="38" cy="196" r="4" fill="#d9a441"/><path class="water" d="M2 226c8-5 14-5 22 0s14 5 22 0 14-5 22 0v8H2Z"/>`;
  },
  bindery(t, l) {
    const y = 150 - t * 22;
    return wall(34, y, 100, 230 - y, '#24503f') + bricks(34, y, 100, 230 - y, 'bindery') + `<path d="M20 ${y + 4}C40 ${y - 30} 66 ${y - 26} 84 ${y - 8}C102 ${y - 26} 128 ${y - 30} 148 ${y + 4}L140 ${y + 9}C122 ${y - 16} 102 ${y - 14} 84 ${y + 6}C66 ${y - 14} 46 ${y - 16} 28 ${y + 9}Z" fill="#8a2f22"/><path d="M28 ${y + 2}C46 ${y - 24} 66 ${y - 20} 84 ${y - 2}C102 ${y - 20} 122 ${y - 24} 140 ${y + 2}" fill="none" stroke="#f0deb4" stroke-width="5"/><path class="edge" d="M84 ${y - 8}C102 ${y - 26} 128 ${y - 30} 148 ${y + 4}" fill="none"/><path d="M84 ${y - 6}v34" stroke="#c23b2c" stroke-width="5"/>`
      + Array.from({ length: t }, (_, i) => l.row(42, 126, 148 - i * 26 + 4, 4, 14, 17)).join('') + `<path d="M40 180h40v34H40Z" fill="#150c08"/><path class="w on" d="M42 182h36v30H42Z" opacity=".8"/><path d="M50 212v-20h20v20M46 192h28M60 192v-8M54 184h12" stroke="#4a2415" stroke-width="3.500" fill="none"/>` + door(96, 24, 38)
      + (t > 1 ? `<path d="M134 176h18" stroke="#d9a441" stroke-width="2"/><g class="swing" style="transform-origin:146px 176px"><path d="M138 179h17v20h-17Z" fill="#7a2a1e"/><path d="M141 183h11M141 187h11M141 195h11" stroke="#f0c060" stroke-width="1.200"/></g>` : '') + (t > 2 ? wall(44, y - 36, 12, 34, '#1c3d31') + smoke(50, y - 40) : '');
  },
  chandler(t, l) {
    const y = 172, cx = 84, w = 26 + t * 7, top = 120 - t * 24;
    return `<ellipse cx="${cx}" cy="${top - 4}" rx="${70 + t * 12}" ry="${60 + t * 10}" class="halo"/>` + `<path d="M${cx - w / 2} ${y}V${top + 8}c4-6 ${w / 2 - 6}-7 ${w / 2}-7s${w / 2 - 4} 1 ${w / 2} 7V${y}Z" fill="#ead9ae"/><path d="M${cx - w / 2} ${y}V${top + 8}l${w * 0.3}-5V${y}Z" fill="#0002"/><path d="M${cx + w / 2 - 5} ${top + 4}c5 4 2 ${18 + t * 8} 5 ${26 + t * 10}s5-2 4-10V${top + 12}c0-6-5-9-9-8ZM${cx - w / 2 + 2} ${top + 6}c-6 2-3 12-5 20s7 4 7-4Z" fill="#fff3d0"/><path d="M${cx} ${top + 2}v-9" stroke="#3a1d0e" stroke-width="2.500"/>` + flame(cx, top - 6, 0.9 + t * 0.25)
      + wall(24, y, 120, 58, '#6a4a7a') + roof(`M14 ${y + 3}L32 ${y - 20}H136L154 ${y + 3}Z`, '#33264a') + (t > 1 ? wall(28, y - 44, 24, 30, '#5b3e6a') + roof(`M24 ${y - 42}l16-18 16 18Z`, '#33264a') + l.win(34, y - 36, 12, 16) : '') + (t > 2 ? wall(116, y - 44, 24, 30, '#5b3e6a') + roof(`M112 ${y - 42}l16-18 16 18Z`, '#33264a') + l.win(122, y - 36, 12, 16) : '')
      + `<path d="M20 190h128l-6 12H26Z" fill="#c9793a"/><path d="M36 190l-3 12M58 190l-2 12M110 190l2 12M132 190l3 12" stroke="#7a3d18" stroke-width="7"/>` + l.win(32, 205, 34, 20, false) + `<path d="M38 224v-9M45 224v-13M52 224v-7M59 224v-11" stroke="#fff3d0" stroke-width="3.500"/>` + door(74, 20, 30) + l.win(102, 205, 34, 20, false) + `<path d="M108 224v-11M115 224v-8M122 224v-13M129 224v-9" stroke="#fff3d0" stroke-width="3.500"/>`;
  },
  station(t, l) {
    const y = 160 - t * 8, top = 124 - t * 26;
    return wall(112, top, 34, 230 - top, '#8f3322') + bricks(112, top, 34, 230 - top, 'tower') + `<path d="M108 ${top}h42v-6h-42ZM112 ${top - 26}h34v4h-34ZM114 ${top - 24}v20M144 ${top - 24}v20" fill="#3b2320" stroke="#3b2320" stroke-width="3"/>` + roof(`M104 ${top - 25}L129 ${top - 48}L154 ${top - 25}Z`, '#2c3038') + `<g class="swing" style="transform-origin:129px ${top - 22}px"><path d="M121 ${top - 6}c3-4 3-13 8-13s5 9 8 13Z" fill="#f0c060"/></g>`
      + wall(14, y, 100, 230 - y, '#a33d28') + bricks(14, y, 100, 230 - y, 'station') + `<path d="M10 ${y}h108v-8H10Z" fill="#2c3038"/><path class="edge" d="M10 ${y - 8}h108"/>` + Array.from({ length: Math.min(2, t) }, (_, i) => l.row(22, 106, y + 8 + i * 0, 4, 13, 16)).slice(0, 1).join('') + l.win(122, top + 14, 14, 20) + (t > 1 ? l.win(122, top + 46, 14, 20) : '') + (t > 2 ? l.win(122, top + 78, 14, 20) : '')
      + [22, 68].map(x => `<path d="M${x} 230v-28a19 19 0 0 1 38 0v28Z" fill="#5c1410"/><path class="glowline" d="M${x + 1} 230v-28a18 18 0 0 1 36 0v28"/><path d="M${x + 19} 184v46M${x + 4} 206h30" stroke="#0005" stroke-width="2"/>`).join('') + Array.from({ length: 2 + t }, (_, i) => `<path d="M${116 + i * 8} 222h6l-1 8h-4Z" fill="#c8ccd0"/>`).join('') + (t > 2 ? `<path d="M6 230L40 ${y - 30}M14 230L48 ${y - 30}${Array.from({ length: 7 }, (_, i) => `M${10 + i * 5} ${218 - i * 15}l8 0`).join('')}" stroke="#d9a441" stroke-width="2.200" fill="none"/>` : '');
  },
  inn(t, l) {
    let out = smoke(118, 128 - t * 34), y = 230; const cols = ['#70502c', '#7d5b33', '#8a663b', '#956f42'];
    for (let i = 0; i <= t; i++) { const h = i ? 36 : 44, lean = [0, -5, 4, -7][i], w = 104 + i * 6, x = 32 + lean - i * 3; y -= h; out += wall(x, y, w, h + 1, cols[i]) + `<path d="M${x} ${y + h}h${w}M${x + 2} ${y + h}l12 ${-h}M${x + w - 2} ${y + h}l-12 ${-h}M${x + w / 2} ${y}v${h}" stroke="#2e1a0e" stroke-width="3.500" fill="none"/>` + (i ? l.row(x + 18, x + w / 2 - 6, y + 10, 2, 12, 16, false) + l.row(x + w / 2 + 6, x + w - 18, y + 10, 2, 12, 16, false) : l.win(x + 14, y + 16, 22, 18, false) + l.win(x + w - 34, y + 16, 22, 18, false)); }
    const x = 32 + [0, -5, 4, -7][t] - t * 3, w = 104 + t * 6;
    return wall(112, y - 40, 13, 40, '#4d3a2c') + out + roof(`M${x - 12} ${y + 3}Q${x + w * 0.2} ${y - 14} ${x + w * 0.42} ${y - 36}Q${x + w * 0.75} ${y - 12} ${x + w + 12} ${y + 3}Z`, '#572a2a') + l.win(x + w * 0.36, y - 20, 12, 13) + door(72, 24, 36) + `<path d="M138 190h20" stroke="#d9a441" stroke-width="2"/><g class="swing" style="transform-origin:150px 190px"><path d="M140 193h20v20h-20Z" fill="#1d2748"/><path d="M153 196a7 7 0 1 0 4 11a8 8 0 0 1-4-11Z" fill="#ffe2a0"/></g>`;
  },
};
export const tierOf = (level: number) => (level >= 7 ? 3 : level >= 4 ? 2 : 1);
export function building(id: string, level: number, lit: number): string {
  const t = tierOf(level), n = Math.min(14, lit);
  return once(`b${id}${t}-${n}`, () => `<svg viewBox="0 -20 168 254" aria-hidden="true">${DRAW[id as BuildingId](t, new Lights(n))}</svg>`);
}

/** Each story's house: a shape of its own, with the emblem for a window. */
export function house(id: string, ed: number, wide: boolean): string {
  return once(`h${id}${ed}${wide}`, () => {
    const r = seed(id), k = order.indexOf(id), c = CLOTH[(k * 3 + 8) % 8], W = wide ? 124 : 84, x = (168 - W) / 2, y = 128 - ed * 9 - r() * 14, cx = 84, kind = k % 6;
    const tops = [
      roof(`M${x - 9} ${y + 2}L${cx} ${y - 66}L${x + W + 9} ${y + 2}Z`, '#33232f'),
      roof(`M${x - 6} ${y + 2}C${x - 4} ${y - 46} ${cx - 14} ${y - 52} ${cx} ${y - 76}C${cx + 14} ${y - 52} ${x + W + 4} ${y - 46} ${x + W + 6} ${y + 2}Z`, '#243a44'),
      wall(cx - 21, y - 62, 42, 63, c) + roof(`M${cx - 27} ${y - 60}L${cx} ${y - 96}L${cx + 27} ${y - 60}Z`, '#2d2740'),
      `<path d="M${x - 4} ${y + 2}v-20h12v-16h14v-16h${W - 44}v16h14v16h12v20Z" fill="${c}"/><path class="edge" fill="none" d="M${x + W + 4} ${y}v-18h-12v-16h-14v-16"/>`,
      roof(`M${x - 8} ${y + 2}L${x + 12} ${y - 48}H${x + W - 12}L${x + W + 8} ${y + 2}Z`, '#4a2a24') + `<path d="M${x + 12} ${y - 50}h${W - 24}" stroke="#d9a441" stroke-width="3" stroke-dasharray="2 5"/>`,
      roof(`M${x - 8} ${y + 2}L${x + 2} ${y - 52}L${x + W * 0.34} ${y - 14}L${cx} ${y - 78}L${x + W * 0.66} ${y - 14}L${x + W - 2} ${y - 52}L${x + W + 8} ${y + 2}Z`, '#2c3340'),
    ];
    const ey = y + 32, side = new Lights(ed + 2); let rows = ''; for (let i = 0; i < 3; i++) rows += side.row(x + 10, x + W - 10, y + 70 + i * 30, wide ? 5 : 3, 12, 16, i % 2 === 0);
    return `<svg viewBox="0 -4 168 300" aria-hidden="true"><g>${wall(x, y, W, 300 - y, c)}${bricks(x, y, W, 120, id)}${tops[kind]}<circle cx="${cx}" cy="${ey}" r="28" class="rose"/><circle cx="${cx}" cy="${ey}" r="28" fill="none" stroke="#d9a441" stroke-width="3"/><path transform="translate(${cx - 20} ${ey - 20}) scale(.84)" d="${EMBLEM[id] ?? EMBLEM.unfinished}" class="mark"/>${rows}${ed > 3 ? `<path d="M${cx} ${y - 78}v-22" stroke="#d9a441" stroke-width="2"/><path class="flag" style="transform-origin:${cx}px ${y - 95}px" d="M${cx} ${y - 100}h22l-6 6 6 6h-22Z" fill="#e0b04f"/>` : ''}</g></svg>`;
  });
}
/** The library itself, at the right-hand end of the street. */
export const libraryArt = (lit: number) => once(`lib${Math.min(18, lit)}`, () => {
  const l = new Lights(Math.min(18, lit)); let o = '';
  for (let j = 0; j < 3; j++) o += l.row(44, 108, 178 - j * 46, 3, 15, 26) + l.row(172, 236, 178 - j * 46, 3, 15, 26);
  return `<svg viewBox="0 0 280 340" aria-hidden="true"><ellipse cx="140" cy="290" rx="120" ry="70" class="halo"/><g>${wall(30, 76, 220, 264, '#4b3626')}${bricks(30, 76, 220, 260, 'library')}${roof('M16 80L140 14L264 80Z', '#2b1d24')}<path d="M30 80h220v8H30Z" fill="#7a5a38"/><circle cx="140" cy="54" r="15" class="w on"/><path d="M130 50c4-2 7-2 10 1 3-3 6-3 10-1v11c-4-2-7-2-10 1-3-3-6-3-10-1Z" fill="#4a2415"/>${[34, 116, 156, 238].map(x => `<path d="M${x} 88h8v252h-8Z" fill="#8a6a45"/><path d="M${x - 3} 88h14v6h-14Z" fill="#b08a58"/>`).join('')}${o}<path d="M112 340v-70a28 28 0 0 1 56 0v70Z" fill="#ffd27a"/><path d="M112 340v-70a28 28 0 0 1 28-28v98Z" fill="#5a2415"/><path d="M168 340v-70a28 28 0 0 0-8-20v82Z" fill="#6d3018"/><path d="M96 340h88v-6H100Z" fill="#a98b66"/></g></svg>`;
});

// ---------- sky, weather and people ----------
export type Weather = 'clear' | 'snow' | 'rain' | 'fog' | 'sparks' | 'leaves';
const WEATHER: Record<BuildingId, Weather> = { school: 'snow', mill: 'rain', bindery: 'fog', chandler: 'clear', station: 'sparks', inn: 'leaves' };
const SKY: Record<Weather, [string, string, string]> = { clear: ['#0a1030', '#26336b', '#7a5a78'], snow: ['#1a2440', '#4a5f86', '#b7bfd0'], rain: ['#0b1a26', '#1d3d4c', '#4f6a6c'], fog: ['#1c1a26', '#4d4650', '#a98a62'], sparks: ['#14081a', '#5a1f2a', '#d0592c'], leaves: ['#171031', '#4a2c52', '#c8783e'] };
/** The weather follows whatever kind of story there's most of on the shelf. */
export function weatherFor(stories: string[]): Weather {
  const n: Record<string, number> = {}; let best = '';
  for (const id of stories) { const k = HOUSES[id]?.likes; if (k) { n[k] = (n[k] ?? 0) + 1; if (!best || n[k] > n[best]) best = k; } }
  return best ? WEATHER[best as BuildingId] : 'clear';
}
export const WEATHER_SAY: Record<Weather, string> = { clear: 'A clear night, and every star is out', snow: 'It’s snowing quietly, so as not to interrupt', rain: 'Rain, the kind that’s good for reading', fog: 'Fog has come in to browse', sparks: 'Warm air, and sparks going over', leaves: 'Leaves, and nobody can find the tree' };
export const sky = (w: Weather) => once(`sky${w}`, () => {
  const r = seed(w), [a, b, c] = SKY[w]; let stars = ''; for (let i = 0; i < (w === 'fog' || w === 'rain' ? 12 : 90); i++) stars += `<circle cx="${(r() * 1200).toFixed(0)}" cy="${(r() * 300).toFixed(0)}" r="${(0.5 + r() * 1.2).toFixed(1)}" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`;
  return `<svg viewBox="0 0 1200 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky-${w}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><radialGradient id="moon-${w}"><stop offset=".22" stop-color="#fff6dc" stop-opacity=".55"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient></defs><path fill="url(#sky-${w})" d="M0 0h1200v470H0Z"/><g fill="#fff3d6">${stars}</g><circle cx="600" cy="86" r="95" fill="url(#moon-${w})"/><circle cx="600" cy="86" r="23" fill="#fbf1d6" opacity="${w === 'rain' || w === 'fog' ? 0.5 : 1}"/><g fill="#d9cda8" opacity=".5"><circle cx="593" cy="80" r="5"/><circle cx="607" cy="93" r="4"/></g></svg>`;
});
/** Rooftops a long way off. `near` is the closer, darker row. */
export const rooftops = (near: boolean) => once(`roofs${near}`, () => {
  const r = seed(near ? 'near' : 'far'); let d = 'M0 200', lights = '';
  for (let x = 0; x < 1700;) { const w = 34 + r() * 50, h = 60 + r() * 80, k = r(); d += k < 0.4 ? `V${200 - h}l${w / 2} ${-20 - r() * 24}L${x + w} ${200 - h}` : k < 0.75 ? `V${200 - h}H${x + w}` : `V${200 - h}h${w * 0.3}v-26h10v26H${x + w}`; if (r() < 0.7) lights += `<path d="M${x + w * 0.4} ${200 - h * 0.7}h5v7h-5Z"/>`; x += w; }
  return `<svg viewBox="0 0 1700 200" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><path d="${d}V200Z" fill="${near ? '#151022' : '#2a2342'}"/><g fill="#ffcf70" opacity="${near ? 0.8 : 0.45}">${lights}</g></svg>`;
});
export const weather = (w: Weather) => (w === 'clear' ? '' : once(`w${w}`, () => {
  const r = seed(`${w}fall`); let o = '';
  if (w === 'fog') return '<i class="fog"></i><i class="fog two"></i>';
  for (let i = 0; i < 34; i++) o += `<i style="left:${(r() * 100).toFixed(1)}%;animation-delay:${(-r() * 12).toFixed(2)}s;animation-duration:${(w === 'rain' ? 0.7 + r() * 0.4 : 6 + r() * 6).toFixed(2)}s;--z:${(0.5 + r() * 0.9).toFixed(2)}"></i>`;
  return o;
}));
/** Somebody walking home with a book. */
export const walker = (i: number) => once(`walk${i}`, () => `<svg viewBox="0 0 40 74" aria-hidden="true"><g><path class="leg" d="M20 48l-5 24h6l3-22Z"/><path class="leg two" d="M20 48l5 24h-6l-3-22Z"/><path d="M${10 - (i % 2) * 2} 54C10 32 13 22 20 22s11 10 ${11 + (i % 3)} 32Z"/><circle cx="20" cy="15" r="7"/>${['<path d="M10 11h20l-4-3c0-6-12-6-12 0Z"/>', '<path d="M12 14c0-10 16-10 16 0l3 6-5-3H14l-5 3Z"/>', '<path d="M14 9V0h12v9h4v3H10V9Z"/>'][i % 3]}</g><path class="bk" d="M27 32h10v13H27Z"/><path class="edge" fill="none" d="M27 11c2 3 2 7-1 10M25 24c4 6 6 16 6 29"/></svg>`);
export const lamp = (on: boolean) => `<svg viewBox="0 0 40 120" aria-hidden="true" class="${on ? 'on' : ''}"><circle cx="20" cy="22" r="20" class="halo"/><path d="M18 120V38h4v82ZM14 116h12v4H14Z" fill="#1a1216"/><path d="M12 14h16l-3 22H15Z" class="w ${on ? 'on' : ''}"/><path d="M10 14l10-10 10 10ZM13 36h14v3H13Z" fill="#1a1216"/></svg>`;
