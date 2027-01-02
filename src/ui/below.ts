// The Deep Stacks: a landing under the library. The next floor's door is in the middle, what's behind you on the left, and the stairs on down to the right.
import { floorAt, type Floor } from '../content/floors';
import { belowOpen, floorGoal, floorNow, nextFloor } from '../core/below';
import { written } from '../core/engine';
import type { GameState } from '../core/types';
import { cover } from './art';
import { dusk } from './light';
import { esc } from './morph';
import { L, P, R, many, rug, shadow, svgBoard } from './placeart';
import { type Place, bar, plate, thing } from './placekit';
import { once, seed } from './townart';
import type { View } from './views';

// ---------- what's painted on the doors ----------
const MARK: Record<string, string> = {
  dark: 'M20 24h8v16h-8ZM24 9c1 4 4 5 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8ZM8 8l32 32', hush: 'M24 6v14M21 20h6v14a3 3 0 0 1-6 0ZM12 24c2-5 7-8 12-8s10 3 12 8M14 30c4 9 16 9 20 0',
  steep: 'M6 40h9v-8h9v-8h9v-8h9M14 20a4 4 0 1 0 .1 0M8 13v2M13 10v2M19 11v2', alone: 'M10 32h28M15 32V16q9-5 18 0v16M15 27h18', dear: 'M24 7a17 17 0 1 0 .1 0M29 17q-5-4-9 0t4 7 5 7-10 1M24 12v24',
  shelf: 'M8 34h22M8 38h22M30 31v10M12 34V18h5v16M17 34V21h5v13M36 30l6 10M42 30l-6 10', damp: 'M24 6c8 11 12 16 12 23a12 12 0 0 1-24 0c0-7 4-12 12-23ZM18 30a6 6 0 0 0 6 6', empty: 'M16 8v32M16 26h16v14M16 12h14v14M32 26V12',
  early: 'M12 34c4-3 3-17 12-17s8 14 12 17ZM24 17v-5M21 38a3 3 0 0 0 6 0M8 14l4 4M40 14l-4 4', long: 'M6 8l14 12v8L6 40M42 8 28 20v8l14 12M20 20h8v8h-8Z', few: 'M12 18h20v12a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8ZM32 21h4a4 4 0 0 1 0 9h-4M18 13v-5M25 13v-5',
  top: 'M14 8h20M24 8v9M16 17h16v8H16ZM16 25v15M32 25v15M10 40h6M32 40h6',
};
const HUE: Record<string, string> = { dark: '#4a4e8a', hush: '#5f6f86', steep: '#4f7f62', alone: '#8a6a3a', dear: '#a8702a', shelf: '#8a4a3a', damp: '#2f7a86', empty: '#6a5a8a', early: '#a84e2e', long: '#3f6a9a', few: '#7a7236', top: '#8a4a72' };
const mark = (id: string, x: number, y: number, k: number, c = '#ffe3a6') => `<path d="${MARK[id]}" transform="translate(${x - 24 * k} ${y - 24 * k}) scale(${k})" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A door in an arch, 300 by 420. Ajar, there's light behind it. */
export function door(f: Floor, ajar = false): string {
  return once(`door${f.n}${ajar}`, () => {
    const c = HUE[f.rules[0].id], dark = `color-mix(in srgb, ${c} 62%, #140c1c)`, lit = `color-mix(in srgb, ${c} 72%, #ffe3b4)`, two = f.rules.length > 1;
    return `<svg viewBox="0 0 300 420" aria-hidden="true">${P('M6 420V150Q6 6 150 6T294 150V420Z', '#8b93ad')}${many(13, i => { const a = Math.PI * (i / 12), x = 150 - Math.cos(a) * 131, y = 150 - Math.sin(a) * 131; return L(`M${x - Math.cos(a) * 13} ${y - Math.sin(a) * 13}L${x + Math.cos(a) * 13} ${y + Math.sin(a) * 13}`, '#5a6180', 3); })}${many(5, i => L(`M6 ${196 + i * 50}h26M268 ${196 + i * 50}h26`, '#5a6180', 3))}
      ${P('M34 420V152Q34 34 150 34T266 152V420Z', ajar ? '#ffdf9a' : '#120a18')}${ajar ? P('M34 420V152Q34 34 150 34V420Z', '#fff3cf') : ''}
      <g ${ajar ? 'transform="translate(100 0) scale(.62 1)"' : ''}>${P('M42 420V154Q42 44 150 44T258 154V420Z', dark)}${P('M50 412V156Q50 53 150 53T250 156V412Z', c)}${[84, 117, 150, 183, 216].map(x => L(`M${x} ${x === 150 ? 54 : x === 117 || x === 183 ? 60 : 78}V412`, dark, 3)).join('')}${L('M56 158Q58 62 146 58', lit, 4, 'opacity=".7"')}
      ${[218, 350].map(y => R(46, y, 120, 14, '#2e2a3c', 3) + R(46, y, 120, 4, '#6a6688', 2) + many(4, i => `<circle cx="${62 + i * 28}" cy="${y + 7}" r="3.500" fill="#a8a4c8"/>`)).join('')}
      <circle cx="150" cy="148" r="${two ? 62 : 54}" fill="#1d1226" opacity=".72"/><circle cx="150" cy="148" r="${two ? 62 : 54}" fill="none" stroke="#e0a548" stroke-width="4"/>${two ? mark(f.rules[0].id, 124, 148, 1) + mark(f.rules[1].id, 177, 148, 1) : mark(f.rules[0].id, 150, 148, 1.7)}
      <circle cx="228" cy="292" r="11" fill="#e0a548"/><circle cx="225" cy="289" r="4" fill="#fff0c0"/></g>${f.loose ? `${L('M30 250Q150 300 270 246M30 330Q150 290 270 334', '#1a1426', 11)}${L('M30 250Q150 300 270 246M30 330Q150 290 270 334', '#b8b2cc', 6, 'stroke-dasharray="12 6"')}` : ''}</svg>`;
  });
}
const plaque = (n: number) => { const f = floorAt(n); return `<svg viewBox="0 0 60 80" aria-hidden="true">${P('M4 80V30Q4 3 30 3T56 30V80Z', '#8b93ad')}${P('M10 80V31Q10 9 30 9T50 31V80Z', HUE[f.rules[0].id])}${mark(f.rules[0].id, 30, 40, 0.68)}<circle cx="44" cy="58" r="3" fill="#ffcf7a"/></svg>`; };

// ---------- the landing ----------
const landing = () => once('place below', () => {
  const r = seed('landing stones'), Y = 580;
  return svgBoard(`<defs><radialGradient id="blpool"><stop stop-color="#05060f" stop-opacity=".7"/><stop offset="1" stop-color="#05060f" stop-opacity="0"/></radialGradient></defs>${R(-700, -500, 2840, 1100, '#4a5678')}
  ${many(31 * 23, i => { const a = i % 31, b = Math.floor(i / 31); return R(-700 + a * 94 + (b & 1) * 47, -490 + b * 47, 89, 42, ['#52608a', '#596792', '#4b5880', '#606e9a'][Math.floor(r() * 4)], 6); })}
  ${[130, 486, 954, 1310].map(x => `${R(x - 27, -500, 54, Y + 500, '#6a759c')}${R(x - 27, -500, 14, Y + 500, '#8792b8')}${R(x - 38, Y - 32, 76, 34, '#7b86ac', 4)}${R(x - 38, 62, 76, 20, '#7b86ac', 4)}`).join('')}
  ${P('M-700 62H2140V34H-700Z', '#7b86ac')}${P('M-700 40H2140V34H-700Z', '#a0aacb')}
  ${[[308, 300], [1132, 300]].map(([x]) => P(`M${x - 132} ${Y}V220Q${x - 132} 96 ${x} 96T${x + 132} 220V${Y}Z`, '#8792b8') + P(`M${x - 116} ${Y}V222Q${x - 116} 112 ${x} 112T${x + 116} 222V${Y}Z`, x > 700 ? '#10101f' : '#343d60')).join('')}
  ${many(9, i => { const k = 1 - i * 0.085, y = Y - i * 27, w = 116 * k; return P(`M${1132 - w} ${y}H${1132 + w}V${y - 16 * k}H${1132 - w}Z`, `color-mix(in srgb, #7f8ab0 ${92 - i * 11}%, #10101f)`) + R(1132 - w, y - 16 * k, w * 2, 4, `color-mix(in srgb, #b4bedc ${92 - i * 11}%, #10101f)`); })}
  ${R(196, 236, 224, 10, '#94603a', 2)}${[336, 440, 544].map(y => R(196, y, 224, 11, '#94603a', 2) + R(196, y, 224, 4, '#dca060', 2)).join('')}
  ${R(-700, Y, 2840, 900, '#3b4566')}${many(26 * 7, i => { const a = i % 26, b = Math.floor(i / 26), y = Y + 5 + b * 30 + b * b * 5; return P(`M${720 + (a - 13) * (112 + b * 16)} ${y}h${106 + b * 16}l${(a - 13) * 3} ${26 + b * 9}h${-(106 + b * 16)}Z`, ['#465277', '#4c5880', '#414c70'][(a * 7 + b * 5) % 3]); })}${R(-700, Y - 3, 2840, 7, '#8792b8')}
  ${rug(720, 652, 330, 46, '#6b2c44', '#e0a548')}${shadow('bl', 720, 622, 200, 20)}
  ${[[570, 250], [870, 250]].map(([x, y]) => `${L(`M${x} ${y + 62}v-24`, '#2a2034', 8)}${P(`M${x - 17} ${y + 40}h34l-5-46h-24Z`, '#3a2c44')}${P(`M${x - 12} ${y + 35}h24l-4-37h-16Z`, '#ffcf7a')}${P(`M${x} ${y + 31}c-8-7-2-13 0-22 6 8 8 15 0 22Z`, '#fff6df')}${P(`M${x - 15} ${y - 6}h30l-15-15Z`, '#3a2c44')}`).join('')}
  ${dusk('bll', '#5d6694', [{ x: 720, y: 370, r: 520, c: '#ffeccb' }, { x: 308, y: 370, r: 360, c: '#ffe3b4', a: 0.9 }, { x: 1132, y: 330, r: 330, c: '#d8e0ff', a: 0.75 }, { x: 720, y: 690, r: 760, c: '#ffeccb', a: 0.75 }], [{ x: 570, y: 262, r: 170, c: '#ffb64a', a: 0.35 }, { x: 870, y: 262, r: 170, c: '#ffb64a', a: 0.35 }])}`);
});

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const nextBig = (s: GameState) => floorAt(Math.ceil((s.below.done + 1) / 5) * 5);
function things(s: GameState, v: View): string {
  const b = s.below, f = nextFloor(s), on = b.on === 1, goal = floorGoal(s), big = nextBig(s), out: string[] = [];
  out.push(`<div class="roomsign" data-k="title"><h2>The Deep Stacks</h2><p>${on ? `This library’s on floor ${f.n}.` : b.next ? `You’re going down to floor ${f.n}.` : b.done ? `${b.done} ${b.done === 1 ? 'floor' : 'floors'} cleared, for good.` : 'Nobody built these. They go down a long way.'}</p></div>`);
  const back = Array.from({ length: Math.min(9, b.done) }, (_, i) => b.done - Math.min(9, b.done) + 1 + i);
  out.push(thing(v, 'behind', 308, 570, 224, 334, `<span class="plaques">${back.map(n => `<i data-k="${n}">${plaque(n)}</i>`).join('')}</span>`, plate('Behind you', b.done ? 'yours for good' : 'nothing yet', b.done ? String(b.done) : ''), `Floors behind you: ${b.done}`));
  out.push(thing(v, 'floor', 720, 622, 290, 406, door(f, on), plate(`Floor ${f.n}: ${esc(f.title)}`, on ? `${Math.min(goal, written(s))} of ${goal} books` : `${goal} books`) + (on ? `<span class="inch">${bar(written(s) / goal)}</span>` : ''), `Floor ${f.n}: ${esc(f.title)}`, !on && !b.next, 'floordoor'));
  out.push(thing(v, 'ahead', 1132, 590, 190, 250, big.loose ? cover(big.loose, 1, 'hex') : '', plate(`Floor ${big.n}`, big.n === f.n ? 'it’s behind this door' : 'something’s loose down there'), `Further down, to floor ${big.n}`, false, 'loosebook'));
  return out.join('');
}

// ---------- the panels ----------
const rulesOf = (f: Floor) => f.rules.map(r => `<li><svg viewBox="0 0 48 48" aria-hidden="true">${mark(r.id, 24, 24, 1)}</svg><span>${r.rule}</span></li>`).join('');
export function floorCard(s: GameState): string {
  const b = s.below, f = nextFloor(s), on = b.on === 1, goal = floorGoal(s), free = s.phase === 'shelving', n = written(s);
  const act = on ? `<p class="sub">Whoever’s at the Fire desk won’t burn this library until the floor’s cleared, or you come back up. If you burn it, you’ll start the floor again.</p><div class="acts"><button class="link" data-act="comeup">Come back up</button></div>`
    : b.next ? `<p><b>${free ? 'You’re going down.' : 'You’ll go down after the next fire.'}</b> ${free ? 'Arrange your shelf and your pets for it, then begin.' : ''}</p><div class="acts"><button class="link" data-act="godown">Stay up here instead</button>${free ? `<button class="big" data-act="begin">Begin on floor ${f.n}</button>` : ''}</div>`
    : `<button class="big" data-act="godown">${free ? 'Write the next library down here' : 'Go down after the next fire'}</button>`;
  return `<section class="floorcard" data-k="f${f.n}"><div class="doorway">${door(f, on)}</div><h3>Floor ${f.n}: ${esc(f.title)}</h3><p class="sub"><i>${f.say}</i></p><ul class="strange">${rulesOf(f)}</ul>
    <p><b>Finish ${goal} books in one library</b> to clear it. Everything starts from an empty desk.</p>${on ? `${bar(n / goal)}<p class="sub">${Math.min(goal, n)} of ${goal} books.</p>` : b.best ? `<p class="sub">The nearest you’ve come is ${b.best}.</p>` : ''}
    <p class="prize">${f.gift.text}</p>${act}<p class="sub">You keep the ash from any library you write down here. For each day a floor’s left, it asks for a little less.</p></section>`;
}
function behind(s: GameState): string {
  const n = s.below.done; if (!n) return '<section><h3>Behind you</h3><p>Every floor you clear leaves you something for good. Trains, and everything else, leave it alone.</p></section>';
  const tally = new Map<string, number>(); for (let i = 1; i <= n; i++) { const t = floorAt(i).gift.text; tally.set(t, (tally.get(t) ?? 0) + 1); }
  return `<section><h3>${n} ${n === 1 ? 'floor' : 'floors'} behind you</h3><ul class="gives">${[...tally].map(([t, k]) => `<li>${t}${k > 1 ? ` <b>${k} times over.</b>` : ''}</li>`).join('')}</ul><h3>Where you’ve been</h3><ul class="floors">${Array.from({ length: Math.min(n, 30) }, (_, i) => { const f = floorAt(n - i); return `<li data-k="${f.n}"><b>${f.n}</b><span>${esc(f.title)}<small>${f.rules.map(r => r.rule).join(' ')}</small></span></li>`; }).join('')}</ul></section>`;
}
function ahead(s: GameState): string {
  const from = s.below.done + 1, big = nextBig(s);
  return `<section><h3>Further down</h3><p>Every fifth floor has a cursed book on it that got off its chain, and something better than usual behind it.</p><ul class="floors">${Array.from({ length: big.n - from + 1 + 5 }, (_, i) => floorAt(from + i)).map(f => `<li data-k="${f.n}" class="${f.loose ? 'loosed' : ''}"><b>${f.n}</b><span>${f.n <= big.n && (f.n === from || f.loose) ? esc(f.title) : 'You can’t see that far'}<small>${cap(f.gift.text)}</small></span></li>`).join('')}</ul></section>`;
}
export const below: Place = { art: landing, things, x: key => (key === 'ahead' ? 1132 : 0), panel: (s, _, key) => (!belowOpen(s) ? null : key === 'floor' ? ['slim', floorCard(s)] : key === 'behind' ? ['slim', behind(s)] : key === 'ahead' ? ['slim', ahead(s)] : null) };
/** One page, on anything smaller. */
export const belowTab = (s: GameState) => `<div class="gardenroom belowroom">${floorCard(s)}${ahead(s)}${behind(s)}</div>`;
/** What the desk shows while a library's on a floor. */
export function floorChip(s: GameState): string[] {
  const f = floorNow(s); return f ? [`<button data-k="floor" class="chip act hot" data-act="go:below:floor">Floor ${f.n}: ${Math.min(floorGoal(s), written(s))} of ${floorGoal(s)} books</button>`] : [];
}
export const floorMark = (n: number) => plaque(n);
