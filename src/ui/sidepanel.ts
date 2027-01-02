// On a computer, a third column beside the desk: what's going on in the other rooms, without leaving.
import { wrapRate } from '../content/garden';
import { PET } from '../content/pets';
import { fmtTime } from '../core/num';
import { TOP, levelPart, petLevel, petsOpen, stageOf, eggNeed, nest, seats } from '../core/pets';
import type { GameState } from '../core/types';
import { xpLine } from './pets';
import { esc } from './morph';
import { egg, pet } from './petart';

const bar = (p: number) => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;
function petCard(s: GameState): string {
  if (!petsOpen(s)) return '';
  const on = seats(s), here = on.length, l = nest(s);
  if (!here && !l.length) return '';
  return `<section data-k="pets" class="peek"><header><button data-act="go:pets">Pets</button></header>${on.map(id => `<button class="sitter" data-k="pet-${id}" data-act="go:pets">${pet(id, stageOf(s, id))}<span><b>${esc(PET[id].title)}</b><small class="lvx">Level ${petLevel(s, id)}${petLevel(s, id) < TOP ? `<em>${xpLine(s, id)}</em>` : ''}</small>${petLevel(s, id) < TOP ? bar(levelPart(s, id)) : ''}</span></button>`).join('')}
  ${l.map(e => `<div class="sitter" data-k="egg-${e.id}">${egg(e.id)}<span><b>A warm egg</b><small>${fmtTime(Math.max(1, eggNeed(s, e) - e.warm))} to go${e.wrap ? `, ${wrapRate(e.wrap.id)}× as fast` : ''}</small>${bar(e.warm / eggNeed(s, e))}</span></div>`).join('')}</section>`;
}
/** Opens beside the desk when you reach for a pet. */
export function sidePanel(s: GameState, which: string): string {
  const card = petCard(s); if (!card) return '';
  return `<div class="drawer" data-k="${which}">${card}<div class="acts"><button class="link" data-act="peek:${which}">Close</button><button class="big" data-act="go:${which}">Go to the pets</button></div></div>`;
}
