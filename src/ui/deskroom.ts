// What's in the room right now: who's working, what's burning, what's out of the window, and what you've earned.
import { ENDING } from '../content/endings';
import { PLANT } from '../content/garden';
import { place } from '../core/rail';
import { gardenOpen, needOf, pickable, plotCount } from '../core/garden';
import { managersOpen, met } from '../core/managers';
import { staffed } from '../core/people';
import { canLend, isTitle, readerFor } from '../core/readers';
import { canBurn, shelved } from '../core/shelves';
import { HELPERS } from '../core/state';
import { HELPER_IDS, type GameState, type HelperId, type Stage } from '../core/types';
import { CLOTH } from './art';
import { CASE, KEPT, SHELF, TABLE, callerArt, clutter, dustSheet, emptyChair, flame, quillAt, walls, windowFrame, worker, type Furniture } from './deskart';
import { gardenDefs, plantArt } from './gardenart';
import { FACE } from './managers';
import { flameLine, perch } from './pets';
import { skyline } from './railart';
import { rooftops, sky, weather, weatherFor } from './townart';

// ---------- what you've earned ----------
/** The room fills up as you play, and nothing in this list ever goes away again. */
export function furniture(s: GameState): Furniture {
  const R = s.stats.reveal, n = s.shelves.burns, again = s.characters.forgets > 0 || s.wing.unwrites > 0 || s.author.ended;
  const ids = Object.keys(s.shelves.owned).filter(id => ENDING[id]);
  return { kept: ids.slice(0, KEPT.length).map((id, i) => CLOTH_LIT[(id.length * 3 + i * 5) % 8]), cabinet: !!R.shelves, lamps: n >= 2 || again, rug: R.genres || again ? '#8f3440' : '', clock: s.characters.forgets > 0 || again, cards: s.rail.trips, chain: s.wing.unwrites > 0 || Object.keys(s.wing.beaten).length > 0, gold: s.author.ended };
}
const CLOTH_LIT = CLOTH.map(c => `#${[1, 3, 5].map(i => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * 1.35 + 14)).toString(16).padStart(2, '0')).join('')}`);
export const wallsNow = (s: GameState) => walls(furniture(s));

// ---------- out of the window ----------
export function paneNow(s: GameState): string {
  const w = weatherFor(shelved(s)), p = place(s).id, far = p === 'street' ? rooftops(false) : skyline(p, false), near = p === 'street' ? rooftops(true) : skyline(p, true);
  return `<div class="pane ${w}" data-k="${w}${p}"><div class="psky">${sky(w)}</div><div class="proofs far">${far}</div><div class="proofs near">${near}</div><div class="fall">${weather(w)}</div></div>${windowFrame()}`;
}

// ---------- the people ----------
/** A crowd stands for everybody: one more face at each of these. The exact number's on the button. */
const CROWD = [3, 5, 8, 14, 24, 40];
export const crowd = (n: number) => CROWD.filter(x => n >= x).length;
const boss = (s: GameState, id: HelperId) => s.phase === 'writing' && met(s, id);
/** The end of the table is kept for whoever's in charge, so the candle stands a little further in. */
export const headed = (s: GameState, id: HelperId) => !!s.stats.reveal[id] && (met(s, id) || managersOpen(s));
export function crewNow(s: GameState): string {
  return HELPER_IDS.map((id, t) => {
    const n = s.phase === 'writing' ? s.desk.helpers[id] : 0, chief = boss(s, id), W = TABLE.w - (headed(s, id) ? 62 : 0), back = crowd(n), out: string[] = [];
    const fig = (k: string, cls: string, x: number, art: string, d: number, style = '') => out.push(`<span data-k="${k}" class="fig ${cls}" style="left:${x.toFixed(0)}px;--d:${d.toFixed(2)}s;${style}">${art}</span>`);
    if (headed(s, id) && !chief) fig('chair', 'chair', TABLE.w - 66, emptyChair(), 0);
    if (id === 'quill') {
      for (let i = 0; i < back; i++) fig(`b${i}`, 'q far', 8 + (i * (W - 50)) / 5.6, quillAt(i + 2), -i * 0.37, `bottom:${34 + ((i * 17) % 22)}px;`);
      if (n) out.push(`<span data-k="c" class="clutter">${clutter(id)}</span>`);
      const f = Math.min(5, n); for (let i = 0; i < f; i++) fig(`f${i}`, 'q', 2 + i * ((W - 62) / 4), quillAt(i), -i * 0.29);
    } else {
      const k = HELPERS[id].stage === 'words' ? 'typesetter' : HELPERS[id].stage === 'pages' ? 'scribe' : 'binder';
      for (let i = 0; i < back; i++) fig(`b${i}`, 'far', 2 + ((W - 84) * ((i * 5) % 6)) / 5, worker(k, i + 2, false), -i * 0.61, `bottom:${20 + ((i * 7) % 11)}px;`);
      if (chief) fig('chief', 'chief', TABLE.w - 104, `<svg viewBox="-4 -14 108 114" aria-hidden="true">${FACE[id]}</svg>`, -0.8);
      if (n) out.push(`<span data-k="c" class="clutter ${n > 1 ? 'mid' : ''}">${clutter(id)}</span>`);
      for (let i = 0; i < Math.min(2, n); i++) fig(`f${i}`, 'near', (n > 1 ? [-4, W - 142] : [10])[i], worker(k, i, true), -i * 0.83);
    }
    if (id === 'quill' && chief) fig('chief', 'chief', TABLE.w - 104, `<svg viewBox="-4 -14 108 114" aria-hidden="true">${FACE[id]}</svg>`, -0.8);
    return `<div class="crew" data-k="${id}" style="left:${TABLE.x[t]}px"><div class="seats">${out.join('')}</div><span class="dust ${s.stats.reveal[id] ? 'off' : ''}">${dustSheet()}</span></div>`;
  }).join('');
}
/** Where the candle on a table stands, on the 1440 by 900 board. */
export function candleSpot(s: GameState, st: Stage | null): { x: number; y: number } | null {
  if (!st) return null; const i = HELPER_IDS.findIndex(id => HELPERS[id].stage === st); return { x: TABLE.x[i] + TABLE.w - (headed(s, HELPER_IDS[i]) ? 86 : 34), y: 366 };
}

// ---------- the fireplace, and the door ----------
/** It's as big as what it would give you, and it takes the colour your flame has. */
export function firesNow(s: GameState): string {
  const f = flameLine(s), ash = s.desk.ash.toNumber(), size = s.phase !== 'writing' ? 0.42 : !s.stats.reveal.burn ? 0.5 : Math.min(1.25, 0.6 + 0.09 * Math.log10(1 + Math.min(1e300, ash)) + (canBurn(s) ? 0.12 : 0));
  return `<div class="flames ${canBurn(s) ? 'ready' : ''}" style="--size:${(Math.round(size * 20) / 20).toFixed(2)};--turn:${f?.turn ?? 0}deg">${[[-30, 2.2], [31, 2], [0, 3]].map(([x, k], i) => `<span style="--x:${x}px;--k:${k};--d:${-i * 0.31}s">${flame(i)}</span>`).join('')}</div>`;
}
export function callerNow(s: GameState): string {
  const v = s.readers.visit; if (!v) return '';
  const r = readerFor(v.want, v.who); return callerArt(r, !isTitle(v.want) && !canLend(s));
}
/** Smoke on the walls, for a while after a fire. */
export const soot = (s: GameState) => (s.phase === 'shelving' ? 0.85 : !s.shelves.burns && !s.characters.forgets ? 0 : (staffed(s, 'fire') && staffed(s, 'shelves') && !s.characters.fireHold ? 0.3 : 0.85) * Math.max(0, Math.round((1 - s.desk.clock / 480) * 20) / 20)); // when somebody burns it over and over, they sweep up too

// ---------- books on the shelf, and who's sitting about ----------
export function shelfNow(s: GameState, dye: (i: number) => string): string {
  const n = s.desk.books, cap = SHELF.length, show = Math.min(n, cap);
  const books = n ? `<div class="spines" aria-label="${n} ${n === 1 ? 'book' : 'books'} in this library">${Array.from({ length: show }, (_, i) => { const b = SHELF[i], no = i === show - 1 ? n - 1 : i; return `<i data-k="${no}" class="v${b.kind}" style="--n:${i % 26};left:${b.x - CASE.x}px;top:${b.y - CASE.y}px;width:${b.w}px;height:${b.h}px;background:${dye(no)}"></i>`; }).join('')}</div>` : '';
  return books + perch(s, 'peek:pets', true);
}

// ---------- things you can reach for ----------
export function spotsNow(s: GameState): string {
  const R = s.stats.reveal, out: string[] = []; if (!R.quill) return '';
  if (R.town) out.push('<button data-k="window" class="spot window" data-act="go:town" aria-label="Look outside"></button>');
  if (R.shelves) out.push('<button data-k="cabinet" class="spot cabinet" data-act="go:shelves" aria-label="Your saved stories"></button>');
  if (gardenOpen(s)) {
    const g = s.garden, ripe = pickable(s), beds = g.plots.slice(0, plotCount(s)), i = ripe[0] ?? beds.findIndex(Boolean), p = beds[i], k = p && PLANT[p.id];
    out.push(`${gardenDefs}<button data-k="pot" class="spot pot ${ripe.length ? 'ripe' : ''}" data-act="peek:garden" aria-label="The garden${ripe.length ? `: ${ripe.length} grown` : ''}">${k ? plantArt(p!.id, p!.ready ? 1 : Math.floor(Math.min(1, p!.grown / needOf(s, p!)) * 24) / 25) : ''}<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M4 8l5 21h30l5-21Z" fill="#b5603a"/><path d="M4 8l5 21h9L13 8Z" fill="#d98a5c"/><rect x="1" y="2" width="46" height="8" rx="2" fill="#c8704a"/></svg></button>`);
  }
  return out.join('');
}
