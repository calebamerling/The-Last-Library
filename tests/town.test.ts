import { describe, expect, it } from 'vitest';
import { ENDINGS } from '../src/content/endings';
import { BUILDING, BUILDINGS, HOUSES, NEIGHBOURS, STORY_GAIN } from '../src/content/town';
import { advance, awayWork, rates } from '../src/core/engine';
import { goals } from '../src/core/goals';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import { newGame } from '../src/core/state';
import { MAX_LEVEL, TOWN, build, buildCost, canBuild, deliver, levelOf, moveBuilding, moods, raise, spirits, storiesAt, townOpen, upCost } from '../src/core/town';

const town = () => { const s = newGame(); s.stats.reveal.town = true; s.town.light = 1e9; return s; };
describe('the town', () => {
  it('opens at the fifth fire, with enough for one building', () => {
    const s = newGame(); s.shelves.burns = 4; advance(s, 1); expect(townOpen(s)).toBe(false);
    const seen: string[] = []; s.shelves.burns = 5; advance(s, 1, e => { if (e.type === 'reveal') seen.push(e.id); });
    expect(seen).toContain('town'); expect(s.town.light).toBe(TOWN.first); advance(s, 1); expect(s.town.light).toBe(TOWN.first); expect(build(s, 'inn', 0)).toBe(true);
  });
  it('earns nothing before it opens, and a book pays its own number after', () => {
    const s = newGame(); deliver(s, 5); expect(s.town.light).toBe(0);
    s.stats.reveal.town = true; s.desk.helpers.quill = 60; s.desk.helpers.typesetter = 30; advance(s, 120);
    expect(s.desk.books).toBeGreaterThan(1); expect(s.town.light).toBe(s.desk.books * (s.desk.books + 1) / 2);
  });
  it('builds each building once, on empty plots, at rising prices', () => {
    const s = town(), a = buildCost(s); expect(build(s, 'mill', 2)).toBe(true); expect(buildCost(s)).toBeGreaterThan(a);
    expect(canBuild(s, 'mill', 3)).toBe(false); expect(canBuild(s, 'inn', 2)).toBe(false); expect(canBuild(s, 'inn', 8)).toBe(false); expect(canBuild(s, 'nowhere', 3)).toBe(false);
    s.town.light = 0; expect(build(s, 'inn', 3)).toBe(false);
  });
  it('levels up to ten and no further', () => {
    const s = town(); build(s, 'mill', 0); for (let i = 0; i < 30; i++) { s.town.light = 1e12; raise(s, 'mill'); } expect(levelOf(s, 'mill')).toBe(MAX_LEVEL);
    s.town.light = upCost(s, 'mill') - 1; expect(raise(s, 'mill')).toBe(false);
  });
  it('every building changes the rules it says it does', () => {
    for (const b of BUILDINGS) { const s = town(), was = JSON.stringify(rulesOf(s)); build(s, b.id, 0); expect(JSON.stringify(rulesOf(s)), b.id).not.toBe(was); expect(b.rule(1)).toMatch(/\d/); }
    const s = town(); s.desk.helpers.scribe = 10; const was = rates(s).pages; build(s, 'mill', 0); expect(rates(s).pages.gt(was)).toBe(true);
  });
  it('neighbours matter to both sides, and buildings only move between fires', () => {
    const s = town(); build(s, 'mill', 0); build(s, 'bindery', 1); build(s, 'inn', 7);
    expect(spirits(s, 'mill')).toBeCloseTo(1.25); expect(spirits(s, 'bindery')).toBeCloseTo(1.25); expect(moveBuilding(s, 7, 1)).toBe(false);
    s.phase = 'shelving'; expect(moveBuilding(s, 3, 1)).toBe(false); expect(moveBuilding(s, 7, 1)).toBe(true); expect(s.town.plots[7]).toBe('bindery'); expect(spirits(s, 'mill')).toBeCloseTo(0.85);
    expect(NEIGHBOURS.every(n => n.of.every(x => BUILDING[x]))).toBe(true);
  });
  it('a story helps only the building it likes, behind its own place on the shelf', () => {
    const s = town(); s.shelves.slots = [null, { a: 'faithful_moth', b: 'dark_chapter' }]; touch(s);
    expect(storiesAt(s, 1)).toEqual(['faithful_moth', 'dark_chapter']); build(s, 'chandler', 1); expect(spirits(s, 'chandler')).toBeCloseTo(1 + 2 * STORY_GAIN);
    s.phase = 'shelving'; moveBuilding(s, 1, 5); expect(moods(s, 'chandler')).toEqual([]);
  });
  it('has a house for every story, and every building has five admirers', () => {
    expect(ENDINGS.map(e => e.id).filter(id => !HOUSES[id])).toEqual([]);
    const early = ENDINGS.filter(e => e.tier !== 4).map(e => HOUSES[e.id]); for (const b of BUILDINGS) expect(early.filter(h => h.likes === b.id).length, b.id).toBe(5);
  });
  it('old saves gain an empty street, and odd data does no harm', () => {
    const raw = JSON.parse(serialize(newGame())); delete raw.town; const s = deserialize(JSON.stringify(raw)); expect(s.town.plots.length).toBe(8);
    s.stats.reveal.town = true; s.town.plots = ['opera_house', 'mill', null]; s.town.levels = { mill: 99 }; touch(s);
    expect(levelOf(s, 'mill')).toBe(MAX_LEVEL); advance(s, 5); goals(s); s.town.light = 1e9; expect(build(s, 'inn', 7)).toBe(true);
    const t = deserialize(serialize(s)); expect(t.town).toEqual(s.town);
  });
  it('keeps lamplight finite over a long time away', () => { const s = town(); s.desk.helpers.quill = 500; awayWork(s, 1e6); expect(Number.isFinite(s.town.light)).toBe(true); });
});
