// The platform, the tickets, what you carry from town to town, and the album of places you left.
import { ENDING } from '../content/endings';
import { CAT_MOODS, DUOS, KNACK, PLACES, POST, POWER, RUNAWAYS, placeAt } from '../content/rail';
import { BUILDING, HOUSES } from '../content/town';
import { titleText } from '../content/words';
import { highTide, groundSpeed } from '../core/engine';
import { fmt, fmtTime } from '../core/num';
import { CAT_WARMTH, blankCopy, canHalf, canTempt, catSlot, duo, duos, fireproofBooks, has, helpfulBooks, nextDoorShare, nextDoorWait, phoenixStrength, rises, runawayRoom, seatChoices, seatOpen, seated, smallBooks, RUN_EVERY, type Seat } from '../core/powers';
import { LAMPS, departReady, departSigns, lampsLit, offer, place, placeTitle } from '../core/rail';
import { rulesOf } from '../core/rules';
import type { GameState } from '../core/types';
import { cover } from './art';
import { esc } from './morph';
import { cat, powerArt } from './railart';
import { omen } from './rooms';
import { building, house } from './townart';
import type { View } from './views';

const off = (x: boolean) => (x ? 'aria-disabled="true"' : '');
const low = (title: string) => title.replace('The ', 'the ');
const bar = (p: number) => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;

// ---------- the platform ----------
export function platformPanel(s: GameState): string {
  const ready = departReady(s), lit = lampsLit(s), to = placeAt(s.rail.trips + 1);
  return omen(ready ? 'The night train is in' : 'The platform', ready ? `It’s going to ${low(to.title)}, and there’s a seat with your name on it. The name is spelled right.` : `The first lamp needs the first thing here, and the others any three of the rest. ${lit} of ${LAMPS} are lit.`, departSigns(s),
    ready ? '<button class="big wake" data-act="board">Show me the tickets</button>' : '');
}
export function ticketDialog(s: GameState, pick: string | null): string {
  const to = placeAt(s.rail.trips + 1), three = offer(s);
  return `<h2>To ${low(to.title)}</h2><p>This street stays here, and somebody will look after it. ${s.author.ended ? 'The ash, and what you bought with it, stays too.' : 'The ash, the memories, the whispers and everything you bought with them stay too.'} Your stories, editions, pairs, charred words and people come with you.</p>
  ${three.length ? `<p class="sub">Three tickets. Each one teaches you something for good.</p><div class="tickets">${three.map(id => { const p = POWER[id], with_ = DUOS.filter(d => d.of.includes(p.id) && d.of.some(o => o !== p.id && s.rail.powers.includes(o))); return `<button class="ticket" data-k="${id}" data-act="ticket:${id}" aria-pressed="${pick === id}" style="--hue:${p.hue}"><span class="pic">${powerArt(id)}</span><span class="txt"><b>${esc(p.title)}</b><span>${esc(p.rule)}</span><em>${esc(p.tale)}</em>${with_.map(d => `<small>With ${esc(POWER[d.of.find(o => o !== p.id)!].title)}: ${esc(d.rule)}</small>`).join('')}</span></button>`; }).join('')}</div>` : '<p class="sub">You’ve learned everything the train knows. It still likes the company.</p>'}
  <div class="acts"><button class="link" data-act="cancel">Not yet</button><button class="big" data-act="depart" ${off(!!three.length && !pick)}>Board the train</button></div>`;
}
export function arrival(s: GameState, pick: string | null): string {
  const p = place(s), made = pick ? duos(s).filter(d => (d.of as string[]).includes(pick)) : [];
  return `<h2>${p.title}</h2><p>${esc(p.arrive)}</p><p><b>${esc(p.rule)}</b></p><p class="sub">${esc(p.land)}</p>${pick ? `<div class="learned" style="--hue:${POWER[pick].hue}"><span class="pic">${powerArt(pick)}</span><span><b>${esc(POWER[pick].title)}</b>${esc(POWER[pick].rule)}</span></div>` : ''}${made.map(d => `<p class="extra"><b>${esc(d.title)}.</b> ${esc(d.rule)}</p>`).join('')}`;
}
/** Whose place this is, once you've been anywhere. */
export const placeLine = (s: GameState) => { const p = place(s); return s.rail.trips ? `<div class="whereabouts"><h3>${p.title}</h3><p><b>${esc(p.rule)}</b> ${esc(p.land)}</p></div>` : ''; };

// ---------- the album ----------
export function album(s: GameState): string {
  const l = s.rail.cards;
  if (!l.length) return '';
  return `<section class="album"><h3>Postcards</h3><p class="sub">The places you left, just as they were. Now and then somebody writes.</p><div class="postcards">${l.map((c, i) => ({ c, i })).reverse().map(({ c, i }) => {
    const at = PLACES.find(p => p.id === c.place), all = POST[c.place] ?? [], name = c.title[0] && c.title[1] ? titleText(c.title[0], c.title[1]) : '';
    const row = [...c.plots].reverse().map((id, k) => { const h = c.stories[c.plots.length - 1 - k]; return `<span>${h && ENDING[h] ? `<i class="back">${house(h, 3, false)}</i>` : ''}${id && BUILDING[id] ? `<i>${building(id, c.levels[id] ?? 1, 12)}</i>` : ''}</span>`; }).join('');
    return `<article class="postcard" data-k="pc${i}"><div class="view v-${c.place}">${row}<b>${placeTitle(c.place)}</b></div><div class="wrote">${name ? `<p class="sub">The last library you wrote here was called “${esc(name)}”.</p>` : ''}${all.slice(0, c.post).map(t => `<p>${esc(t)}</p>`).join('') || `<p class="sub">${at ? 'No letters yet. They’re still deciding who should write.' : 'Nobody here can find the address.'}</p>`}</div></article>`;
  }).join('')}</div></section>`;
}

// ---------- what you carry ----------
const SEAT_SAY: Record<Seat, [string, string]> = { phoenix: ['The book you burn', 'Choose the book'], blank: ['The story it’s copying', 'Choose a story to copy'], next0: ['First place next door', 'Lend it a story'], next1: ['Second place next door', 'Lend it a story'] };
function chair(s: GameState, v: View, seat: Seat): string {
  const id = seated(s, seat), open = seatOpen(s, seat), picking = open && v.seating === seat, list = seatChoices(s, seat);
  return `<div class="chair" data-k="${seat}">${id && ENDING[id] ? cover(id, s.shelves.owned[id]?.edition ?? 1, 'mini') : '<span class="nobody"></span>'}<span><small>${SEAT_SAY[seat][0]}</small><b>${id && ENDING[id] ? esc(ENDING[id].title) : 'Nothing yet'}</b></span>${open ? `<button class="chip act" data-act="chair:${seat}" aria-expanded="${picking}">${picking ? 'Never mind' : id ? 'Change it' : SEAT_SAY[seat][1]}</button>` : ''}
  ${picking ? `<div class="lineup">${list.length ? list.map(x => `<button data-k="${x}" data-act="sit:${seat}:${x}" aria-pressed="${x === id}" aria-label="${esc(ENDING[x].title)}">${cover(x, s.shelves.owned[x].edition, 'mini')}<small>${esc(ENDING[x].title)}</small></button>`).join('') : `<p class="sub">${seat === 'blank' ? 'Put some stories on the shelf first. It can only copy those.' : 'Every story you own is already busy.'}</p>`}</div>` : ''}</div>`;
}
function controls(s: GameState, v: View, id: string): string {
  const wait = s.phase === 'shelving' ? '' : '<p class="sub">This can change after the next fire.</p>';
  if (id === 'phoenix') { const k = s.rail.phoenix, n = rises(s, k); return chair(s, v, 'phoenix') + (k ? `<p class="does">Burned ${n} ${n === 1 ? 'time' : 'times'}. Its rule is ×${phoenixStrength(s, k).toFixed(2)}, while it’s on a shelf.</p>` : '') + wait; }
  if (id === 'blank') return chair(s, v, 'blank') + (s.rail.blank && !blankCopy(s) ? '<p class="sub">That story isn’t on the shelf, so there’s nothing to copy.</p>' : '') + wait;
  if (id === 'understudy_library') return `${chair(s, v, 'next0')}${chair(s, v, 'next1')}<p class="does">Every ${nextDoorWait(s) / 60} minutes it sends ${Math.round(nextDoorShare(s) * 100)}% of your best fire since the library last forgot.</p>${wait}`;
  if (id === 'cat') { const i = catSlot(s), x = i >= 0 ? s.shelves.slots[i] : null; return x ? `<p class="does">${esc(catSays(s))} ${esc(ENDING[x.a]?.title ?? 'A book')}${x.b ? ` and ${esc(ENDING[x.b]?.title ?? 'another')} are` : ' is'} ${Math.round((CAT_WARMTH - 1) * 100)}% stronger underneath.</p>` : '<p class="sub">It’s waiting to see what you put on the shelf.</p>'; }
  if (id === 'runaways') return `${s.rail.runaways.length ? `<ul class="cast">${s.rail.runaways.map(r => `<li data-k="${r}">${cover(r, 1, 'mini')}<span><b>${esc(RUNAWAYS[r] ?? 'Somebody')}</b>${KNACK[HOUSES[r]?.likes ?? 'inn'].rule}</span><button class="link" data-act="dismiss:${r}">Say goodbye</button></li>`).join('')}</ul>` : ''}<p class="sub">${s.rail.runaways.length >= runawayRoom(s) ? 'There’s no more room. If you say goodbye to one, somebody else can climb out.' : `Somebody else in ${RUN_EVERY - s.rail.run} ${RUN_EVERY - s.rail.run === 1 ? 'book' : 'books'}.`}</p>`;
  if (id === 'fireproof') return `<p class="does">${fireproofBooks(s)} books will survive the next fire.</p>`;
  if (id === 'self_writing' && s.desk.books) return `<p class="does">Right now everyone’s working ×${helpfulBooks(s).toFixed(2)}, and the small books add ${Math.round(smallBooks(s) * 100)}% ash.</p>`;
  return '';
}
const catSays = (s: GameState) => { const m = CAT_MOODS[s.rail.cat.mood % CAT_MOODS.length]; return `${m.say}. ${m.rule}`; };
export function carried(s: GameState, v: View): string {
  if (!s.rail.powers.length) return '';
  const two = duos(s);
  return `<section class="carried"><h3>What the train taught you</h3><div class="powers">${s.rail.powers.filter(id => POWER[id]).map(id => `<article class="power" data-k="${id}" style="--hue:${POWER[id].hue}"><span class="pic">${powerArt(id)}</span><div><h4>${esc(POWER[id].title)}</h4><p>${esc(POWER[id].rule)}</p>${controls(s, v, id)}</div></article>`).join('')}</div>
  ${two.length ? `<h3>What they do together</h3><ul class="together">${two.map(d => `<li data-k="${d.id}"><b>${esc(d.title)}</b><small>${d.of.map(o => esc(POWER[o].title)).join(' and ')}</small><span>${esc(d.rule)}</span></li>`).join('')}</ul>` : ''}</section>`;
}
/** The cat, wherever it's decided to be. */
export const catNap = (s: GameState, slot: number) => (catSlot(s) === slot || (duo(s, 'loaf') && blankCopy(s) && [s.shelves.slots[slot]?.a, s.shelves.slots[slot]?.b].includes(blankCopy(s)!) && catSlot(s) >= 0) ? `<span class="nap" title="The cat">${cat()}</span>` : '');

// ---------- on the desk ----------
export function deskNews(s: GameState): string[] {
  const d = s.desk, out: string[] = [], p = place(s).id, c = d.clock % 360, by = (x: number) => (rulesOf(s).blind ? '▒▒' : x.toFixed(2));
  if (s.phase !== 'writing') return out;
  if (p === 'harbour') out.push(highTide(d.clock) ? `<span data-k="tide" class="chip tide in">High tide for ${fmtTime(360 - c)}. Everyone’s faster.</span>` : `<span data-k="tide" class="chip tide">The tide’s in again in ${fmtTime(240 - c)}</span>`);
  if (p === 'hill' && d.book.index >= 8) out.push(`<span data-k="view" class="chip">The view: this book’s worth ×${by(1.08 ** Math.min(60, d.book.index - 7))}</span>`);
  if (p === 'woods') out.push(`<span data-k="grown" class="chip">The library’s grown, and everyone’s ×${by(groundSpeed(s))}</span>`);
  if (d.second && has(s, 'two_desks')) out.push(`<span data-k="two" class="chip two">Second desk: ${esc(ENDING[d.second.story]?.title ?? 'a story')}${bar(d.second.done.div(d.second.need).toNumber())}</span>`);
  if (canHalf(s)) out.push('<button data-k="half" class="chip act hot" data-act="half">Burn half the library</button>');
  const i = catSlot(s); if (i >= 0) out.push(canTempt(s) ? `<button data-k="cat" class="chip act catchip" data-act="tempt">${cat()}<span>${esc(catSays(s))}<small>Put a book down somewhere else, casually</small></span></button>` : `<span data-k="nap" class="chip catchip">${cat()}<span>${esc(catSays(s))}</span></span>`);
  if (has(s, 'understudy_library') && s.rail.nextAt && s.shelves.bestBurn.gt(0)) out.push(`<span data-k="next" class="chip">Next door burns in ${fmtTime(Math.max(0, s.rail.nextAt - s.stats.totalTime))}, for ${fmt(s.shelves.bestBurn.times(nextDoorShare(s)).floor())} ash</span>`);
  return out;
}
