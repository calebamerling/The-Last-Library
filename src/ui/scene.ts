// The room behind the game: painted once per room, once in the dark and once by candlelight.
// The bright painting only shows near the candle, so moving the candle lights different shelves.
const CLOTH = ['#7c2f22', '#8a5a25', '#2f5a4c', '#64395a', '#31507a', '#6a6330', '#94452c', '#47466a', '#a8824a', '#2c5a62'];
const mix = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
type C2 = CanvasRenderingContext2D;

// ---------- textures shared by paper, leather and wood ----------
export const TILE: Record<string, HTMLCanvasElement> = {};
function tile(name: string, n: number, draw: (c: C2, r: () => number) => void) { const v = document.createElement('canvas'); v.width = v.height = n; draw(v.getContext('2d')!, mix(7)); TILE[name] = v; document.documentElement.style.setProperty(`--t-${name}`, `url(${v.toDataURL()})`); }
export function textures() {
  const wrap = (n: number, r: () => number, f: (x: number, y: number) => void) => { const x = r() * n, y = r() * n; for (const a of [0, -n]) for (const b of [0, -n]) f(x + a + (n / 2), y + b + (n / 2)); };
  tile('paper', 220, (c, r) => {
    for (let i = 0; i < 70; i++) { const s = 20 + r() * 50, dark = r() < 0.6; wrap(220, r, (x, y) => { const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, dark ? '#a8702c08' : '#fffaea0a'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2); }); }
    for (let i = 0; i < 420; i++) { c.strokeStyle = r() < 0.5 ? '#6b451f1c' : '#fffaf02e'; c.lineWidth = 0.7; const a = r() * 6.3, l = 3 + r() * 10, b = r() * 2 - 1; wrap(220, r, (x, y) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + b) * l / 2, y + Math.sin(a + b) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); }
  });
  tile('cloth', 64, (c, r) => { for (let y = 0; y < 64; y += 2) for (let x = 0; x < 64; x += 2) { c.fillStyle = (x + y) % 4 ? `rgba(0,0,0,${0.05 + r() * 0.14})` : `rgba(255,235,200,${r() * 0.09})`; c.fillRect(x, y, 2, 2); } });
  tile('wood', 256, (c, r) => { for (let y = 0; y < 256; y++) { const v = Math.sin(y * 0.21) * 0.5 + Math.sin(y * 0.05 + 2) * 0.5; c.strokeStyle = v > 0 ? `rgba(0,0,0,${0.05 + v * 0.16 * r()})` : `rgba(255,205,140,${-v * 0.075 * r()})`; c.beginPath(); for (let x = 0; x <= 256; x += 16) c.lineTo(x, y + Math.sin(x / 256 * 6.283 + y * 0.02) * 2.5); c.stroke(); } });
}

// ---------- painting the rooms ----------
function books(c: C2, r: () => number, x0: number, x1: number, floor: number, h: number, cloth: string[]) {
  let x = x0 + 2;
  while (x < x1 - 7) {
    const k = r();
    if (k < 0.07) { x += 10 + r() * 24; continue; }
    if (k < 0.11 && x < x1 - 44) { // a pile lying down
      let y = floor; for (let i = 0; i < 2 + r() * 3; i++) { const t = 6 + r() * 6, w = 28 + r() * 14; y -= t; c.fillStyle = cloth[Math.floor(r() * cloth.length)]; c.fillRect(x + r() * 4, y, w, t - 1); c.fillStyle = '#e9cf8f55'; c.fillRect(x + 8, y, 2, t - 1); } x += 48; continue;
    }
    const w = 7 + r() * 13, bh = h * (0.56 + r() * 0.34), lean = r() < 0.07 ? 0.14 : 0;
    c.save(); c.translate(x + (lean ? 8 : 0), floor); c.rotate(-lean);
    const col = cloth[Math.floor(r() * cloth.length)], g = c.createLinearGradient(0, 0, w, 0);
    c.fillStyle = col; c.fillRect(0, -bh, w, bh); g.addColorStop(0, '#0009'); g.addColorStop(0.35, '#ffe6b822'); g.addColorStop(1, '#0008'); c.fillStyle = g; c.fillRect(0, -bh, w, bh);
    c.fillStyle = '#e9cf8f88'; const s = r(); if (s < 0.75) { c.fillRect(1, -bh + 6, w - 2, 1.5); c.fillRect(1, -10, w - 2, 1.5); } if (s < 0.35) c.fillRect(w * 0.25, -bh * 0.72, w * 0.5, bh * 0.2);
    c.restore(); x += w + 1 + (lean ? 12 : 0);
  }
}
function cases(c: C2, w: number, h: number, r: () => number, cloth: string[], wood: string) {
  const sh = Math.max(84, Math.min(118, h / 8)), cw = w < 700 ? 196 : 232, off = ((w % cw) - cw) / 2;
  c.fillStyle = '#0c0705'; c.fillRect(0, 0, w, h);
  for (let y = sh * 0.9, j = 0; y < h + sh; y += sh, j++) {
    for (let x = off; x < w; x += cw) books(c, r, x + 11, x + cw - 11, y, sh - 12, cloth);
    const g = c.createLinearGradient(0, y, 0, y + 12); g.addColorStop(0, wood); g.addColorStop(0.25, '#24150c'); g.addColorStop(1, '#0a0503'); c.fillStyle = g; c.fillRect(0, y, w, 11);
    const d = c.createLinearGradient(0, y + 11, 0, y + 46); d.addColorStop(0, '#000c'); d.addColorStop(1, '#0000'); c.fillStyle = d; c.fillRect(0, y + 11, w, 35);
  }
  for (let x = off; x < w + cw; x += cw) { const g = c.createLinearGradient(x - 11, 0, x + 11, 0); g.addColorStop(0, '#100905'); g.addColorStop(0.3, wood); g.addColorStop(0.5, '#2c1a0f'); g.addColorStop(0.7, wood); g.addColorStop(1, '#0c0603'); c.fillStyle = g; c.fillRect(x - 11, 0, 22, h); }
}
function moon(c: C2, w: number, h: number, r: () => number) { // an arched window, only where there is room for one
  if (w < 900) return;
  const x = w - 250, W = 190, top = 46, H = Math.min(430, h * 0.56), arch = (p: number) => { c.beginPath(); c.moveTo(x - p, top + H + p); c.lineTo(x - p, top + W / 2); c.arc(x + W / 2, top + W / 2, W / 2 + p, Math.PI, 0); c.lineTo(x + W + p, top + H + p); c.closePath(); };
  arch(16); c.fillStyle = '#2b1a10'; c.fill(); arch(10); c.fillStyle = '#120a06'; c.fill();
  c.save(); arch(0); c.clip(); const g = c.createLinearGradient(0, top, 0, top + H); g.addColorStop(0, '#16264a'); g.addColorStop(1, '#4a6a8c'); c.fillStyle = g; c.fillRect(x, top, W, H);
  for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(230,240,255,${r()})`; c.fillRect(x + r() * W, top + r() * H * 0.7, 1.4, 1.4); }
  const m = c.createRadialGradient(x + 128, top + 92, 20, x + 128, top + 92, 110); m.addColorStop(0, '#dfeaffaa'); m.addColorStop(1, '#dfeaff00'); c.fillStyle = m; c.fillRect(x, top, W, H); c.fillStyle = '#f2f4ea'; c.beginPath(); c.arc(x + 128, top + 92, 22, 0, 7); c.fill(); c.fillStyle = '#c9d2d844'; c.beginPath(); c.arc(x + 121, top + 88, 5, 0, 7); c.arc(x + 134, top + 99, 4, 0, 7); c.fill();
  c.fillStyle = '#0b1220'; c.beginPath(); c.moveTo(x, top + H); for (let i = 0; i <= 19; i++) { const k = i * 10, t = top + H - 36 - r() * 34; c.lineTo(x + k, t); c.lineTo(x + k + 6, t); } c.lineTo(x + W, top + H); c.fill(); c.restore();
  c.strokeStyle = '#1c100a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + W / 2, top); c.lineTo(x + W / 2, top + H); for (let y = top + 95; y < top + H; y += 84) { c.moveTo(x, y); c.lineTo(x + W, y); } c.stroke();
}
function wallpaper(c: C2, w: number, h: number, r: () => number) {
  c.fillStyle = '#1d3a33'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4f7d6355'; c.lineWidth = 1.6;
  for (let y = 0, j = 0; y < h + 90; y += 74, j++) for (let x = j % 2 ? -42 : 0; x < w + 84; x += 84) for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x, y + 34); c.bezierCurveTo(x + k * 34, y + 22, x + k * 30, y - 16, x, y - 34); c.moveTo(x, y + 20); c.bezierCurveTo(x + k * 16, y + 12, x + k * 14, y - 6, x, y - 16); c.stroke(); }
  const n = Math.ceil(w / 260); for (let i = 0; i < n; i++) for (const y of [90, h * 0.44, h * 0.76]) { const a = 74 + r() * 40, b = 88 + r() * 44, x = i * 260 + 40 + r() * 110; c.fillStyle = '#7a5526'; c.fillRect(x, y, a, b); c.strokeStyle = '#d9ae5c88'; c.lineWidth = 2; c.strokeRect(x + 3, y + 3, a - 6, b - 6); c.fillStyle = '#16100c'; c.fillRect(x + 9, y + 9, a - 18, b - 18); c.fillStyle = '#5a4630'; c.beginPath(); c.arc(x + a / 2, y + b * 0.42, a * 0.15, 0, 7); c.ellipse(x + a / 2, y + b * 0.86, a * 0.3, b * 0.24, 0, Math.PI, 0); c.fill(); }
}
function crypt(c: C2, w: number, h: number, r: () => number) {
  c.fillStyle = '#171021'; c.fillRect(0, 0, w, h);
  for (let y = 0, j = 0; y < h; y += 46, j++) for (let x = j % 2 ? -50 : 0; x < w; x += 100) { const v = 20 + r() * 22; c.fillStyle = `rgb(${v + 12},${v},${v + 26})`; c.fillRect(x + 1, y + 1, 98, 44); c.fillStyle = '#0005'; c.fillRect(x + 1, y + 39, 98, 6); }
  const aw = w < 700 ? w * 0.8 : 330; for (let x = (w % aw) / 2 - aw / 2; x < w; x += aw) { const g = c.createLinearGradient(0, 70, 0, h); g.addColorStop(0, '#05030a'); g.addColorStop(1, '#1b0d2c'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 44, h); c.lineTo(x + 44, 250); c.quadraticCurveTo(x + 50, 110, x + aw / 2, 56); c.quadraticCurveTo(x + aw - 50, 110, x + aw - 44, 250); c.lineTo(x + aw - 44, h); c.fill(); c.strokeStyle = '#57407a'; c.lineWidth = 5; c.stroke(); }
  c.lineWidth = 2.6; c.strokeStyle = '#76688f'; for (let i = 0; i < w / 130; i++) { const x = i * 130 + r() * 90, L = h * (0.14 + r() * 0.34); for (let y = 0, k = 0; y < L; y += 11, k++) { c.beginPath(); c.ellipse(x, y, k % 2 ? 2 : 4.5, 7.5, 0, 0, 7); c.stroke(); } }
}
function sky(c: C2, w: number, h: number, r: () => number) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1029'); g.addColorStop(0.55, '#2a1f38'); g.addColorStop(1, '#5a3b26'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 2600; i++) { c.fillStyle = `rgba(255,236,196,${r() ** 2})`; const s = 0.6 + r() * 1.5; c.fillRect(r() * w, r() * h, s, s); }
  c.strokeStyle = '#e8c77a66'; c.fillStyle = '#ffe9b8'; c.lineWidth = 1;
  const glyphs = ['M0 60 30 0 60 60M12 38H48', 'M0 0 15 60 30 20 45 60 60 0', 'M0 0V60M0 0C50 0 50 28 0 28 60 28 60 60 0 60', 'M55 10C20-15-10 25 10 50 30 70 50 55 55 45', 'M0 0V60L45 0V60'];
  for (let i = 0; i < w * h / 62000; i++) { c.save(); c.translate(r() * w, r() * h); c.rotate(r() - 0.5); const p = glyphs[Math.floor(r() * 5)]; c.stroke(new Path2D(p)); for (const q of p.match(/-?\d+[ -]-?\d+/g) ?? []) { const [a, b] = q.split(/(?<=\d)[ ]|(?<=\d)(?=-)/).map(Number); c.beginPath(); c.arc(a, b || 0, 1.9, 0, 7); c.fill(); } c.restore(); }
}
function cobbles(c: C2, w: number, h: number, r: () => number) {
  c.fillStyle = '#0d0b14'; c.fillRect(0, 0, w, h);
  for (let y = 0, j = 0; y < h + 20; y += 21, j++) for (let x = j % 2 ? -18 : 0; x < w; x += 37) { const v = 30 + r() * 26; c.fillStyle = `rgb(${v + 8},${v},${v + 12})`; c.beginPath(); c.ellipse(x + 18, y + 10, 16.5 + r() * 1.5, 8.6 + r(), r() * 0.14 - 0.07, 0, 7); c.fill(); c.fillStyle = '#fff1'; c.beginPath(); c.ellipse(x + 16, y + 7, 10, 3, 0, 0, 7); c.fill(); }
}
/** The back wall at night, with ivy, and the moon over it. */
function hedge(c: C2, w: number, h: number, r: () => number) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#101a33'); g.addColorStop(0.45, '#1d2c3a'); g.addColorStop(1, '#17231a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 9000; i++) { c.fillStyle = `rgba(255,240,205,${r() ** 2})`; c.fillRect(r() * w, r() * h * 0.4, 1.6, 1.6); }
  const mx = w * 0.82, my = 130; c.fillStyle = '#fff0c21c'; c.beginPath(); c.arc(mx, my, 92, 0, 7); c.fill(); c.fillStyle = '#f6e7b8'; c.beginPath(); c.arc(mx, my, 42, 0, 7); c.fill(); c.fillStyle = '#e2cf9a'; for (const [x, y, q] of [[-12, -8, 8], [14, 10, 6], [4, -20, 4]]) { c.beginPath(); c.arc(mx + x, my + y, q, 0, 7); c.fill(); }
  const top = h * 0.3; for (let y = top, j = 0; y < h; y += 27, j++) for (let x = j % 2 ? -34 : 0; x < w; x += 68) { const v = 40 + r() * 20; c.fillStyle = `rgb(${v + 20},${v + 6},${v})`; c.fillRect(x + 1, y + 1, 66, 25); }
  c.fillStyle = '#5a4a3e'; c.fillRect(0, top - 11, w, 13); c.fillStyle = '#0003'; c.fillRect(0, top + 2, w, 5);
  for (let k = 0; k < w / 74; k++) { let x = k * 74 + r() * 50, y = top - 8 - r() * 16; const n = 14 + r() * 50; for (let i = 0; i < n; i++) { x += (r() - 0.5) * 26; y += 7 + r() * 9; const q = 8 + r() * 9; c.fillStyle = ['#2c4a2c', '#3b6138', '#22402c', '#4b7040'][Math.floor(r() * 4)]; c.save(); c.translate(x, y); c.rotate(r() * 6); c.beginPath(); c.moveTo(0, -q); c.quadraticCurveTo(q, -q * 0.4, q * 0.5, q * 0.6); c.quadraticCurveTo(0, q * 0.3, -q * 0.5, q * 0.6); c.quadraticCurveTo(-q, -q * 0.4, 0, -q); c.fill(); c.restore(); } }
}
/** Your library is built out of wherever it is: planks and rope, stone, or branches. */
const GROUND: Record<string, { cloth: string[]; wood: [string, string] }> = {
  harbour: { cloth: ['#1f4a5e', '#2c6a78', '#8a5a25', '#b9a67e', '#27405c', '#7c2f22', '#3d7a72', '#4a5a66'], wood: ['#5d6a6c', '#6d7a78'] },
  hill: { cloth: ['#4a3a6a', '#64395a', '#7c2f22', '#3b4a78', '#8a6a35', '#5a4a80', '#2f3f5a', '#8a4a5a'], wood: ['#5a5470', '#6a6484'] },
  woods: { cloth: ['#2f5a3c', '#4a6a2a', '#7a5226', '#8a7a30', '#245046', '#94452c', '#5a6a3a', '#3a5a2c'], wood: ['#5d4a22', '#6c5a2c'] },
};
function dress(c: C2, place: string, w: number, h: number, r: () => number) {
  const big = w > 700 ? 1 : 0.62;
  if (place === 'harbour') {
    c.lineCap = 'round'; for (let k = 0; k < Math.ceil(w / 420); k++) { const x = k * 420 - 20, y = 64 + r() * 30; c.strokeStyle = '#b89a66'; c.lineWidth = 5 * big; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 210, y + 110 * big, x + 420, y); c.stroke(); for (let i = 1; i < 6; i++) { const t = i / 6, fx = x + 420 * t, fy = y + 220 * big * t * (1 - t); c.fillStyle = i % 2 ? '#a8402a' : '#e8dcc0'; c.beginPath(); c.ellipse(fx, fy + 12 * big, 9 * big, 13 * big, 0, 0, 7); c.fill(); } }
    const g = c.createLinearGradient(0, h * 0.72, 0, h); g.addColorStop(0, '#1d5a7000'); g.addColorStop(1, '#2b88a0aa'); c.fillStyle = g; c.fillRect(0, h * 0.72, w, h * 0.28);
    c.strokeStyle = '#bff0f055'; c.lineWidth = 2; for (let i = 0; i < w / 16; i++) { const x = r() * w, y = h * (0.76 + r() * 0.24); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y - 7, x + 32, y); c.stroke(); }
  } else if (place === 'hill') {
    c.strokeStyle = '#8a84a855'; c.lineWidth = 2; const W = w < 700 ? w * 0.94 : 430; // stone arches in front of the shelves
    for (let x = (w % W) / 2 - W / 2; x < w; x += W) { c.fillStyle = '#4a4660'; c.beginPath(); c.moveTo(x - 20, h); c.lineTo(x - 20, 0); c.lineTo(x + W + 20, 0); c.lineTo(x + W + 20, h); c.lineTo(x + W - 16, h); c.lineTo(x + W - 16, 190); c.quadraticCurveTo(x + W - 16, 60, x + W / 2, 34); c.quadraticCurveTo(x + 16, 60, x + 16, 190); c.lineTo(x + 16, h); c.closePath(); c.fill(); c.stroke(); for (let y = 30; y < h; y += 34) { c.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.2})`; c.fillRect(x - 16, y, 32, 3); } }
  } else if (place === 'woods') {
    for (let k = 0; k < 2 + w / 380; k++) { let x = (k % 2 ? w : 0) + (r() - 0.5) * 60, y = h * r() * 0.8, a = k % 2 ? Math.PI + 0.3 : -0.3; c.strokeStyle = '#4a3420'; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const L = 26 * big; c.lineWidth = (17 - i) * big; c.beginPath(); c.moveTo(x, y); x += Math.cos(a) * L; y += Math.sin(a) * L; a += (r() - 0.5) * 0.7; c.lineTo(x, y); c.stroke(); for (let j = 0; j < 4; j++) { c.fillStyle = ['#3f7a4a', '#5a8f3f', '#2d5f43', '#86a244'][Math.floor(r() * 4)]; c.beginPath(); c.ellipse(x + (r() - 0.5) * 54 * big, y + (r() - 0.5) * 54 * big, 12 * big, 5.5 * big, r() * 6, 0, 7); c.fill(); } } }
  }
}
function paintRoom(room: string, place: string, w: number, h: number): HTMLCanvasElement {
  const v = document.createElement('canvas'); v.width = w; v.height = h; const c = v.getContext('2d')!, r = mix(room.length * 97 + 11);
  if (room === 'characters') wallpaper(c, w, h, r); else if (room === 'wing' || room === 'below') crypt(c, w, h, r); else if (room === 'author') sky(c, w, h, r); else if (room === 'town') cobbles(c, w, h, r); else if (room === 'garden') hedge(c, w, h, r);
  else { const g = GROUND[place]; cases(c, w, h, r, g ? g.cloth : room === 'shelves' ? CLOTH.slice(2) : CLOTH, g ? g.wood[room === 'shelves' ? 1 : 0] : room === 'shelves' ? '#6a4526' : '#5a3a20'); if (room === 'desk') moon(c, w, h, r); if (g) dress(c, place, w, h, r); }
  return v;
}

// ---------- the living part ----------
interface Mote { x: number; y: number; z: number; a: number; ch: string }
export class Scene {
  private box = document.createElement('div'); private dim = document.createElement('canvas'); private lit = document.createElement('canvas'); private air = document.createElement('canvas');
  private room = ''; private place = ''; private w = 0; private h = 0; private motes: Mote[] = []; private last = 0; private ash = false; calm = false;
  private at = { x: 0.3, y: 0.3 };
  constructor() {
    this.box.id = 'scene'; this.box.setAttribute('aria-hidden', 'true'); this.dim.className = 'dim'; this.lit.className = 'lit'; this.air.className = 'air'; this.box.append(this.dim, this.lit, this.air); document.body.prepend(this.box);
    let t = 0; window.addEventListener('resize', () => { if (innerWidth === this.w && Math.abs(innerHeight - this.h) < 160) return; /* only a phone's address bar */ clearTimeout(t); t = window.setTimeout(() => this.paint(), 150); });
    for (let i = 0; i < 46; i++) this.motes.push({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random(), a: Math.random() * 7, ch: 'whisperhush'[i % 11] });
  }
  set(room: string, ash: boolean, place = 'street') { this.ash = ash; if (room !== this.room || place !== this.place) { const first = !this.room; this.room = room; this.place = place; this.paint(); if (!first) { this.box.classList.remove('roomswap'); void this.box.offsetWidth; this.box.classList.add('roomswap'); } } }
  /** Where the light is, in window pixels. */
  light(x: number, y: number) { const a = x / innerWidth, b = y / innerHeight; if (Math.abs(a - this.at.x) + Math.abs(b - this.at.y) < 0.004) return; this.at = { x: a, y: b }; this.lit.style.setProperty('--lx', `${(a * 100).toFixed(1)}%`); this.lit.style.setProperty('--ly', `${(b * 100).toFixed(1)}%`); }
  private paint() {
    const w = this.w = innerWidth, h = this.h = Math.max(innerHeight, 400), art = paintRoom(this.room, this.place, w, h);
    for (const v of [this.dim, this.lit, this.air]) { v.width = w; v.height = h; }
    const d = this.dim.getContext('2d')!, l = this.lit.getContext('2d')!; d.drawImage(art, 0, 0); l.drawImage(art, 0, 0);
    d.globalCompositeOperation = 'multiply'; d.fillStyle = this.room === 'wing' ? '#4a3a66' : this.room === 'author' ? '#8a80a0' : '#3a3a4c'; d.fillRect(0, 0, w, h);
    l.globalCompositeOperation = 'multiply'; l.fillStyle = this.room === 'wing' ? '#c79cf0' : this.room === 'author' ? '#ffe4b0' : '#ffbf78'; l.fillRect(0, 0, w, h);
    d.globalCompositeOperation = 'source-over'; const g = d.createLinearGradient(0, h * 0.5, 0, h); g.addColorStop(0, '#0000'); g.addColorStop(1, '#050304cc'); d.fillStyle = g; d.fillRect(0, 0, w, h);
  }
  frame(t: number) {
    if (this.calm || t - this.last < 33) return;
    const dt = Math.min(0.1, (t - this.last) / 1000), c = this.air.getContext('2d')!, { w, h } = this; this.last = t; c.clearRect(0, 0, w, h);
    const wing = this.room === 'wing', gold = this.room === 'author'; c.textAlign = 'center';
    for (const m of this.motes) {
      m.a += dt; m.x += Math.sin(m.a * 0.4 * m.z) * 0.00035 + 0.00012; m.y += (this.ash ? 0.05 * m.z : wing ? -0.022 * m.z : -0.006 * m.z) * dt;
      if (m.y < -0.03) m.y = 1.02; if (m.y > 1.03) m.y = -0.02; if (m.x > 1.02) m.x = -0.02;
      const near = Math.max(0, 1 - Math.hypot((m.x - this.at.x) * w, (m.y - this.at.y) * h) / (Math.max(w, h) * 0.55)), tw = 0.6 + 0.4 * Math.sin(m.a * 1.7);
      if (wing) { c.globalAlpha = 0.34 * tw; c.fillStyle = '#c9a6ee'; c.font = `${12 + m.z * 9}px "IM Fell English", serif`; c.fillText(m.ch, m.x * w, m.y * h); continue; }
      c.globalAlpha = this.ash ? 0.5 * tw : gold ? 0.7 * tw : 0.08 + near * 0.62 * tw; c.fillStyle = this.ash ? (m.z > 1.15 ? '#ff9a4a' : '#9c928a') : '#ffdf9e';
      c.beginPath(); if (this.ash) c.ellipse(m.x * w, m.y * h, m.z * 2.2, m.z * 1.1, m.a, 0, 7); else c.arc(m.x * w, m.y * h, m.z * 1.25, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  }
}
