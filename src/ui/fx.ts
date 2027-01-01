// Short-lived things that fly over the screen: letters to the pen, sparks, dust, a travelling flame.
interface Bit { kind: 'letter' | 'spark' | 'dust' | 'ring' | 'flame' | 'ink' | 'text'; x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; col: string; ch: string; tx: number; ty: number; done?: () => void }
const cv = document.createElement('canvas'), cx = cv.getContext('2d')!, bits: Bit[] = [];
let on = false, last = 0; cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true');
export const fx = { calm: false };
export const still = () => fx.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
const blank = { vx: 0, vy: 0, t: 0, life: 1, size: 2, col: '#ffd27a', ch: '', tx: 0, ty: 0 };
function add(b: Partial<Bit> & Pick<Bit, 'kind' | 'x' | 'y'>) {
  if (bits.length > 260) bits.shift();
  bits.push({ ...blank, ...b }); if (!on) { on = true; const host = document.querySelector('dialog[open]') ?? document.body; if (cv.parentElement !== host) host.append(cv); const k = Math.min(2, devicePixelRatio); cv.width = innerWidth * k; cv.height = innerHeight * k; cx.setTransform(k, 0, 0, k, 0, 0); last = performance.now(); requestAnimationFrame(run); }
}
const R = (a: number, b: number) => a + Math.random() * (b - a);
export function letter(x: number, y: number, tx: number, ty: number, ch: string) { if (!still()) add({ kind: 'letter', x, y, tx, ty, ch, life: 0.34, size: 22, vx: R(-60, 60), done: () => { for (let i = 0; i < 3; i++) add({ kind: 'ink', x: tx, y: ty, vx: R(-50, 50), vy: R(-70, 10), life: R(0.2, 0.45), size: R(0.7, 2), col: '#1b1220' }); } }); }
export function sparks(x: number, y: number, n = 14, col = '#ffc864', power = 1) { if (!still()) for (let i = 0; i < n; i++) { const a = R(0, 6.3), v = R(50, 200) * power; add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: R(0.35, 0.85), size: R(1, 2.6), col }); } }
export function dust(x: number, y: number, w = 30) { if (!still()) for (let i = 0; i < 9; i++) add({ kind: 'dust', x: x + R(-w, w), y, vx: R(-26, 26), vy: R(-22, -4), life: R(0.5, 1), size: R(4, 9), col: '#cdb38a' }); }
export function ring(x: number, y: number, col = '#ffd98a', size = 90) { if (!still()) add({ kind: 'ring', x, y, life: 0.6, size, col }); }
export function carry(x: number, y: number, tx: number, ty: number) { if (!still()) add({ kind: 'flame', x, y, tx, ty, life: 0.42, size: 9 }); }
export function rise(x: number, y: number, text: string, col = '#ffe3ae') { if (!still()) add({ kind: 'text', x, y, vy: -46, life: 1, size: 20, ch: text, col }); }
function run(now: number) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; cx.clearRect(0, 0, innerWidth, innerHeight); cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i]; b.t += dt; const k = b.t / b.life; if (k >= 1) { bits.splice(i, 1); b.done?.(); continue; }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.fillStyle = b.col;
    if (b.kind === 'letter' || b.kind === 'flame') {
      const e = k * k * (3 - 2 * k), x = b.x + (b.tx - b.x) * e + Math.sin(k * 3.14) * b.vx, y = b.y + (b.ty - b.y) * e - Math.sin(k * 3.14) * (b.kind === 'flame' ? 34 : 20);
      if (b.kind === 'letter') { cx.save(); cx.translate(x, y); cx.rotate((1 - k) * b.vx * 0.012); cx.globalAlpha = Math.min(1, k * 6); cx.font = `${b.size}px "IM Fell English", serif`; cx.fillStyle = k > 0.55 ? '#2b1a12' : '#ffe9bd'; cx.fillText(b.ch, 0, 0); cx.restore(); }
      else { glow(x, y, 34, '255,170,70', 0.8); glow(x, y, 9, '255,244,200', 1); add({ kind: 'spark', x, y, vx: R(-20, 20), vy: R(-10, 30), life: 0.4, size: 1.6 }); }
      continue;
    }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.kind === 'spark') { b.vy += 300 * dt; b.vx *= 1 - dt * 1.5; cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 1 - k; cx.strokeStyle = b.col; cx.lineWidth = b.size; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03); cx.stroke(); }
    else if (b.kind === 'ink') { b.vy += 420 * dt; cx.globalAlpha = 1 - k * 0.6; cx.beginPath(); cx.arc(b.x, b.y, b.size, 0, 7); cx.fill(); }
    else if (b.kind === 'dust') { b.vx *= 1 - dt * 2; cx.globalAlpha = (1 - k) * 0.2; cx.beginPath(); cx.arc(b.x, b.y, b.size * (1 + k * 1.6), 0, 7); cx.fill(); }
    else if (b.kind === 'text') { cx.globalAlpha = Math.min(1, (1 - k) * 2); cx.font = `700 ${b.size}px "Alegreya Sans", sans-serif`; cx.shadowColor = '#000'; cx.shadowBlur = 6; cx.fillText(b.ch, b.x, b.y); cx.shadowBlur = 0; }
    else { const e = 1 - (1 - k) ** 3; cx.globalAlpha = (1 - k) * 0.8; cx.strokeStyle = b.col; cx.lineWidth = 3 * (1 - k) + 0.5; cx.beginPath(); cx.arc(b.x, b.y, b.size * e, 0, 7); cx.stroke(); }
  }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  if (bits.length) requestAnimationFrame(run); else { on = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
}
function glow(x: number, y: number, r: number, rgb: string, a: number) { cx.globalCompositeOperation = 'lighter'; const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); }
