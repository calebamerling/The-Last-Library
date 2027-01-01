import type { PageView } from './page';
import { crackle } from './sound';

interface Spark { x: number; y: number; vx: number; vy: number; life: number; ch: string; spin: number; size: number }
/** Burn the page on screen. Resolves when it's over; a tap or key skips to the end. */
export function burnPage(page: PageView, opts: { seconds: number; calm: boolean; sound: boolean }): Promise<void> {
  const host = page.el, rect = host.getBoundingClientRect();
  const PAD = Math.min(160, window.innerWidth * 0.2), TOP = 260;
  const cv = document.createElement('canvas'), W = rect.width + PAD * 2, H = rect.height + TOP + 60, k = Math.min(2, devicePixelRatio);
  cv.className = 'fire'; cv.width = W * k; cv.height = H * k;
  Object.assign(cv.style, { width: `${W}px`, height: `${H}px`, left: `${rect.left - PAD}px`, top: `${rect.top - TOP}px` });
  const letters = page.letters();
  document.body.append(cv);
  host.classList.add('burning');
  document.body.classList.add('ablaze');
  const c = cv.getContext('2d')!; c.scale(k, k);

  // A coarse field of burn times: fire starts at a lower corner and eats unevenly.
  const S = 4, gw = Math.ceil(rect.width / S), gh = Math.ceil(rect.height / S), field = new Float32Array(gw * gh);
  const noise = makeNoise();
  const sx = gw * (Math.random() < 0.5 ? 0.12 : 0.88), sy = gh * 1.02, far = Math.hypot(gw, gh) * 0.92;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const d = Math.hypot(x - sx, y - sy) / far;
    field[y * gw + x] = d * 0.78 + noise(x / 22, y / 22) * 0.2 + noise(x / 6, y / 6) * 0.07;
  }
  const mask = document.createElement('canvas'); mask.width = gw; mask.height = gh;
  const mc = mask.getContext('2d')!, img = mc.createImageData(gw, gh);
  const sheet = document.createElement('canvas'); sheet.width = rect.width; sheet.height = rect.height;
  const pc = sheet.getContext('2d')!;
  const sparks: Spark[] = []; let gone = new Uint8Array(letters.length);
  const stop = opts.sound ? crackle(opts.seconds) : () => {};

  return new Promise(done => {
    let t0 = performance.now(), last = t0, over = false;
    const finish = () => { if (over) return; over = true; stop(); cv.remove(); host.classList.remove('burning'); document.body.classList.remove('ablaze'); window.removeEventListener('pointerdown', finish); window.removeEventListener('keydown', finish); setTimeout(done, 120); }; // wait, or the key that skips also closes the letter that follows
    setTimeout(() => { window.addEventListener('pointerdown', finish); window.addEventListener('keydown', finish); }, 350);
    const burnFor = opts.seconds * 0.8;
    const frame = (now: number) => {
      if (over) return;
      const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
      const p = ease(Math.min(1, t / burnFor)) * 1.12;
      for (let i = 0; i < field.length; i++) {
        const a = field[i] - p, j = i * 4;
        // paper, scorch, glowing edge, nothing
        if (a > 0.09) { img.data[j] = 236; img.data[j + 1] = 221; img.data[j + 2] = 187; img.data[j + 3] = 255; }
        else if (a > 0.022) { const q = (a - 0.022) / 0.068; img.data[j] = 40 + 196 * q; img.data[j + 1] = 22 + 199 * q * q; img.data[j + 2] = 12 + 175 * q * q * q; img.data[j + 3] = 255; }
        else if (a > 0) { const q = a / 0.022; img.data[j] = 255; img.data[j + 1] = 225 - 140 * q; img.data[j + 2] = 130 - 110 * q; img.data[j + 3] = 255; }
        else img.data[j + 3] = 0;
      }
      mc.putImageData(img, 0, 0);
      c.clearRect(0, 0, W, H);
      pc.clearRect(0, 0, rect.width, rect.height); pc.imageSmoothingEnabled = true; pc.drawImage(mask, 0, 0, rect.width, rect.height);
      c.drawImage(sheet, PAD, TOP);
      // letters still on the paper, and letters leaving it
      c.font = '19px "IM Fell English", serif'; c.textAlign = 'center'; c.fillStyle = '#2b1a12';
      for (let i = 0; i < letters.length; i++) {
        if (gone[i]) continue;
        const L = letters[i], gx = Math.min(gw - 1, Math.max(0, Math.floor(L.x / S))), gy = Math.min(gh - 1, Math.max(0, Math.floor(L.y / S)));
        if (field[gy * gw + gx] - p < 0.03) { gone[i] = 1; sparks.push({ x: PAD + L.x, y: TOP + L.y, vx: (Math.random() - 0.5) * 50, vy: -50 - Math.random() * 120, life: 1.3 + Math.random() * 1.3, ch: L.ch, spin: (Math.random() - 0.5) * 4, size: 17 }); }
        else c.fillText(L.ch, PAD + L.x, TOP + L.y);
      }
      if (!opts.calm && t < burnFor) for (let i = 0; i < 4; i++) {
        const q = Math.floor(Math.random() * field.length), a = field[q] - p;
        if (Math.abs(a) < 0.03) sparks.push({ x: PAD + (q % gw) * S, y: TOP + Math.floor(q / gw) * S, vx: (Math.random() - 0.5) * 70, vy: -70 - Math.random() * 170, life: 0.5 + Math.random() * 1.3, ch: '', spin: 0, size: 1 + Math.random() * 1.8 });
      }
      c.globalCompositeOperation = 'lighter';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.life -= dt; if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.vx += Math.sin(now / 300 + i) * 40 * dt; s.vy -= 26 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        const a = Math.min(1, s.life * 1.3); c.globalAlpha = a; c.fillStyle = s.life > 0.9 ? '#ffd27a' : s.life > 0.45 ? '#ff8a3c' : '#a8321a';
        if (s.ch) { c.save(); c.translate(s.x, s.y); c.rotate(s.spin * (1.6 - s.life)); c.font = `${s.size}px "IM Fell English", serif`; c.fillText(s.ch, 0, 0); c.restore(); }
        else { c.beginPath(); c.arc(s.x, s.y, s.size, 0, 7); c.fill(); }
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      if (t >= opts.seconds) finish(); else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
const ease = (t: number) => 0.55 * t + 0.45 * t * t;
function makeNoise() {
  const r = Array.from({ length: 4096 }, () => Math.random());
  const at = (x: number, y: number) => r[((x & 63) + (y & 63) * 64)];
  const f = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), a = f(x - xi), b = f(y - yi); return (at(xi, yi) * (1 - a) + at(xi + 1, yi) * a) * (1 - b) + (at(xi, yi + 1) * (1 - a) + at(xi + 1, yi + 1) * a) * b; };
}
