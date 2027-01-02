// On a computer, a third column beside the desk: what's going on in the other rooms, without leaving.
import { PLANT, wrapRate } from '../content/garden';
import { GENRES } from '../content/genres';
import { PET } from '../content/pets';
import { canPour, coldEgg, gardenOpen, inkMatches, needOf, pickable, plotCount, pourSize } from '../core/garden';
import { fmtTime } from '../core/num';
import { TOP, levelPart, petLevel, petsOpen, stageOf, eggNeed, nest, seats } from '../core/pets';
import type { GameState } from '../core/types';
import { bottle, gardenDefs, plantArt } from './gardenart';
import { inkName } from './garden';
import { xpLine } from './pets';
import { esc } from './morph';
import { egg, pet } from './petart';

const bar = (p: number) => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;
function gardenCard(s: GameState): string {
  if (!gardenOpen(s)) return '';
  const g = s.garden, n = plotCount(s), ready = pickable(s).length;
  const beds = Array.from({ length: n }, (_, i) => { const p = g.plots[i], k = p && PLANT[p.id], done = p && k ? Math.min(1, p.grown / needOf(s, p)) : 0;
    return `<button data-k="${i}" class="mini ${p?.ready ? 'ready' : ''}" data-act="tobed:${i}" title="${k ? `${esc(k.title)}, ${p!.ready ? 'grown' : `${fmtTime(Math.ceil(needOf(s, p!) - p!.grown))} to go`}` : 'An empty bed'}">${k ? plantArt(p!.id, p!.ready ? 1 : Math.floor(done * 24) / 25) : '<span>+</span>'}${k && !p!.ready ? bar(done) : ''}</button>`; }).join('');
  const inks = GENRES.filter(x => (g.ink[x.id] ?? 0) >= 1).map(x => `<button data-k="${x.id}" class="vial ${inkMatches(s, x.id) ? 'fits' : ''} ${g.left > 0 && g.on === x.id ? 'on' : ''}" data-act="pour:${x.id}" ${canPour(s, x.id) ? '' : 'aria-disabled="true"'} title="Pour ${pourSize(s, x.id)} of ${Math.floor(g.ink[x.id])} drops of ${inkName(x.id).toLowerCase()}">${bottle(x.hue, Math.min(1, 0.12 + g.ink[x.id] / 60))}<small>${Math.floor(g.ink[x.id])}</small></button>`).join('');
  return `<section data-k="garden" class="peek"><header><button data-act="go:garden">Garden</button><small>${ready ? `${ready} grown` : g.plots.some(Boolean) ? 'Growing' : 'Nothing planted'}</small></header><div class="minis">${beds}</div>${inks ? `<div class="vials">${inks}</div>` : ''}</section>`;
}
function petCard(s: GameState): string {
  if (!petsOpen(s)) return '';
  const on = seats(s), here = on.length, l = nest(s);
  if (!here && !l.length) return '';
  const best = coldEgg(s) && gardenOpen(s) ? pickable(s).sort((a, b) => wrapRate(s.garden.plots[b]!.id) * PLANT[s.garden.plots[b]!.id].minutes - wrapRate(s.garden.plots[a]!.id) * PLANT[s.garden.plots[a]!.id].minutes)[0] : undefined;
  return `<section data-k="pets" class="peek"><header><button data-act="go:pets">Pets</button></header>${on.map(id => `<button class="sitter" data-k="pet-${id}" data-act="go:pets">${pet(id, stageOf(s, id))}<span><b>${esc(PET[id].title)}</b><small class="lvx">Level ${petLevel(s, id)}${petLevel(s, id) < TOP ? `<em>${xpLine(s, id)}</em>` : ''}</small>${petLevel(s, id) < TOP ? bar(levelPart(s, id)) : ''}</span></button>`).join('')}
  ${l.map(e => `<div class="sitter" data-k="egg-${e.id}">${egg(e.id)}<span><b>A warm egg</b><small>${fmtTime(Math.max(1, eggNeed(s, e) - e.warm))} to go${e.wrap ? `, ${wrapRate(e.wrap.id)}× as fast` : ''}</small>${bar(e.warm / eggNeed(s, e))}</span></div>`).join('')}${best !== undefined ? `<button class="chip act" data-k="tuck" data-act="tuck:${best}">Tuck ${esc(PLANT[s.garden.plots[best]!.id].title.toLowerCase())} round ${l.length > 1 ? 'an egg' : 'it'}</button>` : ''}</section>`;
}
/** Opens beside the desk when you reach for the plant on the sill, or a pet. */
export function sidePanel(s: GameState, which: string): string {
  const card = which === 'garden' ? gardenCard(s) : petCard(s); if (!card) return '';
  return `${gardenDefs}<div class="drawer" data-k="${which}">${card}<div class="acts"><button class="link" data-act="peek:${which}">Close</button><button class="big" data-act="go:${which}">${which === 'garden' ? 'Go to the garden' : 'Go to the pets'}</button></div></div>`;
}
