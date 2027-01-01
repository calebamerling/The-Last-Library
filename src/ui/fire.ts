// The burning page. A shader draws the paper, the glowing edge and the flames; a 2D layer on top carries letters, sparks and ash.
// Both read the same map of burn times, so each letter leaves at the moment the fire reaches it.
import type { Glyph, PageView } from './page';
import { TILE } from './scene';
import { crackle } from './sound';

const S = 4; // pixels per cell of the burn map
const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float;
uniform vec2 res; uniform vec4 page, spine; uniform float t, prog, heat, k, calm; uniform sampler2D map, tex;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0., w = .5; for (int i = 0; i < 4; i++) { a += w * n(p); p = p * 2.03 + 17.1; w *= .5; } return a; }
float when(vec2 q){ vec2 u = (q - page.xy) / page.zw; return texture2D(map, clamp(u, .002, .998)).r * 1.3; }
float inside(vec2 q, vec4 r){ vec2 a = step(r.xy, q) * step(q, r.xy + r.zw); return a.x * a.y; }
void main(){
  vec2 q = vec2(gl_FragCoord.x, res.y * k - gl_FragCoord.y) / k; vec3 col = vec3(0.); float al = 0.;
  float rough = (fbm(q * .045) - .5) * .1 + (n(q * .22) - .5) * .03;
  if (inside(q, page) > .5) {
    float a = when(q) + rough - prog; vec2 u = (q - page.xy) / page.zw;
    if (a > 0.) {
      vec3 paper = texture2D(tex, u).rgb;
      paper *= mix(vec3(1.), vec3(.60, .36, .16), smoothstep(.17, .035, a));
      paper = mix(paper, vec3(.035, .018, .012), smoothstep(.055, .012, a));
      paper += vec3(1., .42, .09) * exp(-a * 13.) * .28 * heat * (.7 + .5 * n(vec2(t * 7., q.y * .01)));
      float e = smoothstep(.016, .0, a) * (.65 + .7 * n(q * .11 + t * 2.5)); paper = mix(paper, vec3(1.6, .62, .13), min(1., e)); paper += vec3(1., .8, .4) * smoothstep(.006, 0., a) * .8;
      col = paper; al = 1.;
    } else { // what's left hanging: black lace with embers crawling through it
      float lace = smoothstep(.46, .62, fbm(q * .06 + 9.) + a * 1.6), glow = pow(n(q * .16 + vec2(0., t * .9)), 5.) * smoothstep(-.28, 0., a);
      al = lace * .93 * smoothstep(-.34, -.05, a); col = vec3(.03, .02, .018) * al + vec3(1.5, .42, .07) * glow * lace * 1.5;
    }
  }
  float f = 0., reach = min(250., page.w * .62);
  vec4 zone = vec4(page.x - 70., min(page.y, spine.y) - 260., page.z + 140., 0.); zone.w = page.y + page.w - zone.y + 4.;
  if (inside(q, zone) > .5) for (int i = 0; i < 12; i++) { // look down for burning edge that could be feeding a flame here
    float d = (float(i) + n(q * .35 + t) * .6) / 12.; vec2 s = q + vec2((n(vec2(q.x * .016, q.y * .013 + t * 2.1)) - .5) * 105. * d, d * reach);
    float b = inside(s, page), a = when(s) + (n(s * .05) - .5) * .09 - prog;
    f += b * smoothstep(-.11, -.015, a) * smoothstep(.022, 0., a) * (1. - d) * (1. - d * .5);
    if (inside(s, spine) > .5) f += smoothstep(.34, .75, fbm(vec2(s.x * .05, t * .8))) * (1. - smoothstep(0., .55, d)) * .5 * smoothstep(.16, .3, prog) * smoothstep(1.25, .85, prog);
  }
  float tongue = fbm(vec2(q.x * .022, q.y * .0105 + t * 1.75) + fbm(q * .012 + vec2(0., t)) * .9);
  float lick = smoothstep(.3, .92, tongue); float fl = clamp((1. - exp(-f * .55)) * (lick * 1.5 + lick * lick * .5), 0., 1.35) * heat * (1. - calm * .6);
  vec3 flame = vec3(.95, .17, .02) * smoothstep(.02, .36, fl) + vec3(.35, .37, .05) * smoothstep(.26, .74, fl) + vec3(.1, .36, .2) * smoothstep(.62, 1.05, fl) + vec3(0., .1, .35) * smoothstep(.95, 1.3, fl);
  float fa = smoothstep(.02, .6, fl) * .78; col = col * (1. - fa * .75) + flame; al = al + (1. - al) * fa * .8;
  float room = exp(-length((q - page.xy - page.zw * .5) / vec2(560., 470.)) * 1.5) * heat * .2 * (.8 + .3 * n(vec2(t * 6., 1.))); col += vec3(1., .36, .08) * room * (1. - al);
  gl_FragColor = vec4(col, clamp(al, 0., 1.));
}`;
interface Spark { x: number; y: number; vx: number; vy: number; life: number; max: number; ch: string; spin: number; size: number; ash: boolean }

/** Burn the page on screen. Resolves when it's over; a tap or key skips to the end. */
export function burnPage(page: PageView, opts: { seconds: number; calm: boolean; sound: boolean; spines: DOMRect | null }): Promise<void> {
  const host = page.el, rect = host.getBoundingClientRect(), W = innerWidth, H = innerHeight, letters = page.letters();
  const layer = (k: number) => { const v = document.createElement('canvas'); v.className = 'fire'; v.width = W * k; v.height = H * k; v.style.cssText = `width:${W}px;height:${H}px`; document.body.append(v); return v; };
  const k = Math.min(1.25, devicePixelRatio), over2 = Math.min(2, devicePixelRatio);

  // burn times: fire starts at a lower corner and eats unevenly
  const gw = Math.ceil(rect.width / S), gh = Math.ceil(rect.height / S), field = new Float32Array(gw * gh), noise = makeNoise();
  const sx = gw * (Math.random() < 0.5 ? 0.1 : 0.9), sy = gh * 1.02, far = Math.hypot(gw, gh) * 0.92;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) field[y * gw + x] = 0.05 + Math.hypot(x - sx, y - sy) / far * 0.8 + noise(x / 24, y / 24) * 0.22 + noise(x / 8, y / 8) * 0.05;
  const sheet = drawSheet(page, rect, letters, over2), gl = layer(k), draw = shader(gl, field, gw, gh, sheet, rect, opts.spines, k, W, H, opts.calm) ?? plain(gl, field, gw, gh, sheet, rect, k);
  const top = layer(over2), c = top.getContext('2d')!; c.scale(over2, over2);
  host.classList.add('burning'); document.body.classList.add('ablaze');
  const spot = ember(), sparks: Spark[] = [], gone = new Uint8Array(letters.length), stop = opts.sound ? crackle(opts.seconds) : () => {};

  return new Promise(done => {
    let t0 = performance.now(), last = t0, over = false;
    const finish = () => { if (over) return; over = true; stop(); gl.remove(); top.remove(); window.removeEventListener('pointerdown', finish); window.removeEventListener('keydown', finish); setTimeout(() => { done(); setTimeout(() => { host.classList.remove('burning'); document.body.classList.remove('ablaze'); }); }, 120); }; // wait, or the key that skips also closes the letter that follows
    setTimeout(() => { window.addEventListener('pointerdown', finish); window.addEventListener('keydown', finish); }, 350);
    const burnFor = opts.seconds * 0.8;
    const frame = (now: number) => {
      if (over) return;
      const t = Math.max(0, now - t0) / 1000, dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      const u = Math.min(1, t / burnFor), p = (0.55 * u + 0.45 * u * u) * 1.24, heat = Math.min(1, t * 2.5) * Math.min(1, Math.max(0, (opts.seconds - t) / (opts.seconds * 0.22)));
      draw(t, p, heat);
      c.clearRect(0, 0, W, H); c.textBaseline = 'alphabetic';
      for (let i = 0; i < letters.length; i++) {
        if (gone[i]) continue;
        const L = letters[i], gx = Math.min(gw - 1, Math.max(0, Math.floor(L.x / S))), gy = Math.min(gh - 1, Math.max(0, Math.floor(L.y / S)));
        if (field[gy * gw + gx] - p < 0.02) { gone[i] = 1; if (!opts.calm || i % 3 === 0) { const m = 1.4 + Math.random() * 1.7; sparks.push({ x: rect.left + L.x, y: rect.top + L.y, vx: (Math.random() - 0.5) * 60, vy: -60 - Math.random() * 150, life: m, max: m, ch: L.ch, spin: (Math.random() - 0.5) * 4, size: L.size, ash: false }); } }
      }
      if (!opts.calm && u < 1) for (let i = 0; i < 7; i++) {
        const q = Math.floor(Math.random() * field.length), a = field[q] - p;
        if (Math.abs(a) < 0.035) { const m = 0.6 + Math.random() * 1.9, ash = Math.random() < 0.3; sparks.push({ x: rect.left + (q % gw) * S, y: rect.top + Math.floor(q / gw) * S, vx: (Math.random() - 0.5) * 90, vy: -90 - Math.random() * 240, life: m, max: m, ch: '', spin: (Math.random() - 0.5) * 6, size: ash ? 2 + Math.random() * 4 : 1 + Math.random() * 1.8, ash }); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.life -= dt; if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.vx += Math.sin(now / 260 + s.y * 0.02 + i) * 95 * dt; s.vy -= (s.ash ? -60 : 34) * dt; s.vx *= 1 - dt * 0.5; s.x += s.vx * dt; s.y += s.vy * dt;
        const q = s.life / s.max, a = Math.min(1, q * 2.2);
        if (s.ash) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = a * 0.75; c.fillStyle = '#1a1210'; c.save(); c.translate(s.x, s.y); c.rotate(s.spin * s.life); c.scale(1, 0.5 + 0.5 * Math.sin(s.life * 7)); c.fillRect(-s.size, -s.size * 0.6, s.size * 2, s.size * 1.2); c.restore(); continue; }
        c.globalCompositeOperation = 'lighter'; const g = (s.ch ? 15 : 7 + s.size * 4) * (0.6 + q * 0.6); c.globalAlpha = a * (s.ch ? 0.5 : 0.85); c.drawImage(spot, s.x - g, s.y - g, g * 2, g * 2);
        c.globalAlpha = a; c.fillStyle = q > 0.66 ? '#ffe7a8' : q > 0.33 ? '#ff9a45' : '#b73a1c';
        if (s.ch) { c.save(); c.translate(s.x, s.y); c.rotate(s.spin * (1 - q)); c.font = `${s.size * (0.7 + q * 0.4)}px "IM Fell English", serif`; c.fillText(s.ch, 0, 0); c.restore(); } else { c.beginPath(); c.arc(s.x, s.y, s.size, 0, 7); c.fill(); }
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      if (t >= opts.seconds) finish(); else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
/** The paper as a picture, text and all. */
function drawSheet(page: PageView, r: DOMRect, letters: Glyph[], k: number): HTMLCanvasElement {
  const v = document.createElement('canvas'); v.width = r.width * k; v.height = r.height * k; const c = v.getContext('2d')!; c.scale(k, k);
  const g = c.createRadialGradient(r.width * 0.42, r.height * 0.22, 0, r.width * 0.42, r.height * 0.22, r.width * 0.85); g.addColorStop(0, '#f9efd6'); g.addColorStop(0.55, '#eddebb'); g.addColorStop(1, '#d6bf8c'); c.fillStyle = g; c.fillRect(0, 0, r.width, r.height); if (TILE.paper) { c.fillStyle = c.createPattern(TILE.paper, 'repeat')!; c.fillRect(0, 0, r.width, r.height); }
  c.fillStyle = '#6d4a30'; c.textAlign = 'center'; c.font = 'italic 18px "IM Fell English", serif'; c.fillText(page.title(), r.width / 2, r.width < 480 ? 34 : 45);
  c.fillStyle = '#2b1a12'; c.textAlign = 'left'; for (const l of letters) { c.font = `${l.size}px "IM Fell English", serif`; c.fillText(l.ch, l.x, l.y); }
  return v;
}
type Draw = (t: number, prog: number, heat: number) => void;
function shader(v: HTMLCanvasElement, field: Float32Array, gw: number, gh: number, sheet: HTMLCanvasElement, r: DOMRect, sp: DOMRect | null, k: number, W: number, H: number, calm: boolean): Draw | null {
  const g = v.getContext('webgl', { premultipliedAlpha: true, alpha: true }); if (!g) return null;
  const pr = g.createProgram(); for (const [type, src] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]] as const) { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s); }
  g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) { const fresh = v.cloneNode() as HTMLCanvasElement; v.replaceWith(fresh); return null; }
  g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const at = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
  const u = (n: string) => g.getUniformLocation(pr, n), tex = (i: number) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); };
  const bytes = new Uint8Array(gw * gh * 4); for (let i = 0; i < field.length; i++) bytes[i * 4] = Math.min(255, field[i] / 1.3 * 255);
  tex(0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, gw, gh, 0, g.RGBA, g.UNSIGNED_BYTE, bytes); tex(1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, sheet);
  g.uniform1i(u('map'), 0); g.uniform1i(u('tex'), 1); g.uniform2f(u('res'), W, v.height / k); g.uniform4f(u('page'), r.left, r.top, r.width, r.height); g.uniform4f(u('spine'), sp?.left ?? -9, sp?.top ?? -9, sp?.width ?? 0, sp?.height ?? 0); g.uniform1f(u('k'), k); g.uniform1f(u('calm'), calm ? 1 : 0); g.viewport(0, 0, v.width, v.height); void H;
  const ut = u('t'), up = u('prog'), uh = u('heat');
  let scale = k, slow = 0, before = 0;
  return (t, p, heat) => {
    // a slow phone gets a softer fire rather than a jerky one
    if (before && t - before > 0.03) slow++; before = t; if (slow > 8 && scale > 0.45) { slow = 0; scale = Math.max(0.45, scale * 0.65); v.width = W * scale; v.height = H * scale; g.viewport(0, 0, v.width, v.height); g.uniform1f(u('k'), scale); g.uniform2f(u('res'), W, v.height / scale); }
    g.uniform1f(ut, t); g.uniform1f(up, p); g.uniform1f(uh, heat); g.drawArrays(g.TRIANGLES, 0, 3); };
}
/** For browsers without WebGL: the same burn without the flames. */
function plain(old: HTMLCanvasElement, field: Float32Array, gw: number, gh: number, sheet: HTMLCanvasElement, r: DOMRect, k: number): Draw {
  const v = old.isConnected ? old : [...document.querySelectorAll<HTMLCanvasElement>('.fire')].pop()!, c = v.getContext('2d'); if (!c) return () => {};
  c.scale(k, k); const m = document.createElement('canvas'); m.width = gw; m.height = gh; const mc = m.getContext('2d')!, img = mc.createImageData(gw, gh), d = img.data;
  return (_t, p) => {
    for (let i = 0; i < field.length; i++) { const a = field[i] - p, j = i * 4, q = Math.max(0, Math.min(1, a / 0.12)); d[j] = a < 0.02 ? 255 : 30; d[j + 1] = a < 0.02 ? 130 : 15; d[j + 2] = a < 0.02 ? 40 : 8; d[j + 3] = a < 0 ? 0 : 255 * (1 - q * q); }
    mc.putImageData(img, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight); c.save(); c.drawImage(sheet, r.left, r.top, r.width, r.height); c.globalCompositeOperation = 'source-over'; c.drawImage(m, r.left, r.top, r.width, r.height);
    for (let i = 0; i < field.length; i++) d[i * 4 + 3] = field[i] - p < 0 ? 255 : 0; mc.putImageData(img, 0, 0); c.globalCompositeOperation = 'destination-out'; c.drawImage(m, r.left, r.top, r.width, r.height); c.restore();
  };
}
function ember() { const v = document.createElement('canvas'); v.width = v.height = 64; const c = v.getContext('2d')!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#ffb35acc'); g.addColorStop(0.3, '#ff7a2a55'); g.addColorStop(1, '#ff5a1000'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return v; }
function makeNoise() {
  const r = Array.from({ length: 4096 }, () => Math.random());
  const at = (x: number, y: number) => r[((x & 63) + (y & 63) * 64)];
  const f = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), a = f(x - xi), b = f(y - yi); return (at(xi, yi) * (1 - a) + at(xi + 1, yi) * a) * (1 - b) + (at(xi, yi + 1) * (1 - a) + at(xi + 1, yi + 1) * a) * b; };
}
