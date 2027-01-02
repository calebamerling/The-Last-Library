// The Town screen.
import { BUILDING, BUILDINGS, HOUSES, STORY_LINE } from '../content/town';
import { fmt } from '../core/num';
import { shelved } from '../core/shelves';
import { specialOf } from '../core/rules';
import { MAX_LEVEL, PLOTS, buildCost, canBuild, canRaise, edition, levelOf, moods, spirits, storiesAt, townOpen, unbuilt, upCost } from '../core/town';
import type { GameState } from '../core/types';
import { highTide } from '../core/engine';
import { LAMPS, departReady, lampsLit, place, railOpen } from '../core/rail';
import { cover } from './art';
import { homeArt, platform, skyline, train } from './railart';
import { album, placeLine, platformPanel } from './train';
import { esc } from './morph';
import { WEATHER_SAY, building, house, lamp, libraryArt, rooftops, sky, tierOf, walker, weather, weatherFor } from './townart';
import type { Place } from './placekit';
import type { View } from './views';

const GAP = 168, HOME = 300, STATION = 400;
/** The platform is at the far end, once there is one. */
export const PLATFORM = -1;
const edge = (s: GameState) => 70 + (railOpen(s) ? STATION : 0);
/** On the Hill, the street goes up and over. */
const rise = (plot: number) => Math.round(46 * Math.sin(((plot + 0.5) / PLOTS) * Math.PI));
const no = (x: boolean) => (x ? '' : 'aria-disabled="true"');
const signed = (n: number) => `${n > 0 ? '+' : '−'}${Math.round(Math.abs(n) * 100)}%`;
/** True when the street has folded or unfolded since you last looked. */
export const townNews = (s: GameState) => townOpen(s) && s.town.seen !== edition(s);

/** The street, and what there is to say about it. */
function parts(s: GameState, v: View): { street: string; line: string; width: number } {
  const t = s.town, ash = s.phase === 'shelving', books = s.desk.books, stories = shelved(s), w = weatherFor(stories), sel = v.plot;
  const E = edge(s), WIDTH = E + PLOTS * GAP + HOME, left = (plot: number) => E + (PLOTS - 1 - plot) * GAP, where = place(s).id, tide = where === 'harbour' && !ash && highTide(s.desk.clock), up = (i: number) => (where === 'hill' ? rise(i) : 0);
  let back = '', front = '', lamps = '';
  for (let i = 0; i < PLOTS; i++) {
    const here = storiesAt(s, i), id = t.plots[i], b = id ? BUILDING[id] : null, x = left(i);
    if (here.length) {
      const pair = here.length > 1, sp = s.shelves.slots.some((z, k) => z && k % PLOTS === i && specialOf(z));
      back += `<div class="home ${pair ? 'pair' : ''} ${ash ? 'draft' : ''}" data-k="h${here.join()}" style="left:${x}px;--i:${i};--up:${up(i)}px">${here.slice(0, 2).map(h => house(h, s.shelves.owned[h]?.edition ?? 1, !pair)).join('')}${sp ? '<i class="bulbs"></i>' : ''}</div>`;
    }
    const joy = b ? spirits(s, b.id) : 1, tier = b ? tierOf(levelOf(s, b.id)) : 0;
    front += `<button class="plot ${b ? '' : 'bare'} ${sel === i ? 'sel' : ''} ${ash && sel !== null && t.plots[sel] && sel !== i ? 'target' : ''}" data-k="p${i}${id ?? ''}${tier}" data-act="plot:${i}" style="left:${x}px;--i:${i};--up:${up(i)}px" aria-pressed="${sel === i}" aria-label="${b ? `${b.title}, level ${levelOf(s, b.id)}` : 'An empty plot'}">${b
      ? `<span class="body">${building(b.id, levelOf(s, b.id), ash ? 0 : 1 + books)}</span><span class="tag ${joy > 1.01 ? 'glad' : joy < 0.99 ? 'glum' : ''}"><b>${levelOf(s, b.id)}</b>${esc(b.title.replace('The ', ''))}</span>` : '<span class="stakes"></span>'}</button>`;
    lamps += `<span class="lamp" style="left:${x - 20}px;--up:${up(i)}px">${lamp(!ash && books > i)}</span>`;
  }
  const folk = ash ? 0 : Math.min(4, 1 + Math.floor(books / 4));
  const street = `<div class="street ${w} at-${where}" data-k="street" tabindex="0" aria-label="The street. Scroll left to walk along it."><div class="world" style="width:max(100cqw, ${WIDTH}px)"><div class="sky">${sky(w)}</div><div class="roofs far">${where === 'street' ? rooftops(false) : skyline(where, false)}</div><div class="roofs near">${where === 'street' ? rooftops(true) : skyline(where, true)}</div><div class="road"></div><div class="lot" style="width:${WIDTH}px">${where === 'hill' ? `<svg class="mound" style="left:${E - 60}px;width:${PLOTS * GAP + 120}px" viewBox="0 0 ${PLOTS * GAP + 120} 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50H60${Array.from({ length: 33 }, (_, i) => `L${60 + (i / 32) * PLOTS * GAP} ${(50 - 46 * Math.sin((i / 32) * Math.PI)).toFixed(1)}`).join('')}H${PLOTS * GAP + 120}Z"/></svg>` : ''}${back}${lamps}${front}${railOpen(s) ? `<button class="station ${sel === PLATFORM ? 'sel' : ''}" data-act="platform" aria-pressed="${sel === PLATFORM}" aria-label="The platform, ${lampsLit(s)} of ${LAMPS} lamps lit">${departReady(s) ? `<span class="engine">${train()}<i></i><i></i><i></i></span>` : ''}${platform(lampsLit(s))}<span class="tag">${departReady(s) ? 'The night train' : 'The platform'}</span></button>` : ''}${where === 'harbour' ? `<div class="water ${tide ? 'high' : ''}" style="width:${E + 4 * GAP}px" aria-hidden="true"><i></i><i></i></div>` : ''}<button class="libhouse" data-act="go:desk" aria-label="Go back into the library">${where === 'street' ? libraryArt(ash ? 0 : 2 + books) : homeArt(where, ash ? 0 : 2 + books)}<span class="tag">Go inside</span></button>${Array.from({ length: folk }, (_, i) => `<span class="walker n${i}">${walker(i)}</span>`).join('')}</div><div class="fall" aria-hidden="true">${weather(w)}</div></div></div>`;
  const line = ash ? 'The stories have folded flat. The sketches show where the ones on your shelf will stand when you open the library.' : stories.length ? `${WEATHER_SAY[w]}.` : 'Nobody has come yet. Houses go up behind the street when stories are on your shelf.';
  return { street, line, width: WIDTH };
}
export function townTab(s: GameState, v: View): string {
  const { street, line } = parts(s, v), t = s.town, ash = s.phase === 'shelving', books = s.desk.books, sel = v.plot;
  return `${street}<div class="townhall"><div class="purse"><span><strong>${fmt(Math.floor(t.light))}</strong> lamplight</span><p class="sub">${ash ? 'Buildings can be moved now, until you open the next library.' : `Finishing your next book brings in ${fmt(books + 1)}.`}</p></div><p class="sub say">${line}</p>${sel === null ? placeLine(s) : ''}${sel === PLATFORM && railOpen(s) ? platformPanel(s) : panel(s, v)}</div>${sel === null ? album(s) : ''}`;
}
/** The near side of the road: a low iron railing, with pots of something growing on the posts. */
const RAILING = `<svg class="railing" viewBox="0 -16 1440 146" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 48H1440M0 58H1440M0 112H1440" stroke="#171022" stroke-width="5"/><path d="${Array.from({ length: 73 }, (_, i) => `M${i * 20} 130V38l-4-6 4-10 4 10-4 6`).join('')}" stroke="#171022" stroke-width="4" fill="#171022"/><path d="M0 46H1440" stroke="#8a6a9c" stroke-width="1.5" opacity=".6"/>${Array.from({ length: 7 }, (_, i) => { const x = 30 + i * 230; return `<path d="M${x - 12} 130V40h24v90Z" fill="#221733"/><path d="M${x - 12} 130V40h6v90Z" fill="#4a3862"/><path d="M${x - 20} 20h40l-7 22h-26Z" fill="#7a3f30"/><path d="M${x - 22} 16h44v7h-44Z" fill="#a8583c"/>${Array.from({ length: 9 }, (_, k) => `<ellipse cx="${x - 20 + k * 5}" cy="${12 - ((k * 7) % 13)}" rx="8" ry="5" fill="${k % 2 ? '#3f6a4a' : '#5a8a56'}" transform="rotate(${k * 37} ${x - 20 + k * 5} ${12 - ((k * 7) % 13)})"/>`).join('')}${[0, 1, 2].map(k => `<circle cx="${x - 13 + k * 13}" cy="${2 - ((k * 5 + i) % 7)}" r="4.5" fill="${['#e0654a', '#ffcf7a', '#c9a0e0'][(i + k) % 3]}"/>`).join('')}`; }).join('')}</svg>`;
/** On a computer the street is the whole picture, and the panel opens beside it. */
export const town: Place = {
  art: () => '', things: () => '',
  stage: (s, v) => {
    const { street, line, width } = parts(s, v), t = s.town, ash = s.phase === 'shelving', built = BUILDINGS.filter(b => levelOf(s, b.id)).length, open = v.look ?? '', cards = s.rail.cards.length;
    return `<div class="streetbox" style="--sw:${width}">${street}${RAILING}</div><div class="roomsign" data-k="title"><h2>${esc(place(s).title)}</h2><p><b class="money">${fmt(Math.floor(t.light))}</b> lamplight</p><p>${ash ? 'Buildings can be moved until you open the next library.' : `Finishing your next book brings in ${fmt(s.desk.books + 1)}.`}</p><p><i>${line}</i></p></div>
      <div class="streetsigns" data-k="signs"><button class="chip act ${open === 'ledger' ? 'on' : ''}" data-act="look:ledger">The street so far <b>${built} of ${BUILDINGS.length}</b></button>${cards ? `<button class="chip act ${open === 'album' ? 'on' : ''}" data-act="look:album">Postcards <b>${cards}</b></button>` : ''}</div>`;
  },
  panel: (s, v, key) => key === 'album' ? ['wide', album(s)] : key === 'ledger' ? ['slim', `<section>${panel(s, { ...v, plot: null })}</section>${placeLine(s)}`] : v.plot === null ? null : ['slim', `<section class="plotpanel" data-k="plot${v.plot}">${v.plot === PLATFORM && railOpen(s) ? platformPanel(s) : panel(s, v)}</section>`],
};
function panel(s: GameState, v: View): string {
  const sel = v.plot, ash = s.phase === 'shelving';
  if (sel === null || sel < 0) {
    const built = BUILDINGS.filter(b => levelOf(s, b.id));
    if (!built.length) return '<h3>An empty street</h3><p class="sub">Tap a plot to build on it. Each building makes one part of your library stronger, and what stands beside it matters.</p>';
    return `<h3>The street so far</h3><ul class="ledger">${built.map(b => `<li data-k="${b.id}"><button data-act="plot:${s.town.plots.indexOf(b.id)}"><b>${b.title}</b><span>${b.rule(levelOf(s, b.id) * spirits(s, b.id))}</span></button></li>`).join('')}</ul>${unbuilt(s).length ? `<p class="sub">Tap an empty plot to build something else, for ${fmt(buildCost(s))} lamplight.</p>` : ''}`;
  }
  const id = s.town.plots[sel], b = id ? BUILDING[id] : null, behind = storiesAt(s, sel);
  if (!b) {
    const cost = buildCost(s), rest = unbuilt(s);
    return `<h3>An empty plot</h3>${behind.map(h => `<p class="sub">${esc(HOUSES[h].see)} will help ${BUILDING[HOUSES[h].likes].title.replace('The', 'the')} here.</p>`).join('')}${rest.length ? `<p class="sub">Any of these, for ${fmt(cost)} lamplight.</p><div class="plans">${rest.map(x => `<button class="plan" data-k="${x.id}" data-act="build:${x.id}" ${no(canBuild(s, x.id, sel))}><span class="mini">${building(x.id, 1, 4)}</span><span><b>${x.title}</b><small>${x.boosts}</small></span></button>`).join('')}</div>` : '<p class="sub">Everything’s been built. A bit of space never hurt a street.</p>'}`;
  }
  const lv = levelOf(s, b.id), joy = spirits(s, b.id), cost = upCost(s, b.id), list = moods(s, b.id), says = [b.about, ...b.grown][tierOf(lv) - 1];
  return `<div class="bhead"><h3>${b.title}</h3><span>Level ${lv}${lv >= MAX_LEVEL ? ', finished' : ''}</span></div><p class="sub">${says}</p><p class="does">${b.rule(lv * joy)}</p>${list.length ? `<ul class="moods">${list.map(m => `<li class="${m.gain > 0 ? 'good' : 'bad'}">${m.story ? cover(m.from, 1, 'mini') : ''}<b>${signed(m.gain)}</b><span>${esc(m.say)}${m.story ? `. ${STORY_LINE}` : ''}</span></li>`).join('')}</ul>` : '<p class="sub">Nobody nearby makes any difference to it yet.</p>'}
  <div class="acts">${ash ? '<p class="sub">Tap another plot to move it there.</p>' : ''}${lv < MAX_LEVEL ? `<button class="big" data-act="raise:${b.id}" ${no(canRaise(s, b.id))}>Improve it<small>${fmt(cost)} lamplight</small></button>` : ''}</div>`;
}
