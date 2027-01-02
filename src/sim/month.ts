import { goAway, openEndings } from '../core/engine';
import { forgetReady, forgetSigns, lastSigns, unwriteSigns } from '../core/resets';
import { newGame } from '../core/state';
import type { GameState } from '../core/types';
import { Bot, type Skill } from './bot';

export type Player = 'casual' | 'active';
// Hours of the day each visit starts, and how long it lasts.
export const SCHEDULE: Record<Player, { at: number[]; minutes: number }> = {
  casual: { at: [8, 12.5, 18, 22], minutes: 6 },
  active: { at: [8, 13, 18, 21.5], minutes: 30 },
};
export interface Entry { day: number; play: number; what: string; big: boolean }
export interface Report { entries: Entry[]; firstBurn: number | null; forgetDay: number | null; gaps: { from: number; length: number; day: number }[]; emptyDays: number[]; state: GameState; snaps: Record<string, GameState> }

export function simulate(player: Player, skill: Skill, days: number, seed = 7, snap?: (s: GameState) => GameState): Report {
  const s = newGame(), bot = new Bot(s, skill, seed), entries: Entry[] = [], snaps: Record<string, GameState> = {};
  const { at, minutes } = SCHEDULE[player];
  let clock = 0, now = 0, forgetDay: number | null = null;
  bot.log = (what, big = false) => entries.push({ day: now / 24, play: s.stats.playTime / 60, what, big });
  const t0 = Date.now(), limit = Number(globalThis.process?.env.LIMIT ?? 600) * 1000;
  for (let day = 0; day < days; day++) for (const h of at) {
    if (Date.now() - t0 > limit) { days = day; break; }
    if (globalThis.process?.env.TIMES && h === at[0]) console.log(`day ${day} at ${Date.now() - t0}ms, clock ${s.desk.clock.toFixed(0)} books ${s.desk.books} burns ${s.shelves.burns}`);
    const t = day * 24 + h;
    now = t;
    if (clock) goAway(s, (t - clock) * 3600, bot.emit);
    if (snap && h === at[0]) snaps[`day${day + 1}`] = snap(s);
    bot.visit(minutes * 60);
    clock = t + minutes / 60;
    if (forgetDay === null && forgetReady(s)) forgetDay = t / 24;
  }
  const marks = entries.map(e => e.play), gaps: Report['gaps'] = [];
  for (let i = 1; i < marks.length; i++) if (marks[i] - marks[i - 1] > 10) gaps.push({ from: marks[i - 1], length: marks[i] - marks[i - 1], day: entries[i].day });
  const fresh = (e: Entry) => /^(manager|crossed|pressed|genre|together|hatch|petclimb|grown|DEPART|town|title|runaway|ending|pair|clue|node|first|scene|curse|set|FORGET|UNWRITE|LAST|BURN.*ed)/.test(e.what);
  const emptyDays = Array.from({ length: days }, (_, d) => d + 1).filter(d => !entries.some(e => fresh(e) && Math.floor(e.day) + 1 === d));
  const fb = entries.find(e => e.what.startsWith('BURN'));
  return { entries, firstBurn: fb ? fb.play : null, forgetDay, gaps, emptyDays, state: s, snaps };
}
export function summary(r: Report): string {
  const s = r.state, c = (re: RegExp) => r.entries.filter(e => re.test(e.what)).length;
  const when = (re: RegExp) => r.entries.filter(e => re.test(e.what)).map(e => e.day.toFixed(1)).join(' ') || '-';
  return `FORGET ${when(/^FORGET/)} | UNWRITE ${when(/^UNWRITE/)} | LAST ${when(/^LAST/)} | scenes ${c(/^scene/)} curses ${c(/^curse/)} sets ${c(/^set /)} clues ${s.story.clues.length} decrees ${c(/^decree/)}\n    first burn ${r.firstBurn?.toFixed(1)}m | forget day ${r.forgetDay?.toFixed(1) ?? '-'} | burns ${s.shelves.burns} | endings ${Object.keys(s.shelves.owned).length} | pairs ${Object.keys(s.shelves.pairs).length} | nodes ${c(/^node/)} | ash ${s.shelves.totalAsh} | dead stretches ${r.gaps.length} | empty days ${r.emptyDays.join(',') || 'none'}\n    unwrite ${unwriteSigns(s).map(g => `${Math.floor(g.have)}/${g.need}`).join('  ')} | last ${lastSigns(s).map(g => `${Math.floor(g.have)}/${g.need}`).join('  ')} | levels ${Object.values(s.characters.met).map(m => `${m.level}.${m.scene}`).join(' ')} | want ${openEndings(s).filter(e => !s.shelves.owned[e.id]).map(e => e.id).join(' ')}\n    signs: ${forgetSigns(s).map(g => `${Math.floor(g.have)}/${g.need}`).join('  ')}`;
}
