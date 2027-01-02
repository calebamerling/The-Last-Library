import { N, isNum } from './num';
import { newGame, SAVE_VERSION } from './state';
import { fitSlots } from './shelves';
import { pagesBefore } from './charred';
import { gardenBefore } from './garden';
import { readBefore } from './genres';
import { xpFor } from './pets';
import type { GameState, PetMet } from './types';

// Big numbers are stored as "#1.5e30" so they survive JSON at any size.
function pack(v: unknown): unknown {
  if (isNum(v)) return '#' + v.toString();
  if (Array.isArray(v)) return v.map(pack);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, pack(x)]));
  return v;
}
/** Lay saved data over a fresh game: fills anything missing, keeps anything unknown, drops wrong types. */
function merge(base: unknown, saved: unknown): unknown {
  if (isNum(base)) {
    const n = typeof saved === 'string' && saved[0] === '#' ? N(saved.slice(1)) : typeof saved === 'number' ? N(saved) : base;
    return Number.isFinite(n.mantissa) && Number.isFinite(n.exponent) && n.gte(0) ? n : base;
  }
  if (base === undefined) {
    if (typeof saved === 'string' && saved[0] === '#') return N(saved.slice(1));
    if (Array.isArray(saved)) return saved.map(x => merge(undefined, x));
    if (saved && typeof saved === 'object') return merge({}, saved);
    return saved;
  }
  if (base === null) return saved === undefined ? null : merge(undefined, saved);
  if (Array.isArray(base)) return Array.isArray(saved) ? saved.map(x => merge(undefined, x)) : base;
  if (typeof base === 'object') {
    const out: Record<string, unknown> = { ...(base as object) };
    if (saved && typeof saved === 'object' && !Array.isArray(saved))
      for (const [k, v] of Object.entries(saved)) if (k !== '__proto__') out[k] = merge((base as Record<string, unknown>)[k], v);
    return out;
  }
  if (typeof base === 'number') return typeof saved === 'number' && Number.isFinite(saved) ? saved : base;
  return typeof saved === typeof base ? saved : base;
}

type Raw = Record<string, unknown>;
/** One step per format change: UPGRADES[n] turns version n into n + 1. */
export const UPGRADES: Record<number, (raw: Raw) => Raw> = {
  // Version 0 never shipped; it keeps this path tested from the first release.
  0: raw => ({ ...raw, version: 1, shelves: { ...(raw.shelves as Raw), slots: (raw.shelves as Raw)?.slots ?? [null] } }),
};
/** Creatures raised before there were levels start at the one that matches their size and rarity. */
function grownBefore(m: PetMet & { age?: number; deeds?: number }) {
  if (!isFinite(m.xp)) {
    const h = (m.age ?? 0) / 3600, d = m.deeds ?? 0, [c, from, to] = d >= 30 ? [3, 30, 31] : d >= 12 ? [2, 12, 30] : d >= 4 ? [1, 4, 12] : [0, 0, 4];
    const age = h < 6 ? 1 + 1.5 * h : Math.min(20, 10 + (h - 6) / 2.4);
    m.xp = xpFor(c || age >= 20 ? 20 + 10 * Math.min(3, c + Math.min(0.99, (d - from) / (to - from))) : age) + 1e-6;
  }
  delete m.age; delete m.deeds;
}
export class SaveError extends Error {}
export function serialize(s: GameState): string { return JSON.stringify(pack(s)); }
export function deserialize(text: string): GameState {
  let raw: Raw;
  try { raw = JSON.parse(text); } catch { throw new SaveError('This save is damaged and can’t be read.'); }
  if (!raw || typeof raw !== 'object' || typeof raw.version !== 'number' || !raw.desk || !raw.shelves) throw new SaveError('This isn’t a save from The Last Library.');
  if (raw.version > SAVE_VERSION) throw new SaveError('This save comes from a newer version of the game. Refresh the page and try again.');
  while ((raw.version as number) < SAVE_VERSION) {
    const up = UPGRADES[raw.version as number];
    if (!up) throw new SaveError('This save is from a version that can’t be upgraded.');
    raw = up(raw);
  }
  const s = merge(newGame(), raw) as GameState;
  const shared = (raw.pets as { wrap?: { id: string; left: number } } | undefined)?.wrap, lone = s.pets.eggs.find(e => e.id !== 'phoenix'); // from when there was room for one egg
  if (shared && lone) lone.wrap = shared; delete (s.pets as { wrap?: unknown }).wrap;
  for (const m of Object.values(s.pets.met)) grownBefore(m);
  if ((raw.garden as Raw | undefined)?.plots) gardenBefore(s);
  if (!raw.genres) readBefore(s);
  if (raw.charred && !(raw.charred as Raw).done) pagesBefore(s);
  delete (s.charred as { title?: unknown }).title;
  if (s.phase === 'shelving') fitSlots(s); // a place bought mid-library still waits for the fire
  return s;
}

const MARK = 'LASTLIBRARY1';
function crc(t: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
}
export function exportCode(s: GameState): string {
  const bytes = new TextEncoder().encode(serialize(s));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const body = btoa(bin);
  return `${MARK}.${body}.${crc(body)}`;
}
export function importCode(code: string): GameState {
  const [mark, body, sum] = code.replace(/\s+/g, '').split('.');
  if (mark !== MARK || !body) throw new SaveError('This doesn’t look like a save code.');
  if (crc(body) !== sum) throw new SaveError('Part of this code is missing. Copy the whole thing and try again.');
  return deserialize(new TextDecoder().decode(Uint8Array.from(atob(body), c => c.charCodeAt(0))));
}

// ---------- storage ----------
export interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
const BACKUPS = 3, BACKUP_EVERY = 10 * 60 * 1000;
export class SaveFile {
  constructor(private store: Store, private key = 'last-library') {}
  private get(k: string) { try { return this.store.getItem(`${this.key}:${k}`); } catch { return null; } }
  private set(k: string, v: string) { this.store.setItem(`${this.key}:${k}`, v); }
  /** Returns false when the browser refuses to store it. */
  write(s: GameState, now: number): boolean {
    s.stats.lastSeen = now;
    try {
      this.set('main', serialize(s));
      if (now - Number(this.get('backupAt') ?? 0) >= BACKUP_EVERY) this.backup(now);
      return true;
    } catch { return false; }
  }
  backup(now: number) {
    const main = this.get('main');
    if (!main) return;
    for (let i = BACKUPS - 1; i > 0; i--) { const b = this.get(`backup${i}`); if (b) this.set(`backup${i + 1}`, b); }
    this.set('backup1', main); this.set('backupAt', String(now));
  }
  load(): { state: GameState | null; note: string | null } {
    const main = this.get('main');
    if (main) {
      try {
        if (JSON.parse(main).version < SAVE_VERSION) this.set('beforeUpgrade', main);
      } catch { /* handled below */ }
      try { return { state: deserialize(main), note: null }; }
      catch (e) { if (e instanceof SaveError && /newer/.test(e.message)) throw e; try { this.set('damaged', main); } catch { /* full */ } }
    }
    for (let i = 1; i <= BACKUPS; i++) {
      const b = this.get(`backup${i}`);
      if (!b) continue;
      try { return { state: deserialize(b), note: 'Your save was damaged, so the newest good backup was loaded.' }; } catch { /* try the next */ }
    }
    return { state: null, note: main ? 'Your save was damaged and no backup could be read. The damaged copy has been kept.' : null };
  }
  wipe() { for (const k of ['main', 'backup1', 'backup2', 'backup3', 'backupAt', 'beforeUpgrade', 'damaged']) this.store.removeItem(`${this.key}:${k}`); }
}
