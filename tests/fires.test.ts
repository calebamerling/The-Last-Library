// Somebody at the Fire desk and somebody at Shelves: fires light when they're told to, and the next library opens by itself.
import { expect, it } from 'vitest';
import { advance, awayWork } from '../src/core/engine';
import { burnsAt, reopen, reopens } from '../src/core/people';
import { burn } from '../src/core/shelves';
import type { GameEvent, GameState } from '../src/core/types';
import { game } from './helpers';

const met = (level = 3, scene = 0) => ({ level, work: 0, scene, tenure: 0 });
function crew(fire = 'ada', big = 200): GameState {
  const s = game([], { quill: big * 100, typesetter: big * 30, scribe: big * 10, binder: big * 5 });
  s.shelves.burns = 20; s.characters.forgets = 1; s.characters.tree = { m2: true, m3: true };
  s.characters.met = { ada: met(), mote: met(), wick: met() } as any; s.characters.jobs = { fire, shelves: 'mote' };
  return s;
}
const firstFire = (s: GameState, within: number) => { for (let t = 0; t < within; t += 0.1) { let lit = false; advance(s, 0.1, (e: GameEvent) => { if (e.type === 'autoburn') lit = true; }); if (lit) return t; } return Infinity; };

it('a library that reaches its number burns then, not two minutes later', () => { const s = crew(); s.characters.fireAt = 5; expect(firstFire(s, 200)).toBeLessThan(6); });
// nobody is hiring here, so the crew shrinks with each fire
it('and goes on burning, over and over', () => { const s = crew(); s.characters.fireAt = 5; const was = s.shelves.burns; advance(s, 60); expect(s.shelves.burns - was).toBeGreaterThanOrEqual(4); expect(s.phase).toBe('writing'); });
it('the desk says when the match will really be lit', () => {
  const s = crew(); s.characters.fireAt = 12; expect(burnsAt(s)).toBe(12);
  const w = crew('wick'); w.characters.fireAt = 12; expect(burnsAt(w)).toBe(10); w.characters.met.wick.scene = 4; expect(burnsAt(w)).toBe(12);
});
it('after a fire you light yourself, Shelves puts the shelf back and opens the next library', () => {
  const s = crew(); s.characters.fireHold = true; advance(s, 20); expect(burn(s, null, () => {}, true)).toBeTruthy(); expect(s.phase).toBe('shelving');
  expect(reopens(s)).toBe(true); expect(reopen(s, () => {})).toBe(true); expect(s.phase).toBe('writing');
  const alone = crew(); alone.characters.jobs = { fire: 'ada' }; advance(alone, 20); burn(alone, null, () => {}, true); expect(reopen(alone, () => {})).toBe(false); expect(alone.phase).toBe('shelving');
});
it('quick fires keep the sums finite over a long time away', () => { const s = crew(); s.characters.fireAt = 1; const was = s.shelves.burns; awayWork(s, 8 * 3600); expect(s.shelves.burns).toBeGreaterThan(was + 500); expect(Number.isFinite(s.stats.totalTime)).toBe(true); expect(s.phase).toBe('writing'); });
