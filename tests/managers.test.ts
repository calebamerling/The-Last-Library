import { expect, it } from 'vitest';
import { MANAGERS, PARTS } from '../src/content/managers';
import { affordable, hire, price } from '../src/core/engine';
import { managerLevel, managerXp, partsOf, practise, staffTick, toggleManager, unread } from '../src/core/managers';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { beginLibrary } from '../src/core/shelves';
import { HELPER_IDS, type GameState, type HelperId } from '../src/core/types';
import { leaners } from '../src/ui/views';
import { PAIRS } from '../src/content/pairs';
import { game, rich } from './helpers';

const quiet = () => {}, tick = (s: GameState, n = 1) => { for (let i = 0; i < n; i++) staffTick(s, 1, hire, affordable, quiet); };
const give = (s: GameState, id: HelperId, level: number) => { const w = { quill: 1, typesetter: 1.2, scribe: 1.6, binder: 2.6 }[id]; s.staff[id] = { hires: MANAGERS.find(m => m.id === id)!.need + managerXp(level) / w + 1e-6, met: true, on: true, wait: 0, read: 0 }; touch(s); };
const open = () => { const s = rich(game()); s.shelves.burns = 2; return s; };
it('four managers, each with a whole story', () => { expect(MANAGERS.map(m => m.id)).toEqual(HELPER_IDS); for (const m of MANAGERS) { expect(m.tale.length).toBe(PARTS.length); for (const [, t] of m.tale) expect(t.length).toBeGreaterThan(150); } });
it('somebody turns up once enough of their kind have been hired, never before the second fire', () => {
  const s = rich(game(), 1e30), got: string[] = []; practise(s, 'quill', 500, quiet); expect(s.staff.quill.met).toBe(false); s.shelves.burns = 2; hire(s, 'quill', 1, e => { if (e.type === 'manager') got.push(e.id); }); expect(got).toEqual(['quill']); expect(managerLevel(s, 'quill')).toBe(1); expect(s.staff.quill.on).toBe(true); expect(unread(s, 'quill')).toBe(true);
});
it('they hire for their own row, only what there’s money for, and stop when told', () => {
  const s = open(); give(s, 'quill', 1); tick(s, 4); expect(s.desk.helpers.quill).toBe(2); expect(s.desk.helpers.typesetter).toBe(0); expect(toggleManager(s, 'quill')).toBe(true); tick(s, 10); expect(s.desk.helpers.quill).toBe(2); expect(toggleManager(s, 'scribe')).toBe(false);
  toggleManager(s, 'quill'); rich(s, 0); tick(s, 10); expect(s.desk.helpers.quill).toBe(2); expect(s.desk.words.gte(0)).toBe(true); s.phase = 'shelving'; rich(s); tick(s, 10); expect(s.desk.helpers.quill).toBe(2);
});
it('levels bring what they promise', () => {
  const s = open(), cost = price(s, 'quill').toNumber(), pace = rulesOf(s).who.quill; give(s, 'quill', 10); expect(managerLevel(s, 'quill')).toBe(10); expect(rulesOf(s).who.quill / pace).toBeCloseTo(1.3); expect(price(s, 'quill').toNumber()).toBe(Math.ceil(cost * 0.9)); tick(s, 4); expect(s.desk.helpers.quill).toBe(4);
  give(s, 'quill', 20); const most = affordable(s, 'quill'); expect(most).toBeGreaterThan(5); tick(s, 1); expect(s.desk.helpers.quill).toBe(4 + most); give(s, 'quill', 40); expect(partsOf(s, 'quill')).toBe(5); s.phase = 'shelving'; const n = s.desk.helpers.quill, hired = s.desk.hired.quill; beginLibrary(s); expect(s.desk.helpers.quill).toBe(n + 10); expect(s.desk.hired.quill).toBe(hired);
});
it('survive saving, and older saves start with nobody', () => { const s = open(); give(s, 'binder', 7); const b = deserialize(serialize(s)); expect(b.staff).toEqual(s.staff); const raw = JSON.parse(serialize(s)); delete raw.staff; expect(deserialize(JSON.stringify(raw)).staff.binder.met).toBe(false); });
it('choosing a story tilts its partner, and never claims one that isn’t there', () => {
  const s = open(); s.stats.reveal.binding = true; const [a, b] = PAIRS[0].of; for (const x of [a, b, 'ordinary_fire', 'miser', 'locked_door']) s.shelves.owned[x] = { edition: 1, at: 0 };
  const l = leaners(s, a); expect(l).toContain(b); expect(l.length).toBe(3); expect(l).not.toContain(a); expect(leaners(s, a)).toEqual(l); delete s.shelves.owned[b]; expect(leaners(s, a).includes(b)).toBe(false); expect(leaners(s, null)).toEqual([]);
});
