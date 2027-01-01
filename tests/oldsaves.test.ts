import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { goAway } from '../src/core/engine';
import { goals, nextUp } from '../src/core/goals';
import { exportCode, importCode } from '../src/core/save';
import { beginLibrary } from '../src/core/shelves';
// Real saves from released versions. Never edit or regenerate these; add a new one with each release.
describe('saves from older versions', () => {
  for (const f of readdirSync('tests/saves')) it(`${f} still opens, plays and keeps its progress`, () => {
    const s = importCode(readFileSync(`tests/saves/${f}`, 'utf8')), owned = JSON.stringify(s.shelves.owned), burns = s.shelves.burns;
    expect(Object.keys(s.shelves.owned).length).toBeGreaterThan(5); expect(burns).toBeGreaterThan(5);
    if (s.phase === 'shelving') beginLibrary(s);
    goAway(s, 8 * 3600); expect(s.shelves.burns).toBeGreaterThanOrEqual(burns); expect(JSON.stringify(s.shelves.owned)).toBe(owned);
    expect(goals(s).every(g => Number.isFinite(g.progress))).toBe(true); expect(nextUp(s).length).toBeGreaterThanOrEqual(3);
    expect(importCode(exportCode(s)).shelves.ash.eq(s.shelves.ash)).toBe(true);
  });
});
