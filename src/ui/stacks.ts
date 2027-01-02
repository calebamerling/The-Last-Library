// The Shelves on a computer: one big bookcase in the middle of the wall, and everything else around it.
import { ENDING, ENDINGS } from '../content/endings';
import { STORIES } from '../content/stories';
import { TREE } from '../content/tree';
import { GENRES } from '../content/genres';
import { PAGES } from '../content/pages';
import { PAIRS } from '../content/pairs';
import { fillable, knownWords, openPages, pagesDone } from '../core/charred';
import { genreLevel, genresOpen } from '../core/genres';
import { fmt } from '../core/num';
import { deepCost, deepOpen, forgetReady } from '../core/resets';
import { bindingOpen, canBuy, ownedIds, shelved } from '../core/shelves';
import { specialOf } from '../core/rules';
import type { GameState } from '../core/types';
import { cover } from './art';
import { BRIGHT, CANDLE, L, P, R, flame as FL, hearth, lampArt, many, rug, shadow, shell, svgBoard } from './placeart';
import { dusk } from './light';
import { genreScene } from './genreart';
import { esc } from './morph';
import { type Place, at, plate, thing } from './placekit';
import { once, seed } from './townart';
import { leanLine, leaners, shelfParts, shelfSlots, stars, storyCard, type View } from './views';

// ---------- the picture ----------
const CASE = { x: 392, y: 74, w: 656, h: 466 };
const wall = () => once('place stacks', () => svgBoard(`${shell('st', { top: '#2f5a58', low: '#4b7a6c', motif: '#a8d8b8', panel: '#5b3a2c', panelEdge: '#7a5038', rail: '#b07a48', floor: '#74462f', beam: '#40261f', line: 548 })}
  ${hearth(1122, 236, 240, 566)}
  ${shadow('st', 720, 560, 400, 20)}${R(CASE.x, CASE.y, CASE.w, CASE.h + 14, '#6b3e26', 5)}${R(CASE.x + 16, CASE.y + 16, CASE.w - 32, CASE.h - 16, '#2a1526')}
  ${[166, 332].map(y => R(CASE.x + 8, CASE.y + y, CASE.w - 16, 13, '#8a5630') + R(CASE.x + 8, CASE.y + y, CASE.w - 16, 3.5, '#dca060')).join('')}
  ${R(CASE.x, CASE.y, 16, CASE.h + 14, '#94603a', 3)}${R(CASE.x + CASE.w - 16, CASE.y, 16, CASE.h + 14, '#94603a', 3)}${R(CASE.x - 12, CASE.y + CASE.h, CASE.w + 24, 24, '#94603a', 3)}${R(CASE.x - 12, CASE.y + CASE.h, CASE.w + 24, 4, '#dca060', 2)}
  ${P(`M${CASE.x - 18} ${CASE.y + 10}q${CASE.w / 2 + 18}-44 ${CASE.w + 36} 0v16h${-(CASE.w + 36)}Z`, '#a9693c')}${L(`M${CASE.x - 18} ${CASE.y + 10}q${CASE.w / 2 + 18}-44 ${CASE.w + 36} 0`, '#e5a868', 4)}<circle cx="720" cy="${CASE.y + 2}" r="9" fill="#ffcf7a"/>
  ${rug(720, 676, 610, 74, '#7a3040')}${lampArt(330, 40)}${lampArt(1096, 40)}
  ${dusk('stl', '#737a96', [{ x: 720, y: 290, r: 760, c: '#ffeac4' }, { x: 1240, y: 480, r: 480, c: '#ffce98' }, { x: 200, y: 300, r: 480, c: '#ffe3b4', a: 0.9 }, { x: 640, y: 660, r: 420, c: '#ffe8c0', a: 0.8 }], [{ x: 1242, y: 480, r: 260, c: '#ff6a24', a: 0.28 }])}`));
/** As many spines as you have stories, always in the same places. */
const spinesArt = (n: number) => once(`stack spines ${n}`, () => { const r = seed('the stack spines'); let x = 4; return `<svg viewBox="0 0 612 104" aria-hidden="true">${many(Math.min(n, 44), () => { const w = 15 + Math.floor(r() * 9), h = 62 + Math.floor(r() * 36), c = BRIGHT[Math.floor(r() * 9)], a = x; if (a + w > 606) return ''; x += w + 1.5; return `${R(a, 104 - h, w, h, c, 2)}${R(a, 104 - h, w * 0.3, h, '#fff', 2, 'opacity=".16"')}${R(a + w * 0.78, 104 - h, w * 0.22, h, '#1a0820', 0, 'opacity=".3"')}${L(`M${a + 2} ${104 - h * 0.8}h${w - 4}M${a + 2} ${104 - h * 0.2}h${w - 4}`, '#ffd98a', 1.6, 'opacity=".8"')}`; })}</svg>`; });
const URN = `<svg viewBox="0 0 120 120" aria-hidden="true">${P('M36 24h48l-6 14q28 14 28 42 0 30-26 36H40Q14 110 14 80q0-28 28-42Z', '#8a7690')}${P('M36 24h48l-6 14q28 14 28 42 0 30-26 36H70q20-10 18-38-2-26-24-40Z', '#6a5670')}${R(32, 14, 56, 13, '#a890ac', 5)}${L('M20 72q40 12 80 0', '#ffcf7a', 5)}${P('M52 12q-4-10 6-12 0 6 6 8 6-2 4 4Z', '#cdbfd0')}<path d="M52 92q8 10 18 0M60 86v-8" stroke="#ffcf7a" stroke-width="3" fill="none"/></svg>`;
const BENCH = `<svg viewBox="0 0 420 150" aria-hidden="true">${P('M24 62h16l-6 86H20ZM380 62h16l4 86h-14Z', '#5b3420')}${R(6, 52, 408, 18, '#a9693c', 4)}${R(6, 52, 408, 5, '#e5a868', 2)}${R(30, 70, 360, 22, '#7c4a2c')}
  ${[[62, -7], [150, 4], [236, -3]].map(([x, t]) => `<g transform="rotate(${t} ${x + 36} 30)">${P(`M${x} 6l12-3 9 5 14-5 11 4 13-2 11 5-3 14 5 10-4 11 3 9H${x + 2}l3-12-5-9 4-12Z`, '#f0dcae', 'stroke="#5a2c14" stroke-width="3"')}${L(`M${x + 12} 18h46M${x + 12} 26h30M${x + 48} 26h10M${x + 12} 34h46M${x + 12} 42h22`, '#8a6a44', 2.4)}</g>`).join('')}
  <g transform="translate(338 52) scale(.56)">${CANDLE.replace(/<\/?svg[^>]*>/g, '')}</g></svg>`;
const PILE = `<svg viewBox="0 0 150 130" aria-hidden="true">${[['#854480', '#c0842c'], ['#2f7560', '#a8402e'], ['#3f62a0', '#b9a06a']].map(([a, b], i) => `<g transform="translate(${[10, 18, 6][i]} ${88 - i * 40}) rotate(${[0, -2, 2][i]} 60 20)">${R(0, 18, 122, 19, a, 3)}${R(6, 22, 116, 11, '#f4e2b8')}${R(0, 18, 12, 19, a)}${R(4, 0, 116, 18, b, 3)}${R(10, 4, 110, 10, '#f4e2b8')}${R(4, 0, 12, 18, b)}${P('M56 -2h10v42h-10Z', '#ffcf7a')}</g>`).join('')}</svg>`;
const SUITCASE = `<svg viewBox="0 0 170 120" aria-hidden="true">${L('M62 24V12q0-6 6-6h34q6 0 6 6v12', '#4a2818', 8)}${R(6, 24, 158, 90, '#a8602f', 9)}${R(6, 24, 158, 90, 'none', 9, 'stroke="#6b3418" stroke-width="5"')}${R(34, 24, 13, 90, '#6b3418')}${R(123, 24, 13, 90, '#6b3418')}${R(31, 54, 19, 14, '#ffcf7a', 2)}${R(120, 54, 19, 14, '#ffcf7a', 2)}${P('M62 46h34v22H62Z', '#3f8a8a')}${P('M80 76a13 13 0 1 1 .1 0Z', '#e0b050')}${L('M67 57h24', '#f4e2b8', 3)}</svg>`;
const CORK = `<svg viewBox="0 0 220 150" aria-hidden="true">${R(3, 3, 214, 144, '#b9814e', 5, 'stroke="#6b3e26" stroke-width="9"')}${[[24, 24, -5, '#f4e6c0'], [92, 20, 4, '#e9d2a0'], [150, 30, -3, '#f4e6c0'], [34, 82, 4, '#e9d2a0'], [104, 80, -6, '#f4e6c0']].map(([x, y, t, c]) => `<g transform="rotate(${t} ${Number(x) + 22} ${Number(y) + 20})">${P(`M${x} ${y}h46l-3 8 4 30-9-2-8 5-12-4-9 3-7-5Z`, c as string, 'stroke="#5a2c14" stroke-width="2"')}${L(`M${Number(x) + 8} ${Number(y) + 13}h28M${Number(x) + 8} ${Number(y) + 21}h22`, '#8a6a44', 2.2)}<circle cx="${Number(x) + 23}" cy="${Number(y) + 3}" r="4.500" fill="#c83a32"/></g>`).join('')}</svg>`;
export const MIRROR = `<svg viewBox="0 0 150 240" aria-hidden="true">${P('M20 236l16-34h78l16 34h-16l-8-16H44l-8 16Z', '#6b3e26')}<ellipse cx="75" cy="108" rx="62" ry="98" fill="#94603a" stroke="#dca060" stroke-width="4"/><ellipse cx="75" cy="108" rx="49" ry="84" fill="#1a1024"/><path class="stir" d="M44 150q-6-30 14-44 12-8 6-30 26 14 18 42 14-6 12-20 20 22 8 50-10 20-30 20-22 0-28-18Z" fill="#5a3a78"/><path d="M44 60q10-22 28-28" stroke="#cdb8ec" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/><circle cx="75" cy="8" r="8" fill="#ffcf7a"/></svg>`;

// ---------- what you can press ----------
const spare = (s: GameState) => ownedIds(s).filter(id => ENDING[id] && !shelved(s).includes(id)).length;
function things(s: GameState, v: View): string {
  const sh = s.shelves, free = s.phase === 'shelving', n = sh.slots.length, per = n > 4 ? Math.ceil(n / 2) : n, cell = 612 / Math.max(per, 3), own = ownedIds(s).filter(id => ENDING[id]).length, fits = openPages(s).reduce((k, p) => k + fillable(s, p.key).length, 0), out: string[] = [];
  out.push(`<div class="roomsign" data-k="title"><h2>The Shelves</h2><p>${free ? 'The library is ash. Arrange the shelf, then start again.' : 'These rules hold until you burn this library.'}</p></div>`);
  sh.slots.forEach((x, i) => {
    const row = Math.floor(i / per), inRow = Math.min(per, n - row * per), cx = 720 + (i % per - (inRow - 1) / 2) * cell, sp = x && specialOf(x), names = x ? [x.a, x.b].filter(Boolean) as string[] : [];
    out.push(`<button class="place1 ${x ? '' : 'none'} ${x?.b ? 'bound' : ''} ${sp ? 'special' : ''} ${free && (v.picked || (!x && spare(s))) ? 'ready' : ''} ${v.look === `slot:${i}` ? 'open' : ''}" data-k="s${i}" data-act="${free && v.picked ? `slot:${i}` : x ? `look:slot:${i}` : 'look:shelf'}" style="${at(cx, 94 + row * 166, cell - 8)}"><span class="stand">${x ? names.map(id => cover(id, sh.owned[id]?.edition ?? 1)).join('') : '<i class="gap"></i>'}</span><span class="plate"><b>${x ? esc(sp ? sp.title : names.map(id => ENDING[id]?.title ?? 'A strange book').join(' + ')) : free ? 'Put a story here' : 'Empty'}</b></span></button>`);
  });
  if (n <= 4) out.push(`<span class="idle" data-k="idle" style="${at(720, 262, 600)}">${spinesArt(30)}</span>`);
  out.push(`<button class="kept ${v.look?.startsWith('shelf') ? 'open' : ''}" data-k="kept" data-act="look:shelf" style="${at(720, 430, 612)}" aria-label="Stories you saved"><span class="body">${spinesArt(own)}</span>${plate('Stories you saved', '', `${own} of ${ENDINGS.length}`)}</button>`);
  if (genresOpen(s)) out.push(`<button class="posters ${v.look === 'genres' ? 'open' : ''} ${free && !s.genres.pick ? 'ready' : ''}" data-k="genres" data-act="look:genres" style="${at(200, 168, 320)}"><span class="wall">${GENRES.map(g => `<span class="poster ${[s.genres.pick, s.genres.second].includes(g.id) ? 'on' : ''}" data-k="${g.id}" style="--hue:${g.hue}">${genreScene(g.id)}<em>${genreLevel(s, g.id)}</em></span>`).join('')}</span>${plate(s.genres.pick ? esc([s.genres.pick, s.genres.second].map(x => GENRES.find(g => g.id === x)?.title).filter(Boolean).join(' and ') || 'Every kind') : 'What kind of stories?', free ? 'Choose what the next library writes' : 'What this library writes')}</button>`);
  const buy = TREE.filter(t => canBuy(s, t.id)).length + (deepOpen(s) && sh.ash.gte(deepCost(s)) ? 1 : 0);
  out.push(`<span class="denfire" data-k="fire" style="left:1242px;top:548px" aria-hidden="true">${[0, 1, 2].map(i => `<i style="--x:${[-40, 40, 0][i]}px;--k:${[1.6, 1.5, 2.1][i]};--d:${-i * 0.3}s">${FL(i)}</i>`).join('')}</span>`);
  out.push(thing(v, 'ash', 1242, 236, 130, 128, URN, plate('Ash', buy ? 'Something you can learn' : 'What the fire teaches you', fmt(sh.ash)), 'Ash', buy > 0));
  if (s.story.clues.length) out.push(thing(v, 'scraps', 290, 498, 146, 100, CORK, plate('Scraps', '', String(s.story.clues.length)), 'Scraps that wouldn’t burn'));
  if (knownWords(s).length || pagesDone(s).length) out.push(thing(v, 'pages', 720, 704, 350, 125, BENCH, plate('Burnt pages', fits ? `${fits} ${fits === 1 ? 'word fits' : 'words fit'}` : '', `${pagesDone(s).length} of ${PAGES.length}`), 'Burnt pages', fits > 0));
  const two = PAIRS.filter(p => p.id in sh.pairs).length;
  if (two || deepOpen(s)) out.push(thing(v, 'pairs', 396, 716, 132, 114, PILE, plate('Special pairs', '', `${two} of ${PAIRS.length}`), 'Special pairs'));
  if (s.rail.powers.length) out.push(thing(v, 'train', 1056, 716, 150, 106, SUITCASE, plate('From the train', '', String(s.rail.powers.length)), 'What the train taught you'));
  if (sh.burns >= 2 && !s.author.ended) out.push(thing(v, 'forget', 130, 706, 150, 236, MIRROR, plate(forgetReady(s) ? 'Ready to forget' : 'Something stirring'), 'A dark mirror', forgetReady(s)));
  return out.join('');
}

// ---------- what opens ----------
function shelfPanel(s: GameState, v: View, id: string): string {
  const sh = s.shelves, free = s.phase === 'shelving', own = ownedIds(s).filter(x => ENDING[x]), tilt = free ? leaners(s, v.picked) : [], on = shelved(s), parts = shelfParts(s, v), lost = ENDINGS.filter(e => !sh.owned[e.id] && (s.story.seen[e.id] ?? 0) > 0);
  const chosen = id && sh.owned[id] ? storyCard(s, { ...v, open: id }, id, tilt) : id ? parts.lost.match(new RegExp(`<li data-k="${id}">.*?</li>`, 's'))?.[0] ?? '' : '';
  const book = (x: string, ghost: boolean) => `<button class="pickbook ${x === id ? 'on' : ''} ${on.includes(x) ? 'up' : ''} ${v.picked === x ? 'held' : ''} ${tilt.includes(x) ? 'tilt' : ''}" data-k="${x}" data-act="look:shelf${x === id ? '' : `:${x}`}">${cover(x, ghost ? 1 : sh.owned[x].edition, ghost ? 'ghost' : '')}<b>${esc(ENDING[x].title)}</b>${ghost ? '' : stars(sh.owned[x].edition)}</button>`;
  return `<div class="twocol"><section class="up"><h3 data-tip="shelf">The shelf</h3><p class="sub">${free ? 'Changes stay until the next fire.' : 'These rules hold until you burn this library.'}</p>${bindingOpen(s) && free ? leanLine(s, v.picked, tilt).replace('a story below', 'a story') : ''}<div class="slots">${shelfSlots(s, v).join('').replaceAll('Choose a story below', 'Choose a story')}</div></section>
  <section class="all"><h3>Stories you saved</h3>${chosen ? `<div class="chosen ${sh.owned[id] ? '' : 'lost'}" data-k="chosen-${id}">${chosen}</div>` : `<p class="sub">Press a book to read it${free ? ' and put it on the shelf' : ''}.</p>`}<div class="bookgrid">${own.map(x => book(x, false)).join('')}</div>${lost.length ? `<h4>Without endings</h4><div class="bookgrid">${lost.map(e => book(e.id, true)).join('')}</div>` : ''}</section></div>`;
}
function panel(s: GameState, v: View, key: string, id: string): ['slim' | 'wide', string] | null {
  const p = key === 'shelf' || key === 'slot' ? null : shelfParts(s, v);
  switch (key) {
    case 'slot': { const i = Number(id); return s.shelves.slots[i] ? ['slim', `<section><h3 data-tip="shelf">On the shelf</h3><div class="slots oneslot">${shelfSlots(s, v)[i]}</div></section><button class="chip act" data-act="look:shelf">${s.phase === 'shelving' ? 'Change the shelf' : 'See every story'}</button>`] : null; }
    case 'shelf': return ['wide', shelfPanel(s, v, STORIES[id] ? id : '')];
    case 'genres': return ['wide', p!.genres]; case 'ash': return ['wide', p!.ash + (deepOpen(s) ? p!.later : '')]; case 'pages': return ['wide', p!.pages];
    case 'pairs': return ['wide', p!.pairs]; case 'train': return ['wide', p!.carried]; case 'scraps': return ['slim', p!.scraps]; case 'forget': return ['slim', p!.forget];
  }
  return null;
}
export const stacks: Place = { art: wall, things, panel, x: key => ({ ash: 1242, scraps: 1242, forget: 130 })[key] ?? 720 };
