// The Forbidden Wing and the Author's study on a computer.
import { AUTHOR_TREE } from '../content/author';
import { WING_TREE } from '../content/latertrees';
import { CURSE } from '../content/curses';
import { written } from '../core/engine';
import { fmt } from '../core/num';
import { wentDown } from '../core/below';
import { authorCost, canBuyLater, cursesOpen, decreeProblem, decreeTarget, lastReady, lecterns } from '../core/resets';
import type { GameState } from '../core/types';
import { cover } from './art';
import { dusk } from './light';
import { esc } from './morph';
import { CANDLE, L, P, R, bookcase, many, rug, shadow, shell, svgBoard } from './placeart';
import { type Place, at, bar, plate, thing } from './placekit';
import { authorParts, curseCard, curseSay, lastOmen, whisperTree } from './rooms';
import { once, seed } from './townart';
import type { View } from './views';

// ---------- the forbidden wing ----------
const X = [330, 525, 720, 915, 1110], ROW = [334, 628];
const arch = (x: number) => `${P(`M${x - 122} 330V150Q${x - 122} 26 ${x} 26T${x + 122} 150V330Z`, '#2c2544')}${P(`M${x - 104} 330V152Q${x - 104} 44 ${x} 44T${x + 104} 152V330Z`, '#1a1530')}${many(11, i => { const a = Math.PI * (i / 10), cx = x - Math.cos(a) * 113, cy = 150 - Math.sin(a) * 113; return L(`M${cx - Math.cos(a) * 9} ${cy - Math.sin(a) * 9}L${cx + Math.cos(a) * 9} ${cy + Math.sin(a) * 9}`, '#171128', 3); })}`;
const vault = () => once('place crypt', () => { const r = seed('crypt stones'); return svgBoard(`<defs><radialGradient id="crpool"><stop stop-color="#05020a" stop-opacity=".75"/><stop offset="1" stop-color="#05020a" stop-opacity="0"/></radialGradient></defs>${R(-700, -500, 2840, 930, '#4a4068')}
  ${many(30 * 19, i => { const a = i % 30, b = Math.floor(i / 30); return R(-690 + a * 96 + (b & 1) * 48, -490 + b * 48, 90, 42, ['#4f4570', '#564b7a', '#483e66', '#5d5284'][Math.floor(r() * 4)], 6); })}
  ${[-40, 220, 480, 720, 960, 1220, 1480].map(arch).join('')}${R(-700, 318, 2840, 16, '#6d6094')}${R(-700, 330, 2840, 1070, '#3a3152')}
  ${many(10 * 24, i => { const a = i % 24, b = Math.floor(i / 24), y = 336 + b * 30 + b * b * 4; return P(`M${720 + (a - 12) * (110 + b * 14)} ${y}h${104 + b * 14}l${(a - 12) * 3} ${26 + b * 7}h${-(104 + b * 14)}Z`, ['#40375c', '#463c64', '#3c3356'][(a * 7 + b * 3) % 3]); })}
  ${rug(720, 636, 560, 62, '#4a2456', '#a872d8')}
  ${P('M1210 -500H1370L1420 620H1160Z', '#fff2c8', 'opacity=".16"')}${P('M1245 -500H1335L1366 620H1214Z', '#fff2c8', 'opacity=".16"')}
  ${ROW.map(y => X.map(x => shadow('cr', x, y, 84, 13)).join('')).join('')}
  ${[[90, 150], [1390, 190]].map(([x, y]) => `${L(`M${x}-500V${y}`, '#1c1630', 5)}${P(`M${x - 24} ${y}h48l-8 34h-32Z`, '#8a6ab0')}${P(`M${x}${y - 6}c-16-16-4-26 0-44 12 16 18 30 0 44Z`, '#c79bff')}`).join('')}
  ${dusk('crl', '#8478a8', [{ x: 720, y: 400, r: 760, c: '#e6d2ff' }, { x: 1290, y: 420, r: 340, c: '#fff2c8' }, { x: 90, y: 150, r: 300, c: '#d9b4ff' }, { x: 150, y: 620, r: 300, c: '#a8c4ff' }], [{ x: 90, y: 130, r: 200, c: '#a45cff', a: 0.3 }, { x: 1290, y: 430, r: 210, c: '#ffe08a', a: 0.22 }])}`); });
const STAND = `<svg viewBox="0 0 150 190" aria-hidden="true">${P('M44 178h62l10 12H34Z', '#8f84b4')}${P('M62 96h26l6 84H56Z', '#a599c8')}${P('M62 96h10l-4 84H56Z', '#c0b4de')}${P('M20 86h110l-14 18H34Z', '#8f84b4')}${R(16, 78, 118, 11, '#b8acd6', 3)}</svg>`;
const CHAINS = `<svg class="chains" viewBox="0 0 150 120" aria-hidden="true">${[['M8 26Q75 62 142 24', 15], ['M10 82Q75 44 140 84', 15]].map(([d]) => `<path d="${d}" fill="none" stroke="#1a1426" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c9c2dc" stroke-width="6" stroke-dasharray="11 5" stroke-linecap="round"/>`).join('')}${R(60, 42, 30, 25, '#ffcf7a', 4)}<path d="M66 42v-7q0-9 9-9t9 9v7" fill="none" stroke="#c9c2dc" stroke-width="5"/><circle cx="75" cy="54" r="4" fill="#4a2a10"/></svg>`;
const WELL = `<svg viewBox="0 0 190 150" aria-hidden="true">${P('M14 60h162l-12 84H26Z', '#8f84b4')}${many(10, i => R(22 + (i % 5) * 30 + (i > 4 ? 8 : 0), 76 + Math.floor(i / 5) * 32, 26, 26, i % 2 ? '#a599c8' : '#9a8ebe', 4))}<ellipse cx="95" cy="58" rx="86" ry="23" fill="#b8acd6"/><ellipse cx="95" cy="58" rx="70" ry="16" fill="#140c26"/><g class="stir">${L('M70 56q-16-20 2-34t0-26M98 58q16-24-2-40t6-26M122 56q-10-16 4-28', '#c79bff', 5, 'opacity=".8"')}</g></svg>`;
const PAGE = `<svg viewBox="0 0 120 150" aria-hidden="true">${P('M14 8l92-4 4 128-94 8Z', '#fff6df', 'stroke="#c99a3a" stroke-width="3"')}${L('M28 30l62-3M28 44l62-3M29 58l40-2', '#a8895a', 3)}${P('M86 134l24-2-22-18Z', '#d9c08a')}</svg>`;
function wingThings(s: GameState, v: View): string {
  const w = s.wing, free = s.phase === 'shelving', out: string[] = [], list = cursesOpen(s), top = Math.ceil(list.length / 2), room = lecterns(s);
  out.push(`<div class="roomsign" data-k="title"><h2>Forbidden Wing</h2><p>${curseSay(s)}</p></div>`);
  list.forEach((c, i) => {
    const row = i < top ? 0 : 1, n = row ? list.length - top : top, x = 720 + ((row ? i - top : i) - (n - 1) / 2) * 195, on = w.open.includes(c.id), won = w.beaten[c.id];
    out.push(`<button class="lectern ${on ? 'lit' : ''} ${won ? 'won' : ''} ${v.look === `curse:${c.id}` ? 'open' : ''} ${free && !won && !on && w.open.length < room ? 'ready' : ''}" data-k="c-${c.id}" data-act="look:curse:${c.id}" style="${at(x, ROW[row] - 190, 150)}" aria-label="${esc(c.title)}"><span class="body">${STAND}${cover(c.id, 1, 'hex')}${on || won ? '' : CHAINS}</span><span class="plate"><b>${esc(c.title)}</b>${on && !won ? `<small>${Math.min(c.goal, written(s))} of ${c.goal} books</small>${bar(written(s) / c.goal)}` : won ? '<small>Beaten</small>' : on ? '<small>Open</small>' : ''}</span></button>`);
  });
  const hear = WING_TREE.some(t => canBuyLater(s, t.id)), last = !!lastOmen(s);
  out.push(thing(v, 'whispers', 140, 694, 176, 139, WELL, plate('Whispers', hear ? 'Something to listen for' : '', fmt(w.whispers)), 'Whispers', hear));
  if (last) out.push(thing(v, 'last', 1290, 560, 104, 130, `<span class="adrift">${PAGE}</span>`, plate(lastReady(s) ? 'One page left' : 'The last page'), 'The last page', lastReady(s)));
  if (w.unwrites < 2 && !s.author.ended) out.push(`<span class="gone" data-k="back" style="${at(1290, 640, 220)}">${plate('Three more at the back', 'chained until another Unwrite')}</span>`);
  return out.join('');
}
export const wing: Place = { art: vault, things: wingThings, x: key => (key === 'last' ? 1290 : key === 'curse' ? 980 : 0),
  panel: (s, _, key, id) => { if (key === 'curse') { const c = cursesOpen(s).find(x => x.id === id); return c && CURSE[id] ? ['slim', `<section class="curses solo">${curseCard(s, c)}</section><p class="sub">${curseSay(s)}</p>`] : null; } return key === 'whispers' ? ['wide', whisperTree(s)] : key === 'last' ? ['slim', lastOmen(s)] : null; } };

// ---------- the author's study ----------
const study = () => once('place author', () => svgBoard(`${shell('au', { top: '#243a5e', low: '#3d5a80', motif: '#a8c8f0', panel: '#3a2c42', panelEdge: '#574463', rail: '#b87848', floor: '#4f3434', beam: '#241a2c', line: 540 })}
  <clipPath id="aucl"><circle cx="720" cy="230" r="300"/></clipPath><g clip-path="url(#aucl)">${R(400, -100, 640, 660, '#172848')}${many(70, i => `<circle cx="${420 + ((i * 97) % 600)}" cy="${-60 + ((i * 61) % 560)}" r="${1 + (i % 3) * 0.7}" fill="${i % 5 ? '#fff' : '#ffdf9f'}"/>`)}</g><circle cx="720" cy="230" r="300" fill="none" stroke="#94603a" stroke-width="18"/><circle cx="720" cy="230" r="308" fill="none" stroke="#dca060" stroke-width="4"/>
  ${bookcase({ x: 40, y: 150, w: 300, h: 400, rows: 4 }, 0)}${bookcase({ x: 1100, y: 150, w: 300, h: 400, rows: 4 }, 0)}
  ${[40, 1100].map(x => { const r = seed(`author books ${x}`); return many(4, row => { let a = x + 18, out = ''; while (a < x + 274) { const w = 10 + r() * 11, h = 50 + r() * 24, y = 170 + (row + 1) * 93.5 - 9; out += R(a, y - h, w, h, ['#c9a86a', '#7a90b8', '#a8604a', '#5d8a78', '#8a6a9c'][Math.floor(r() * 5)], 2) + L(`M${a + 2} ${y - h * 0.8}h${w - 4}M${a + 2} ${y - h * 0.2}h${w - 4}`, '#ffdf9f', 1.5, 'opacity=".8"'); a += w + 2; } return out; }); }).join('')}
  ${rug(720, 690, 520, 50, '#5a3050')}${shadow('au', 720, 680, 420, 22)}${P('M330 600H1110L1094 690H346Z', '#6b3e26')}${R(300, 578, 840, 24, '#a9693c', 5)}${R(300, 578, 840, 6, '#e5a868', 3)}${P('M400 578q4-34 30-34t30 34Z', '#22304a')}${P('M428 548C440 490 470 452 520 430 516 474 486 520 440 540Z', '#fff6e0')}${L('M426 556Q452 480 518 432', '#b08a5c', 3)}<g transform="translate(1000 578)">${CANDLE.replace(/<\/?svg[^>]*>/g, '')}</g>${[0, 1, 2].map(i => R(880 - i * 4, 568 - i * 10, 78, 10, ['#a8402e', '#3f62a0', '#c0842c'][i], 2)).join('')}
  ${dusk('aul', '#7a80a8', [{ x: 720, y: 330, r: 620, c: '#fff0d0' }, { x: 190, y: 360, r: 340, c: '#ffe3b4', a: 0.8 }, { x: 1250, y: 360, r: 340, c: '#ffe3b4', a: 0.8 }], [{ x: 720, y: 360, r: 340, c: '#ffc864', a: 0.16 }])}`));
const SEAL = `<svg viewBox="0 0 120 120" aria-hidden="true">${P('M44 70l-14 46 18-8 10 12 4-46ZM76 70l14 46-18-8-10 12-4-46Z', '#8a2a24')}${P('M60 6l11 8 13-3 7 12 13 4-1 14 9 11-9 10 1 14-13 4-7 12-13-3-11 8-11-8-13 3-7-12-13-4 1-14-9-10 9-11-1-14 13-4 7-12 13 3Z', '#c83a32')}<circle cx="60" cy="52" r="28" fill="#a82c26"/>${L('M46 62L72 34M72 34q3 8-4 14M50 66q10 2 20-2', '#ffcf7a', 4)}</svg>`;
const DRAWERS = `<svg viewBox="0 0 170 120" aria-hidden="true">${R(4, 8, 162, 108, '#6b3e26', 5)}${R(0, 2, 170, 12, '#b0703f', 4)}${many(8, i => { const x = 13 + (i % 4) * 37, y = 22 + Math.floor(i / 4) * 46; return `${R(x, y, 33, 40, '#8a5230', 3, 'stroke="#b87848" stroke-width="2"')}${R(x + 7, y + 8, 19, 9, '#f4e2b8', 1)}<circle cx="${x + 16}" cy="${y + 29}" r="3.500" fill="#ffcf7a"/>`; })}</svg>`;
function authorThings(s: GameState, v: View): string {
  const a = s.author, free = s.phase === 'shelving', p = authorParts(s), can = AUTHOR_TREE.some(n => !(n.max && (a.tree[n.id] ?? 0) >= n.max) && a.authority.gte(authorCost(s, n.id)));
  return `<div class="roomsign" data-k="title"><h2>The Author</h2><p>${free ? 'Write a decree, and the next library will obey it.' : wentDown(s) ? 'This library went downstairs, so no decree can reach it.' : `${written(s)} of ${decreeTarget(s)} books written.`}</p></div>
  <button class="scroll ${v.look === 'clauses' ? 'open' : ''}" data-k="decree" data-act="look:clauses" style="${at(720, 150, 560)}" aria-label="The decree">${p.decree}</button>
  ${thing(v, 'clauses', 190, 690, 164, 116, DRAWERS, plate(free ? 'Write the next decree' : 'Words you know', free && decreeProblem(s, a.decree) ? 'It can’t stand yet' : ''), 'Clauses', free)}${thing(v, 'authority', 1250, 690, 116, 116, SEAL, plate('Authority', can ? 'Something to claim' : '', fmt(a.authority)), 'Authority', can)}`;
}
export const author: Place = { art: study, things: authorThings, x: () => 0, panel: (s, _, key) => { const p = authorParts(s); return key === 'clauses' ? ['wide', p.decree + p.clauses] : key === 'authority' ? ['wide', p.authority] : null; } };
