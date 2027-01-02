// The creatures' room, the one sitting on the desk, and what the fire gives away.
import { ENDING } from '../content/endings';
import { PET, PETS, TIERS, type Pet } from '../content/pets';
import { fmt, fmtTime } from '../core/num';
import { DEEDS, EMBERS, GROW, blazeAt, calls, canFeed, canSwap, climbs, leaning, menuFor, petEgg, petMet, petPower, petsMet, petsOpen, stageOf, tasteStrength, tierOf, twisted, warmFor } from '../core/pets';
import type { PetFire } from '../core/pets';
import type { GameState } from '../core/types';
import { cover } from './art';
import { esc } from './morph';
import { egg, pet } from './petart';
import type { View } from './views';

const bar = (p: number) => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;
const AGES = ['Newly hatched', 'Growing', 'Grown'];
const lc = (t: string) => t[0].toLowerCase() + t.slice(1);
export const tier = (n: number) => `<i class="tier t${n}">${TIERS[n]}</i>`;
/** Plain answers appear once you've lit a fair number of fires without finding it. */
const PLAIN = 12;

/** Sitting at the end of the shelf, over the page. */
export function perch(s: GameState): string {
  const id = s.pets.out, e = s.pets.eggs[0];
  if (petMet(s, id)) return `<button class="perch" data-act="go:pets" data-k="${id}" aria-label="${esc(PET[id].title)}">${pet(id, stageOf(s, id))}</button>`;
  return e && PET[e.id] ? `<button class="perch" data-act="go:pets" data-k="egg" aria-label="A warm egg">${egg(e.id)}</button>` : '';
}
/** What the flame says, before you light it. */
export function flameLine(s: GameState): { turn: number; text: string; short: string } | null {
  const l = leaning(s); if (!l) return null;
  const p = PET[l.id];
  return { turn: p.turn, short: `The flame’s gone ${p.flame}`, text: l.ready ? `The match burns ${p.flame}. Something is waiting to be left in these ashes.` : `The match flickers ${p.flame}. Something’s nearly close enough.` };
}
export function afterFire(s: GameState, f?: PetFire): string {
  if (!f) return '';
  return `${f.found ? `<div class="lump">${egg(f.found)}<p><b>There’s something in the ashes.</b>${f.found === 'phoenix' ? `It’s too hot to pick up. It wants more fire, not less: ${EMBERS} more, and it might open.` : `It’s round, and warm, and it’s looking forward to something. You put it by the candle.`}</p></div>` : ''}${f.blaze.gt(0) ? `<div class="lump">${pet('phoenix')}<p><b>The phoenix went up with it.</b>It gave back ${fmt(f.blaze)} ash, and climbed out of the grate looking pleased.</p></div>` : ''}`;
}

function eggs(s: GameState): string {
  const l = s.pets.eggs.filter(e => PET[e.id]); if (!l.length) return '';
  return `<section class="nest">${l.map(e => { const ph = e.id === 'phoenix', need = ph ? EMBERS : warmFor(s); return `<div class="lump" data-k="${e.id}">${egg(e.id)}<div><b>${ph ? 'An egg that’s too hot to touch' : 'A warm egg'}</b><p>${ph ? `It only hatches in a fire. Light ${EMBERS - e.warm === 1 ? 'one more' : `${EMBERS - e.warm} more`}, with it still in the grate.` : `It’s by the candle. About ${fmtTime(Math.max(1, need - e.warm))} of work to go. Time away counts, more slowly.`}</p>${bar(e.warm / need)}</div></div>`; }).join('')}</section>`;
}
function card(s: GameState, v: View, p: Pet): string {
  const m = petMet(s, p.id), e = petEgg(s, p.id);
  if (!m) {
    const c = calls(s, p.id);
    return `<article class="petcard unknown" data-k="${p.id}" style="--hue:${p.hue}"><div class="pen">${pet(p.id)}${tier(p.tier)}</div><div class="talk"><h4>${e ? 'In the egg' : 'Nobody you know'}</h4><p class="riddle">${esc(p.riddle)}</p><p class="sub">${e ? 'You’ll find out soon.' : `Its fire burns ${p.flame}.${s.pets.lit >= PLAIN ? ` ${esc(p.how)}` : ''}`}</p>${!e && s.phase === 'writing' && c >= 0.25 ? bar(c) : ''}</div></article>`;
  }
  const st = stageOf(s, p.id), here = s.pets.out === p.id, t = tierOf(s, p.id), pw = petPower(s, p.id), up = climbs(s, p.id), top = t >= 3, food = canFeed(s, p.id), picking = food && v.seating === `feed-${p.id}`, menu = picking ? menuFor(s, p.id) : [];
  return `<article class="petcard ${here ? 'here' : ''}" data-k="${p.id}" style="--hue:${p.hue}"><div class="pen">${pet(p.id, st)}${tier(t)}</div><div class="talk">
    <h4>${esc(p.title)}</h4><p class="riddle">${esc(p.say)}</p><p>${esc(p.rule(pw))}</p>
    ${twisted(s, p.id) ? `<p class="extra">${esc(p.twist.text)}</p>` : `<p class="sub">At Rare it learns something else.</p>`}
    ${m.taste && ENDING[m.taste] ? `<p class="extra"><b>It ate “${esc(ENDING[m.taste].title)}”.</b> ${esc(ENDING[m.taste].rule(tasteStrength(p.id, m.taste)))}</p>` : ''}
    <div class="grow"><small>${AGES[st - 1]}${st < 3 ? `. ${fmtTime(GROW[st] - m.age)} on the desk until it’s bigger` : ''}</small>${st < 3 ? bar((m.age - GROW[st - 1]) / (GROW[st] - GROW[st - 1])) : ''}
    ${top ? '' : `<small>${m.deeds} of ${DEEDS[up]} fires to become ${TIERS[t + 1]}. ${esc(p.how)}</small>${bar(m.deeds / DEEDS[up])}`}${p.id === 'phoenix' && here ? `<small>${s.pets.fires} of ${blazeAt(s)} fires until it blazes</small>${bar(s.pets.fires / blazeAt(s))}` : ''}</div>
    <div class="petacts">${here ? '<small class="on">On the desk</small>' : `<button class="chip act" data-act="bring:${p.id}" ${canSwap(s) ? '' : 'aria-disabled="true"'}>Bring it to the desk</button>`}${food ? `<button class="chip act" data-act="chair:feed-${p.id}" aria-expanded="${picking}">${picking ? 'Never mind' : m.taste ? 'Feed it another story' : 'Feed it a story'}</button>` : ''}</div>
    ${st >= 3 && !food && !m.taste ? '<p class="sub">It could eat a story between libraries, and learn from it.</p>' : ''}
    ${picking ? `<div class="lineup">${menu.length ? menu.map(x => `<button data-k="${x}" data-act="feed:${p.id}:${x}" aria-pressed="${m.taste === x}" aria-label="${esc(ENDING[x]?.title ?? x)}">${cover(x, 5, 'mini')}<small>${esc(ENDING[x]?.title ?? x)}${p.loves.includes(x) ? '<b>A favourite</b>' : ''}</small></button>`).join('') : '<p class="sub">It only eats fifth editions. Anything less gives it a stomach ache.</p>'}</div>${menu.length ? '<p class="sub">You keep the story. It obeys the rule at half strength, or three quarters for a favourite.</p>' : ''}` : ''}
  </div></article>`;
}
export function petsTab(s: GameState, v: View): string {
  if (!petsOpen(s)) return '';
  const met = petsMet(s), out = s.pets.out, rest = met.filter(p => p.id !== out), known = met.find(p => p.id === out), order = [...(known ? [known] : []), ...rest, ...PETS.filter(p => !petMet(s, p.id))], f = flameLine(s);
  return `<section class="petroom"><h3>Ash creatures <span class="money">${met.length} of ${PETS.length}</span></h3><p class="sub">They come out of fires you light yourself. How you played decides who, and now and then it’s only luck. Watch the colour of the flame.</p>
  ${f ? `<p class="flameline" style="--turn:${f.turn}deg"><i></i>${esc(f.text)}</p>` : ''}${eggs(s)}
  ${met.length ? `<p class="sub">${canSwap(s) ? 'One of them can sit on your desk, and it’s the one on the desk that helps.' : `The ${lc(known?.title ?? 'creature')} is on the desk until the next fire.`}</p>` : ''}
  <div class="petcards">${order.map(p => card(s, v, p)).join('')}</div></section>`;
}
