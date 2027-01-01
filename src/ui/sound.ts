let ac: AudioContext | null = null, noise: AudioBuffer | null = null;
function ready() {
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') void ac.resume();
    if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    return ac;
  } catch { return null; }
}
function puff(at: number, len: number, freq: number, vol: number, q = 1) {
  const a = ac!, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + len * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  src.connect(f).connect(g).connect(a.destination); src.start(at, Math.random()); src.stop(at + len);
}
export function scratch() { const a = ready(); if (a) puff(a.currentTime, 0.05 + Math.random() * 0.04, 2600 + Math.random() * 1800, 0.05, 1.4); }
export function thump() { const a = ready(); if (a) puff(a.currentTime, 0.16, 160, 0.35, 0.8); }
export function crackle(seconds: number): () => void {
  const a = ready(); if (!a) return () => {};
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
  src.buffer = noise; src.loop = true; f.type = 'lowpass'; f.frequency.value = 520;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2, t + seconds * 0.35); g.gain.linearRampToValueAtTime(0, t + seconds);
  src.connect(f).connect(g).connect(a.destination); src.start(); src.stop(t + seconds);
  const pops = setInterval(() => { if (Math.random() < 0.7) puff(a.currentTime, 0.02 + Math.random() * 0.03, 900 + Math.random() * 3200, 0.14, 2); }, 70);
  return () => { clearInterval(pops); try { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, 0.08); src.stop(a.currentTime + 0.4); } catch { /* already over */ } };
}
/** A struck note: a few decaying partials, so it rings like metal or glass instead of beeping. */
function strike(at: number, freq: number, len: number, vol: number, parts = [1, 2.76, 5.4]) {
  const a = ac!; parts.forEach((m, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = freq * m; const v = vol / (1 + i * 1.8), l = len / (1 + i * 0.9); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + l); o.connect(g).connect(a.destination); o.start(at); o.stop(at + l + 0.02); });
}
export function clink() { const a = ready(); if (a) { strike(a.currentTime, 1150 + Math.random() * 160, 0.16, 0.035); puff(a.currentTime, 0.05, 900, 0.1); } }
export function chime() { const a = ready(); if (a) [523, 659, 784, 1046].forEach((f, i) => strike(a.currentTime + i * 0.085, f, 1.3, 0.045, [1, 2, 3.01])); }
export function bell() { const a = ready(); if (a) strike(a.currentTime, 196, 3.2, 0.11, [1, 2.01, 2.4, 3.9, 5.2]); }
export function flip() { const a = ready(); if (a) { puff(a.currentTime, 0.2, 1500, 0.1, 0.6); puff(a.currentTime + 0.13, 0.07, 500, 0.12, 0.8); } }
export function whoosh() { const a = ready(); if (a) { puff(a.currentTime, 0.32, 420, 0.22, 0.6); puff(a.currentTime + 0.06, 0.2, 1100, 0.05, 0.7); } }
export function knock() { const a = ready(); if (a) [0, 0.19, 0.38].forEach((d, i) => { puff(a.currentTime + d, 0.09, 210, 0.5 - i * 0.06, 2.2); puff(a.currentTime + d, 0.03, 950, 0.12, 1); }); }
export function creak() { const a = ready(); if (a) for (let i = 0; i < 9; i++) puff(a.currentTime + i * 0.055 + Math.random() * 0.02, 0.05, 330 + i * 38, 0.09, 9); }
