import { describe, expect, it } from 'vitest';
import { N } from '../src/core/num';
import { SaveFile, deserialize, exportCode, importCode, serialize, type Store } from '../src/core/save';
import { advance } from '../src/core/engine';
import { game, staff } from './helpers';

const memory = (): Store & { data: Map<string, string> } => { const data = new Map<string, string>(); return { data, getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k) }; };
const sample = () => { const s = game(['miser'], staff); advance(s, 500); s.shelves.totalAsh = N('1.5e900'); return s; };

describe('saves', () => {
  it('round-trips exactly', () => { const s = sample(); expect(serialize(deserialize(serialize(s)))).toBe(serialize(s)); expect(serialize(importCode(exportCode(s)))).toBe(serialize(s)); });
  it('keeps fields and IDs it does not know', () => {
    const raw = JSON.parse(serialize(sample())); raw.shelves.owned.from_the_future = { edition: 2, at: 9 }; raw.characters.someone = { level: 3 }; raw.extra = { n: '#1e99' };
    const back = JSON.parse(serialize(deserialize(JSON.stringify(raw)))); expect(back.shelves.owned.from_the_future.edition).toBe(2); expect(back.characters.someone.level).toBe(3); expect(back.extra.n).toBe('#1e+99');
  });
  it('fills in what is missing and repairs wrong types', () => { const s = deserialize('{"version":1,"desk":{"words":"oops","books":null},"shelves":{}}'); expect(s.desk.words.toNumber()).toBe(0); expect(s.desk.books).toBe(0); expect(s.phase).toBe('writing'); });
  it('upgrades a version 0 sample', () => { const s = deserialize('{"version":0,"desk":{"words":"#12"},"shelves":{"ash":"#7"}}'); expect(s.version).toBe(1); expect(s.shelves.ash.toNumber()).toBe(7); expect(s.shelves.slots).toEqual([null]); });
  it('explains bad codes and changes nothing', () => {
    expect(() => importCode('hello')).toThrow(/save code/); expect(() => importCode(exportCode(sample()).slice(0, -40))).toThrow(/missing/); expect(() => importCode('')).toThrow();
    expect(() => deserialize('{"version":99,"desk":{},"shelves":{}}')).toThrow(/newer/);
  });
  it('accepts a code broken across lines', () => { const c = exportCode(sample()); expect(() => importCode(c.replace(/(.{60})/g, '$1\n') + ' ')).not.toThrow(); });
  it('falls back to a backup when damaged', () => {
    const m = memory(), f = new SaveFile(m, 't'); const s = sample(); f.write(s, 1e9); m.data.set('t:main', '{"version":1,"de'); const r = f.load();
    expect(r.state!.desk.totalWords.eq(s.desk.totalWords)).toBe(true); expect(r.note).toMatch(/backup/); expect(m.data.has('t:damaged')).toBe(true);
  });
  it('keeps test and real saves apart', () => { const m = memory(); new SaveFile(m, 'real').write(sample(), 1); new SaveFile(m, 'test').wipe(); expect(new SaveFile(m, 'real').load().state).not.toBeNull(); });
  it('reports when storage is full', () => { const f = new SaveFile({ getItem: () => null, setItem: () => { throw new Error('full'); }, removeItem: () => {} }); expect(f.write(sample(), 1)).toBe(false); });
});
