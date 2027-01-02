// The other rooms on a computer: one picture you look into, things in it to press, and a panel beside it for whatever you pressed.
import { FUSIONS } from '../content/fusions';
import { PET, PETS } from '../content/pets';
import { fmtTime } from '../core/num';
import { bondOf, calls, canFeed, canSwap, eggNeed, fusingOpen, levelPart, mateOf, onDesk, petEgg, petLevel, petMet, petsMet, places, seats, stageOf, tierOf } from '../core/pets';
import { EMBERS } from '../core/pets';
import { gardenOpen, pickable } from '../core/garden';
import type { GameState } from '../core/types';
import { fused } from './fusionart';
import { esc } from './morph';
import { egg, pet } from './petart';
import { card, eggs, fusedName, fusing, pairCard, sitting, flameLine } from './pets';
import { CANDLE, HOME, NEST_AT, den, flame } from './placeart';
import type { View } from './views';

export interface Place { /** the picture */ art: (s: GameState) => string; /** things standing in it */ things: (s: GameState, v: View) => string; /** what opens beside it: how wide, and what's in it */ panel: (s: GameState, v: View, key: string, id: string) => [width: 'slim' | 'wide', html: string] | null; /** how far across the thing that's open stands, so the picture can move over for the panel */ x?: (key: string, id: string) => number }
export const bar = (p: number) => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;
export const at = (x: number, y: number, w: number) => `left:${Math.round(x - w / 2)}px;top:${Math.round(y)}px;width:${Math.round(w)}px`;
/** A name, a small line under it, and a number. */
export const plate = (name: string, small = '', n = '') => `<span class="plate"><b>${name}</b>${n ? `<i class="n">${n}</i>` : ''}${small ? `<small>${small}</small>` : ''}</span>`;

// ---------- the den ----------
const denThings = (s: GameState, v: View): string => {
  const look = v.look ?? '', out: string[] = [];
  for (const p of PETS) {
    const [x, y] = HOME[p.id], m = petMet(s, p.id), b = bondOf(s, p.id);
    if (b && b[0] !== p.id) { out.push(`<span class="gone" data-k="h-${p.id}" style="${at(x, y + 6, 150)}">${plate(esc(p.title), `with the ${esc(PET[b[0]].title.toLowerCase())}`)}</span>`); continue; }
    const here = seats(s).includes(p.id) || (!!b && seats(s).includes(b[1])), st = m ? stageOf(s, p.id) : 3, c = m || petEgg(s, p.id) ? 0 : calls(s, p.id), size = p.id === 'phoenix' ? 132 : p.id === 'fox' ? 172 : 148;
    const feed = m && canFeed(s, p.id) && !m.taste, name = !m ? (petEgg(s, p.id) ? 'In the egg' : 'Nobody yet') : b ? esc(fusedName(s, p.id)) : esc(p.title);
    out.push(`<button class="beast ${m ? `t${tierOf(s, p.id)}` : 'unknown'} ${here ? 'here' : ''} ${look === `pet:${p.id}` ? 'open' : ''} ${feed ? 'ready' : ''}" data-k="h-${p.id}" data-act="look:pet:${p.id}" style="${at(x, y - size * 0.8, size)};--hue:${p.hue};--d:${-(x % 7) * 0.4}s" aria-label="${name}${m ? `, level ${petLevel(s, p.id)}` : ''}">
      <span class="body">${b ? fused(...b) : pet(p.id, st)}</span>${here ? '<i class="flag">On the desk</i>' : ''}
      ${m ? `<span class="plate"><b>${name}</b><i class="n">${petLevel(s, p.id)}</i>${bar(levelPart(s, p.id))}</span>` : `<span class="plate dim"><b>${name}</b>${c >= 0.25 ? bar(c) : ''}</span>`}</button>`);
  }
  const nest = s.pets.eggs.filter(e => PET[e.id] && e.id !== 'phoenix'), ph = s.pets.eggs.find(e => e.id === 'phoenix');
  nest.slice(0, 3).forEach((e, i) => { const [x, y] = NEST_AT[i], left = eggNeed(s, e) - e.warm; out.push(`<button class="egghome ${look === 'eggs' ? 'open' : ''} ${gardenOpen(s) && pickable(s).length && !e.wrap ? 'ready' : ''}" data-k="e-${e.id}" data-act="look:eggs" style="${at(x, y - 74, 100)}" aria-label="A warm egg"><span class="body">${egg(e.id)}</span>${plate(fmtTime(Math.max(1, left)))}</button>`); });
  if (!nest.length) out.push(`<span class="gone" data-k="noeggs" style="${at(742, 650, 230)}">${plate('An empty nest')}</span>`);
  if (ph) out.push(`<button class="egghome hotegg" data-k="e-phoenix" data-act="look:eggs" style="${at(160, 388, 100)}" aria-label="An egg that’s too hot to touch"><span class="body">${egg('phoenix')}</span>${plate(`${ph.warm} of ${EMBERS} fires`)}</button>`);
  if (!petMet(s, 'phoenix') && !ph || petMet(s, 'phoenix')) out.push(`<span class="denfire" data-k="fire" aria-hidden="true">${[0, 1, 2].map(i => `<i style="--x:${[-42, 42, 0][i]}px;--k:${[1.7, 1.5, 2.2][i]};--d:${-i * 0.3}s">${flame(i)}</i>`).join('')}</span>`);
  out.push(`<span class="candlehere" data-k="candle" style="left:558px;top:542px" aria-hidden="true">${CANDLE}</span>`);
  if (fusingOpen(s)) { const made = s.pets.made.length; out.push(`<button class="sign ${look === 'fuse' ? 'open' : ''}" data-k="fuse" data-act="look:fuse" style="${at(726, 258, 176)}">${plate('Two together', `${made} of ${FUSIONS.length} found`)}</button>`); }
  if (gardenOpen(s)) out.push(`<button class="sign ${pickable(s).length ? 'ready' : ''}" data-k="garden" data-act="go:garden" style="${at(1290, 546, 150)}">${plate('The garden', pickable(s).length ? `${pickable(s).length} grown` : 'out the back')}</button>`);
  const free = places(s) - seats(s).length, f = flameLine(s);
  out.push(`<div class="roomsign" data-k="title"><h2>Ash creatures</h2><p>${petsMet(s).length} of ${PETS.length} met. ${seats(s).length} of ${places(s)} on your desk.${free > 0 && petsMet(s).length > onDesk(s).length && canSwap(s) ? ' <b>There’s a free place.</b>' : ''}</p>${f ? `<p class="flameline" style="--turn:${f.turn}deg"><i></i>${esc(f.short)}</p>` : ''}</div>`);
  return out.join('');
};
const denPanel = (s: GameState, v: View, key: string, id: string): ['slim' | 'wide', string] | null => {
  if (key === 'eggs') return s.pets.eggs.length ? ['slim', `<h3>By the candle</h3>${eggs(s)}`] : null;
  if (key === 'fuse') return ['wide', fusing(s, v)];
  if (key !== 'pet' || !PET[id]) return null;
  const b = bondOf(s, id); return ['slim', `<div class="petcards">${b && mateOf(s, b[0]) ? pairCard(s, v, b as [string, string]) : card(s, v, PET[id])}</div>${petMet(s, id) ? sitting(s) : '<p class="sub">They come out of fires you light yourself. How you played decides who, and now and then it’s only luck. Watch the colour of the flame.</p>'}`];
};

export const PLACE_OF: Record<string, Place> = {
  pets: { art: den, things: denThings, panel: denPanel, x: (k, id) => (k === 'pet' ? HOME[id]?.[0] ?? 0 : k === 'fuse' ? 726 : 742) },
};
export const hasPlace = (tab: string) => tab in PLACE_OF;
/** What's open, if it's still there to be opened. */
export function placeTab(s: GameState, v: View): string {
  const p = PLACE_OF[v.tab], [key = '', ...rest] = (v.look ?? '').split(':'), got = v.look ? p.panel(s, v, key, rest.join(':')) : null, open = got?.[1].trim() ? got : null;
  return `<div class="place p-${v.tab} ${open ? `has-${open[0]}${(p.x?.(key, rest.join(':')) ?? 0) > 880 ? ' aside' : ''}` : ''}" data-k="${v.tab}"><div class="board"><div class="art" data-act="look:">${p.art(s)}</div>${p.things(s, v)}</div></div>${open ? `<aside class="look ${open[0]}" data-k="look-${v.tab}-${key}-${key === 'pet' ? rest.join() : ''}"><button class="shut" data-act="look:" aria-label="Close">×</button>${open[1]}</aside>` : ''}`;
}
