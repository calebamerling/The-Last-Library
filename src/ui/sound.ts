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
