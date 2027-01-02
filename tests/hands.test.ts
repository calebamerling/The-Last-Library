import { describe, expect, it } from 'vitest';
import type { Stage } from '../src/core/types';
import { advance, clerkPresses, press, rates, realRates } from '../src/core/engine';
import { secondsToBook } from '../src/core/goals';
import { inkHands } from '../src/core/pets';
import { touch } from '../src/core/rules';
import { newGame } from '../src/core/state';

const game = (writer: boolean, candle: Stage | null = null) => {
  const s = newGame(); s.desk.helpers.quill = 5; s.desk.candle = candle;
  s.characters.met.pell = { level: 1, scene: 0, work: 0 } as never; if (writer) s.characters.jobs.writing = 'pell';
  s.pets.met.octopus = { xp: 0, taste: '' }; touch(s); return s;
};
describe('somebody at the Writing desk', () => {
  it('shows on the rows what really comes in, wherever the candle is', () => {
    for (const c of [null, 'letters', 'words', 'pages'] as const) {
      const s = game(true, c), q = realRates(s), a = s.desk.letters, w = s.desk.words, p = s.desk.pages; advance(s, 0.5);
      expect(s.desk.letters.minus(a).toNumber() * 2 / q.letters.toNumber()).toBeCloseTo(1, 1);
      expect(s.desk.words.minus(w).toNumber() * 2 / q.words.toNumber()).toBeCloseTo(1, 1);
      expect(s.desk.pages.minus(p).toNumber() * 2 / q.pages.toNumber()).toBeCloseTo(1, 1);
    }
    expect(realRates(game(false)).letters.toNumber()).toBe(rates(game(false)).letters.toNumber());
  });
  it('gets all ten times the press from a candle on Letters', () => {
    const mine = (c: Stage | null) => { const s = game(true, c); return realRates(s).letters.minus(rates(s).letters).toNumber(); };
    expect(mine('letters') / mine(null)).toBeCloseTo(10, 5); expect(secondsToBook(game(true))).toBeLessThan(secondsToBook(game(false)));
  });
  it('feeds the octopus on the desk, press for press', () => {
    const s = game(true); s.pets.out = 'octopus'; const arms = inkHands(s); advance(s, 60); const n = s.desk.fed.octopus!; expect(n).toBeGreaterThanOrEqual(60 * (clerkPresses(s) + arms) - 0.01); expect(n).toBeLessThanOrEqual(60 * (clerkPresses(s) + inkHands(s)) + 0.01); // its own arms get quicker as it learns
    expect(n).toBeGreaterThan(100); expect(s.pets.met.octopus!.xp).toBeGreaterThan(0);
    press(s); expect(s.desk.fed.octopus! - n).toBeCloseTo(1, 6);
    const none = game(false); none.pets.out = 'octopus'; advance(none, 60); expect(none.desk.fed.octopus!).toBeLessThan(n - 400); expect(none.pets.met.octopus!.xp).toBeLessThan(s.pets.met.octopus!.xp);
  });
});
it('the octopus learns from its own writing', () => {
  const s = newGame(); s.phase = 'writing'; s.shelves.burns = 3; s.stats.reveal.pets = true; s.pets.met = { octopus: { xp: 0, taste: '' } }; s.pets.out = 'octopus'; touch(s);
  advance(s, 100); const own = s.desk.fed.octopus ?? 0; expect(own).toBeGreaterThan(150); expect(s.pets.met.octopus.xp).toBeGreaterThan(3); const was = s.desk.fed.octopus!; press(s); expect(s.desk.fed.octopus! - was).toBeCloseTo(1, 5);
});
