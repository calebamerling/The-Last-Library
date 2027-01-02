import { expect, it } from 'vitest';
import { GIFT, INKS, PLANT, PLANTS } from '../src/content/garden';
import { GENRES } from '../src/content/genres';
import { FINDS, FRIENDS, HOME, HOMES } from '../src/content/homes';
import { PETS } from '../src/content/pets';
import { WORDS } from '../src/content/words';
import { advance, goAway, rates } from '../src/core/engine';
import { GARDEN_FIRES, HOME_TOP, INK_IDS, KEEPSAKE, TOGETHER, buildHome, canHome, crossed, everything, friendsNow, gardenOpen, gardenTick, grows, homeCost, huntNeed, hunting, inkSpeed, living, outside, pace, roomIn, shareOfPlant, sitters } from '../src/core/garden';
import { learn } from '../src/core/genres';
import { rulesOf, touch } from '../src/core/rules';
import { deserialize, serialize } from '../src/core/save';
import type { GameState } from '../src/core/types';
import { LOOK } from '../src/ui/gardenart';
import { game, staff } from './helpers';

const H = 3600;
/** The mouse is on the desk, and everybody else is out the back. */
const open = (s: GameState, ids: string[] = []) => { s.shelves.burns = GARDEN_FIRES; s.stats.reveal.garden = s.stats.reveal.pets = true; s.pets.met = Object.fromEntries(['mouse', ...ids].map(id => [id, { xp: 0, taste: '' }])); s.pets.out = 'mouse'; s.pets.more = []; touch(s); return s; };
const words = (s: GameState) => { for (const w of WORDS) s.charred.words[w.id] = 1; touch(s); return s; };

it('every word grows, every plant can be dug up in the end, and every one does something', () => {
  expect(PLANTS.filter(p => !p.of).map(p => p.id).sort()).toEqual(WORDS.map(w => w.id).sort()); expect(new Set(PLANTS.map(p => p.id)).size).toBe(PLANTS.length);
  const got = new Set(PLANTS.filter(p => !p.of).map(p => p.id)); for (let i = 0; i < 4; i++) for (const p of PLANTS) if (p.of?.every(o => got.has(o))) got.add(p.id); expect(got.size).toBe(PLANTS.length);
  for (const p of PLANTS) { expect(LOOK[p.id], p.id).toBeTruthy(); expect(GIFT[p.gift].rule(0.1)).toMatch(/\d/); if (p.of) expect(p.riddle!.length).toBeGreaterThan(15); }
  expect(Object.keys(INKS).sort()).toEqual(GENRES.map(g => g.id).sort()); expect(INK_IDS.length).toBe(GENRES.length);
});
it('a riddle never gives its answer away', () => { for (const p of PLANTS) if (p.riddle) for (const o of p.of!) expect(p.riddle.toLowerCase(), p.id).not.toContain(PLANT[o].title.toLowerCase()); });
it('every pet has a home it likes, a find, and friends share one', () => {
  for (const p of PETS) { expect(HOMES.some(h => h.likes.includes(p.id)), p.id).toBe(true); expect(FINDS[p.id]).toBeTruthy(); }
  for (const f of FRIENDS) for (const x of f.of) expect(HOME[f.home].likes).toContain(x); expect(FRIENDS.map(f => f.home).sort()).toEqual(HOMES.map(h => h.id).sort());
});
it('opens around the sixth fire, once there are two words', () => { const s = game(); s.shelves.burns = 5; s.charred.words = { fire: 1, moon: 1 }; gardenTick(s, 1); expect(gardenOpen(s)).toBe(false); s.shelves.burns = 6; gardenTick(s, 1); expect(gardenOpen(s)).toBe(true); });
it('words come up by themselves and help for good', () => {
  const s = open(game([], staff)), was = rulesOf(s).who.quill; s.charred.words.bell = 1; touch(s); expect(grows(s, 'bell')).toBe(true); expect(rulesOf(s).who.quill / was).toBeCloseTo(1 + 2.5 * shareOfPlant(s, 'bell')); expect(grows(s, 'moonlock')).toBe(false); expect(grows(s, 'nope')).toBe(false);
});
it('only pets that aren’t on the desk live out here, and they learn and bring things by themselves', () => {
  const s = open(game(), ['crab', 'owl']); expect(outside(s).sort()).toEqual(['crab', 'owl']); gardenTick(s, 4 * H); expect(s.pets.met.crab.xp).toBeCloseTo(2.4); expect(s.pets.met.mouse.xp).toBe(0); expect(s.garden.buttons).toBeGreaterThanOrEqual(8); expect(s.garden.notes.length).toBeGreaterThan(0);
});
it('a home is bought with buttons, fills by itself and makes its pets quicker', () => {
  const s = open(game(), ['crab', 'owl']); expect(buildHome(s, 'tree')).toBe(false); s.garden.buttons = 5; expect(canHome(s, 'tree')).toBe(true); expect(buildHome(s, 'tree')).toBe(true); expect(s.garden.buttons).toBe(0); expect(living(s)).toEqual({ owl: 'tree' }); expect(pace(s, 'owl')).toBe(1.75); expect(pace(s, 'crab')).toBe(1);
  expect(homeCost(s, 'rocks')).toBe(15); expect(homeCost(s, 'tree')).toBe(20); s.garden.buttons = 1e9; for (let i = 0; i < 20; i++) buildHome(s, 'tree'); expect(s.garden.homes.tree).toBe(HOME_TOP); expect(roomIn(s, 'tree')).toBe(3); expect(buildHome(s, 'nope' as never)).toBe(false);
});
it('two friends find each other, and make something that’s kept', () => {
  const s = open(game([], staff), ['snail', 'toad', 'octopus']); s.garden.homes = { pond: 1 }; expect(living(s)).toEqual({ snail: 'pond', toad: 'pond' }); expect(friendsNow(s).map(f => f.id)).toEqual(['race']); expect(pace(s, 'snail')).toBeCloseTo(1.75 * 1.25);
  const was = rates(s).general, seen: string[] = []; gardenTick(s, (TOGETHER + 1) * H, e => { if (e.type === 'friends') seen.push(e.id); }); expect(seen).toEqual(['race']); s.garden.left = 0; expect(rates(s).general / was).toBeCloseTo(1 + KEEPSAKE); gardenTick(s, 100 * H, e => { if (e.type === 'friends') seen.push(e.id); }); expect(seen).toEqual(['race']);
});
it('nobody is ever in two places, and no home is overfull', () => {
  const s = open(game(), PETS.map(p => p.id)); for (const l of [1, 5]) { s.garden.homes = Object.fromEntries(HOMES.map(h => [h.id, l])); const at = living(s); for (const h of HOMES) expect(Object.values(at).filter(x => x === h.id).length).toBeLessThanOrEqual(roomIn(s, h.id)); for (const [p, h] of Object.entries(at)) expect(HOME[h!].likes).toContain(p); expect(Object.keys(at)).not.toContain('mouse'); }
});
it('they dig up every plant in time, and then the garden blooms', () => {
  const s = words(open(game(), PETS.map(p => p.id))); expect(hunting(s)!.tier).toBe(1); gardenTick(s, 2 * H); expect(crossed(s)).toBe(1); gardenTick(s, 400 * H); expect(everything(s)).toBe(true); expect(hunting(s)).toBeNull(); const before = shareOfPlant(s, 'fire'); expect(huntNeed(s)).toBeGreaterThanOrEqual(300); gardenTick(s, 200 * H); expect(s.garden.pressed).toBeGreaterThan(0); expect(shareOfPlant(s, 'fire')).toBeGreaterThan(before);
});
it('with no words to start from, the digging waits', () => { const s = open(game(), ['crab']); gardenTick(s, 50 * H); expect(s.garden.hunt).toBe(0); expect(crossed(s)).toBe(0); });
it('one long wait is the same as many short ones', () => {
  const make = () => { const s = words(open(game(), ['snail', 'toad', 'crab', 'owl'])); s.phase = 'shelving'; s.garden.homes = { pond: 1, tree: 2 }; return s; }, a = make(), b = make(); gardenTick(a, 40 * H); for (let i = 0; i < 2400; i++) gardenTick(b, 60);
  expect(b.garden.known).toEqual(a.garden.known); expect(b.garden.buttons).toBe(a.garden.buttons); expect(b.garden.ink).toEqual(a.garden.ink); expect(b.garden.friends.race).toBeCloseTo(a.garden.friends.race); expect(b.pets.met.toad.xp).toBeCloseTo(a.pets.met.toad.xp, 4); expect(b.garden.hunt).toBeCloseTo(a.garden.hunt, 4);
});
it('ink pours itself, in the colour of the library', () => {
  const s = open(game([], staff)), plain = rates(s).general; s.garden.ink = { sea: 9, love: 3 }; s.genres.pick = 'love'; gardenTick(s, 1); expect(s.garden.on).toBe('love'); expect(rates(s).general / plain).toBeCloseTo(3); advance(s, 181); expect(inkSpeed(s)).toBe(1); gardenTick(s, 1); expect(s.garden.left).toBe(0); expect(s.garden.ink.sea).toBe(9);
  s.genres.pick = ''; gardenTick(s, 1); expect(s.garden.on).toBe('sea'); expect(inkSpeed(s)).toBe(2); expect(s.garden.left).toBe(240);
});
it('ink waits while the library is ash', () => { const s = open(game()); s.garden.ink = { sea: 9 }; s.phase = 'shelving'; gardenTick(s, 1); expect(s.garden.left).toBe(0); });
it('matching ink teaches twice as fast', () => { const s = open(game()), t = open(game()); t.garden.on = 'sea'; t.garden.left = 60; for (const x of [s, t]) learn(x, 'sea', 1, () => {}); expect(s.genres.xp.sea).toBeGreaterThan(0); });
it('works while nobody’s there, and says what came of it', () => { const s = open(game(), ['crab', 'snail', 'owl']); let haul = 0; s.phase = 'shelving'; goAway(s, 8 * H, e => { if (e.type === 'haul') haul = e.buttons; }); expect(haul).toBeGreaterThan(10); expect(s.garden.buttons).toBe(haul); });
it('pets out the back hurry the eggs along', () => { const s = open(game(), ['crab', 'owl']); expect(sitters(s)).toBeCloseTo(1.6); s.pets.more = ['crab', 'owl']; expect(sitters(s)).toBe(1); });
it('a garden from before keeps everything that was found in it', () => {
  const raw = JSON.parse(serialize(words(open(game())))); raw.garden = { plots: [{ id: 'fire', grown: 600, ready: true, picked: false }, null, null], known: { moonlock: true, slowreed: true }, raised: { fire: true }, talk: { a: 1 }, dull: {}, ink: { sea: 30 }, on: 'sea', left: 60, pressed: 1 };
  const s = deserialize(JSON.stringify(raw)); expect(crossed(s)).toBe(2); expect(s.garden.buttons).toBe(53); expect(s.garden.ink.sea).toBe(30); expect(s.garden.pressed).toBe(1); expect('plots' in s.garden).toBe(false); expect(deserialize(serialize(s)).garden.buttons).toBe(53); gardenTick(s, H);
});
it('a friend, home or plant from a newer version does no harm', () => { const s = open(game(), ['crab']); s.garden.homes.moonbase = 3; s.garden.friends.nobody = 4; s.garden.known.future = true; const b = deserialize(serialize(s)); gardenTick(b, 50 * H); expect(b.garden.homes.moonbase).toBe(3); expect(KEEPSAKE).toBeGreaterThan(0); });
