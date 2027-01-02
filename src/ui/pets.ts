// The creatures' room, the one sitting on the desk, and what the fire gives away.
import { ENDING } from '../content/endings';
import { FUSIONS, fusedTitle, fusionOf } from '../content/fusions';
import { PET, PETS, TIERS, type Pet } from '../content/pets';
import { thickness } from '../core/engine';
import { rulesOf } from '../core/rules';
import { fmt, fmtTime } from '../core/num';
import { CLIMB_AT, EMBERS, FUSE_LEVEL, STAGES_AT, TOP, awake, blazeAt, bondOf, calls, canFeed, canFuse, canSwap, climbs, eggNeed, fusingOpen, makesWay, nest, NEST, nestFull, places, PLACES_AT, seats, leaning, levelPart, levelXp, mateOf, menuFor, onDesk, petEgg, petLevel, petMet, petsMet, petsOpen, snack, stageOf, strengthOf, tasteStrength, tierOf, twisted } from '../core/pets';
import type { PetFire } from '../core/pets';
import type { Egg, GameState } from '../core/types';
import { cover } from './art';
import { esc } from './morph';
import { fused } from './fusionart';
import { PLANT, wrapRate } from '../content/garden';
import { gardenOpen, pickable } from '../core/garden';
import { plantArt } from './gardenart';
import { egg, pet } from './petart';
import type { View } from './views';

const bar = (p: number) => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;
const lc = (t: string) => t[0].toLowerCase() + t.slice(1);
export const tier = (n: number) => `<i class="tier t${n}">${TIERS[n]}</i>`;
/** Plain answers appear once you've lit a fair number of fires without finding it. */
const PLAIN = 12;

/** Sitting at the end of the shelf, over the page. */
export function perch(s: GameState, act = 'go:pets', room = false): string {
  const e = s.pets.eggs[0], on = seats(s), warm = room ? nest(s).filter(x => PET[x.id]).map((x, i) => `<button class="perch warm" style="--i:${i}" data-act="${act}" data-k="egg-${x.id}" aria-label="A warm egg">${egg(x.id)}</button>`).join('') : '';
  if (room) return perched(s, act) + warm;
  if (on.length) return perched(s, act);
  return e && PET[e.id] ? `<button class="perch" data-act="go:pets" data-k="egg" aria-label="A warm egg">${egg(e.id)}</button>` : '';
}
const perched = (s: GameState, act: string) => seats(s).map((id, i) => { const two = bondOf(s, id); return `<button class="perch" style="--i:${i}" data-act="${act}" data-k="${two ? two.join('-') : id}" aria-label="${esc(fusedName(s, id))}">${two ? fused(...two) : pet(id, stageOf(s, id))}</button>`; }).join('');
/** What the flame says, before you light it. */
export function flameLine(s: GameState): { turn: number; text: string; short: string } | null {
  const l = leaning(s); if (!l) return null;
  const p = PET[l.id];
  return { turn: p.turn, short: `The flame’s gone ${p.flame}`, text: l.ready ? `The match burns ${p.flame}. Something is waiting to be left in these ashes.` : `The match flickers ${p.flame}. Something’s nearly close enough.` };
}
export function afterFire(s: GameState, f?: PetFire): string {
  if (!f) return '';
  return `${f.found ? `<div class="lump">${egg(f.found)}<p><b>There’s something in the ashes.</b>${f.found === 'phoenix' ? `It’s too hot to pick up. It wants more fire, not less: ${EMBERS} more, and it might open.` : `It’s round, and warm, and it’s looking forward to something. You put it by the candle.`}</p></div>` : ''}${f.warmed.length ? `<div class="lump"><div class="clutch">${f.warmed.map(x => egg(x.id)).join('')}</div><p><b>${f.warmed.length > 1 ? 'The eggs enjoyed that.' : 'The egg enjoyed that.'}</b>${f.warmed.map((x, i) => `${f.warmed.length > 1 ? `The ${['first', 'second', 'third'][i]} is ` : 'It’s '}${x.by >= 1 ? `${fmtTime(x.by)} closer to hatching` : 'ready, and waiting for the next library'}.`).join(' ')}</p></div>` : ''}${f.blaze.gt(0) ? `<div class="lump">${bondOf(s, 'phoenix') ? fused(...bondOf(s, 'phoenix')!) : pet('phoenix')}<p><b>The phoenix went up with it.</b>It gave back ${fmt(f.blaze)} ash, and climbed out of the grate looking pleased.</p></div>` : ''}`;
}

/** What's round the egg, or what could be. */
function hurry(s: GameState, e: Egg): string {
  const w = e.wrap;
  if (w && PLANT[w.id]) return `<div class="wrap">${plantArt(w.id)}<p><strong>${PLANT[w.id].title} is tucked round it.</strong> It’s warming ${wrapRate(w.id)}× as fast for another ${fmtTime(Math.ceil(w.left))}.</p></div>`;
  const l = gardenOpen(s) ? pickable(s).sort((a, b) => wrapRate(s.garden.plots[b]!.id) - wrapRate(s.garden.plots[a]!.id) || PLANT[s.garden.plots[b]!.id].minutes - PLANT[s.garden.plots[a]!.id].minutes).slice(0, 4) : [];
  return l.length ? `<div class="tucks">${l.map(i => { const id = s.garden.plots[i]!.id; return `<button class="chip act" data-k="${i}" data-act="tuck:${i}:${e.id}">${plantArt(id)}<span>${PLANT[id].title}<small>${wrapRate(id)}× for ${fmtTime(PLANT[id].minutes * 60)}</small></span></button>`; }).join('')}</div>` : '';
}
export function eggs(s: GameState): string {
  const l = s.pets.eggs.filter(e => PET[e.id]), n = nest(s).length; if (!l.length) return '';
  const how = !n ? '' : `<p class="sub nestline">${n >= NEST ? 'All three places by the candle are taken, so fires won’t leave another egg until one hatches. They all warm at once.' : n > 1 ? `${n} of ${NEST} places by the candle are taken, and they all warm at once.` : `There’s room by the candle for ${NEST - n} more.`} To hurry ${n > 1 ? 'them' : 'it'} along, light a fire yourself, which warms every egg by up to a tenth${gardenOpen(s) ? `, or tuck a grown plant round ${n > 1 ? 'each' : 'it'}${pickable(s).length || nest(s).every(e => e.wrap) ? '' : '. Nothing in the garden’s ready yet'}` : ''}.</p>`;
  return `${how}<section class="nest">${l.map(e => { const ph = e.id === 'phoenix', need = ph ? EMBERS : eggNeed(s, e); return `<div class="lump" data-k="${e.id}">${egg(e.id)}<div><b>${ph ? 'An egg that’s too hot to touch' : 'A warm egg'}</b><p>${ph ? `It only hatches in a fire. Light ${EMBERS - e.warm === 1 ? 'one more' : `${EMBERS - e.warm} more`}, with it still in the grate.` : `About ${fmtTime(Math.max(1, need - e.warm))} of work to go. Time away counts, more slowly.`}</p>${bar(e.warm / need)}${ph ? '' : hurry(s, e)}</div></div>`; }).join('')}</section>`;
}
/** What the level bar is counting towards. */
function nextStep(s: GameState, id: string): string {
  const l = petLevel(s, id), t = PET[id].tier, big = STAGES_AT.find(n => n > l), up = climbs(s, id), at = t + up < 3 ? CLIMB_AT[up] : 0;
  return l >= TOP ? 'As good as it gets.' : big ? `${big === STAGES_AT[2] ? 'Fully grown' : 'Bigger'} at level ${big}.` : at ? `${TIERS[t + up + 1]} at level ${at}.` : 'A little stronger every level.';
}
/** “1,302 / 1,850 XP” */
export const xpLine = (s: GameState, id: string) => { const { has, need } = levelXp(s, id); return `${has.toLocaleString('en-US')} / ${need.toLocaleString('en-US')} XP`; };
const levels = (s: GameState, id: string) => { const l = petLevel(s, id); return `<div class="grow"><p class="lv"><b>Level ${l}</b><small>${nextStep(s, id)}</small></p>${l < TOP ? `${bar(levelPart(s, id))}<p class="xp">${xpLine(s, id)}</p>` : ''}</div>`; };
const tasteLine = (s: GameState, id: string, k = 1) => { const t = petMet(s, id)?.taste; return t && ENDING[t] ? `<p class="extra"><b>${k < 1 ? `The ${lc(PET[id].title)}` : 'It'} ate “${esc(ENDING[t].title)}”.</b> ${esc(ENDING[t].rule(tasteStrength(id, t) * k))}</p>` : ''; };
const feedChip = (s: GameState, v: View, id: string, who = 'it') => canFeed(s, id) ? `<button class="chip act" data-k="f-${id}" data-act="chair:feed-${id}" aria-expanded="${v.seating === `feed-${id}`}">${v.seating === `feed-${id}` ? 'Never mind' : petMet(s, id)!.taste ? `Feed ${who} another story` : `Feed ${who} a story`}</button>` : '';
function table(s: GameState, v: View, id: string): string {
  if (!canFeed(s, id) || v.seating !== `feed-${id}`) return '';
  const menu = menuFor(s, id), p = PET[id];
  return `<div class="lineup">${menu.length ? menu.map(x => `<button data-k="${x}" data-act="feed:${id}:${x}" aria-pressed="${petMet(s, id)!.taste === x}" aria-label="${esc(ENDING[x]?.title ?? x)}">${cover(x, 5, 'mini')}<small>${esc(ENDING[x]?.title ?? x)}${p.loves.includes(x) ? '<b>A favourite</b>' : ''}</small></button>`).join('') : '<p class="sub">It only eats fifth editions. Anything less gives it a stomach ache.</p>'}</div>${menu.length ? '<p class="sub">You keep the story. It obeys the rule at half strength, or three quarters for a favourite.</p>' : ''}`;
}
const blazing = (s: GameState) => `<div class="grow"><small>${s.pets.fires} of ${blazeAt(s)} fires until it blazes</small>${bar(s.pets.fires / blazeAt(s))}</div>`;
/** The worm will take the newest book, if you can spare it. */
export function lunchChip(s: GameState): string {
  const b = snack(s); if (!b) return '';
  return `<button data-k="lunch" class="chip act" data-act="lunch">Feed the ${lc(fusedName(s, 'worm'))} “${esc(ENDING[b.story]?.title ?? 'the last book')}”: −${fmt(b.worth)} ash</button>`;
}
export const fusedName = (s: GameState, id: string) => { const b = bondOf(s, id); return b ? fusedTitle(...b) : PET[id].title; };
export function card(s: GameState, v: View, p: Pet): string {
  const m = petMet(s, p.id), e = petEgg(s, p.id);
  if (!m) {
    const c = calls(s, p.id);
    return `<article class="petcard unknown" data-k="${p.id}" style="--hue:${p.hue}"><div class="pen">${pet(p.id)}${tier(p.tier)}</div><div class="talk"><h4>${e ? 'In the egg' : 'Nobody you know'}</h4><p class="riddle">${esc(p.riddle)}</p><p class="sub">${e ? 'You’ll find out soon.' : `Its fire burns ${p.flame}.${s.pets.lit >= PLAIN ? ` ${esc(p.how)}` : ''}`}</p>${!e && s.phase === 'writing' && c >= 0.25 ? `${bar(c)}<p class="sub">${nestFull(s) && p.id !== 'phoenix' ? 'There’s no room by the candle until an egg hatches.' : c >= 1 ? (leaning(s)?.id === p.id ? 'Light the fire.' : 'You’ve earned this one. Another’s first in line, so it’ll be the next fire like this.') : p.id === 'worm' && thickness(s) >= 3 ? (rulesOf(s).manual ? 'This book’s long enough. Close it, then light the fire.' : 'This book’s long enough. It has to be finished first.') : ''}</p>` : ''}</div></article>`;
  }
  const st = stageOf(s, p.id), here = seats(s).includes(p.id);
  return `<article class="petcard ${here ? 'here' : ''}" data-k="${p.id}" style="--hue:${p.hue}"><div class="pen">${pet(p.id, st)}${tier(tierOf(s, p.id))}</div><div class="talk">
    <h4>${esc(p.title)}</h4><p class="riddle">${esc(p.say)}</p>${levels(s, p.id)}<p class="sub"><b>Grows from:</b> ${esc(lc(p.food))}</p><p>${esc(p.rule(strengthOf(s, p.id)))}</p>
    ${twisted(s, p.id) ? `<p class="extra">${esc(p.twist.text)}</p>` : `<p class="sub">At Rare it learns something else.</p>`}${tasteLine(s, p.id)}${p.id === 'phoenix' && here ? blazing(s) : ''}
    <div class="petacts">${seat(s, p.id, here)}${feedChip(s, v, p.id)}</div>
    ${st >= 3 && s.phase === 'writing' && !m.taste ? '<p class="sub">It could eat a story between libraries, and learn from it.</p>' : ''}${table(s, v, p.id)}
  </div></article>`;
}
/** On the desk, or how to get there. */
const seat = (s: GameState, id: string, here: boolean, them = 'it') => {
  if (here) return `<small class="on">On the desk</small>${s.phase === 'shelving' ? `<button class="chip act" data-act="home:${seats(s).includes(id) ? id : mateOf(s, id)}">Send ${them} home</button>` : ''}`;
  const way = makesWay(s);
  return `<button class="chip act" data-act="bring:${id}" ${canSwap(s) ? '' : 'aria-disabled="true"'}>${way && places(s) > 1 ? `Swap for the ${esc(lc(fusedName(s, way)))}` : `Bring ${them} to the desk`}</button>`;
};
/** How many can sit, and what makes room for more. */
export function sitting(s: GameState): string {
  const on = seats(s), n = places(s), more = PLACES_AT[n], names = on.map(x => `the ${esc(lc(fusedName(s, x)))}`);
  return `<p class="sub seats">${on.length} of ${n} ${n > 1 ? 'places' : 'place'} on your desk taken. ${n > 1 ? 'Everybody up there helps, and grows from their own favourite thing.' : 'Whoever sits there is the one that helps, and the one that grows.'}${more ? ` There’ll be room for another once you’ve met ${more} creatures.` : ''}${on.length < n && petsMet(s).length > onDesk(s).length ? ' You can fill a free place whenever you like.' : s.phase === 'shelving' || !on.length ? '' : ` ${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]} will stay until the next fire.`.replace(/^ t/, ' T')}</p>`;
}
/** Two in one body: one card, both halves. */
export function pairCard(s: GameState, v: View, [a, b]: [string, string]): string {
  const f = fusionOf(a, b), here = (onDesk(s) as string[]).includes(a), up = f && awake(s, a, b), half = (id: string) => `<div class="half"><p><b>${esc(PET[id].title)}</b> <i class="tier t${tierOf(s, id)}">${TIERS[tierOf(s, id)]}</i></p>${levels(s, id)}<p>${esc(PET[id].rule(strengthOf(s, id)))}</p>${twisted(s, id) ? `<p class="extra">${esc(PET[id].twist.text)}</p>` : ''}${tasteLine(s, id, 0.8)}${id === 'phoenix' && here ? blazing(s) : ''}</div>`;
  return `<article class="petcard pairup ${here ? 'here' : ''}" data-k="${a}-${b}" style="--hue:${PET[a].hue}"><div class="pen" style="--hue2:${PET[b].hue}">${fused(a, b)}</div><div class="talk">
    <h4>${esc(fusedTitle(a, b))}</h4><p class="riddle">${esc(f?.say ?? 'They take turns being in charge.')}</p>${f ? `<p class="${up ? 'third' : 'sub'}">${up ? esc(f.rule) : 'There’s something only the two of them could do. It wakes when both halves are Rare.'}</p>` : ''}
    ${half(a)}${half(b)}<p class="sub">Each half grows from what either of them likes.</p>
    <div class="petacts">${seat(s, a, here, 'them')}${feedChip(s, v, a, `the ${lc(PET[a].title)}`)}${feedChip(s, v, b, `the ${lc(PET[b].title)}`)}${s.phase === 'shelving' ? `<button class="chip act" data-act="part:${a}">Part them</button>` : ''}</div>${table(s, v, a)}${table(s, v, b)}
  </div></article>`;
}
export function fusing(s: GameState, v: View): string {
  if (!fusingOpen(s)) return '';
  const ready = petsMet(s).filter(p => petLevel(s, p.id) >= FUSE_LEVEL && !mateOf(s, p.id)).map(p => p.id as string), pick = v.seating?.startsWith('fuse') ? v.seating.slice(5) : null, grown = (id: string) => stageOf(s, id) >= 3;
  const who = pick ? ready.filter(x => x !== pick) : ready, n = s.pets.made.length;
  return `<section class="fusing"><h3>Two by the candle <span class="money">${n} of ${FUSIONS.length}</span></h3><p class="sub">Two grown creatures can curl up together and wake as one. They share a place on the desk, each at 80% strength, and you can part them between any two libraries. Ten pairs make something new.</p>
  ${s.phase !== 'shelving' ? '<p class="sub">They’ll only settle down between libraries.</p>' : ready.length < 2 ? `<p class="sub">You need two creatures at level ${FUSE_LEVEL} who aren’t sharing already.</p>` : `<div class="petacts"><button class="chip act" data-act="chair:fuse" aria-expanded="${pick !== null}">${pick === null ? 'Put two together' : 'Never mind'}</button>${pick ? `<small class="on">The ${esc(lc(PET[pick]?.title ?? ''))}, and…</small>` : ''}</div>
  ${pick !== null ? `<div class="lineup pets">${who.map(id => `<button data-k="${id}" data-act="${pick ? `fuse:${pick}:${id}` : `chair:fuse-${id}`}" ${pick && !canFuse(s, pick, id) ? 'aria-disabled="true"' : ''}>${pet(id)}<small>${esc(PET[id].title)}</small></button>`).join('')}</div>` : ''}`}
  <div class="pairs10">${FUSIONS.map(f => { const made = s.pets.made.includes(f.id), near = f.of.every(grown); return `<div class="${made ? 'made' : near ? 'near' : 'dark'}" data-k="${f.id}">${fused(...f.of)}<p><b>${made ? f.title : near ? 'Two you know' : 'Somebody else'}</b>${made ? `${PET[f.of[0]].title} and ${lc(PET[f.of[1]].title)}` : near ? f.hint : 'You haven’t raised both halves yet.'}</p></div>`; }).join('')}</div></section>`;
}
/** Waking up as somebody else. */
export const wokeUp = (s: GameState, id: string) => { const b = bondOf(s, id); if (!b) return ''; const f = fusionOf(...b); return `<h2>${esc(fusedTitle(...b))}</h2><div class="woke" style="--hue:${PET[b[0]].hue};--hue2:${PET[b[1]].hue}">${fused(...b)}</div><p class="riddle">${esc(f?.say ?? 'They take turns being in charge.')}</p><p>${f ? awake(s, ...b) ? esc(f.rule) : 'There’s something only the two of them could do. It wakes when both halves are Rare.' : 'It can do what both of them could, each a little more gently.'}</p><div class="acts"><button class="big" data-act="cancel">Lovely</button></div>`; };
export function petsTab(s: GameState, v: View): string {
  if (!petsOpen(s)) return '';
  const met = petsMet(s), desk = onDesk(s) as string[], f = flameLine(s), singles = met.filter(p => !mateOf(s, p.id)), bonds = s.pets.bonds.filter(b => mateOf(s, b[0]) === b[1]);
  const first = (id: string) => (desk.includes(id) ? -1 : 0);
  const cards = [...bonds.map(b => [first(b[0]), pairCard(s, v, b)] as const), ...singles.map(p => [first(p.id), card(s, v, p)] as const)].sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return `<section class="petroom"><h3>Ash creatures <span class="money">${met.length} of ${PETS.length}</span></h3><p class="sub">They come out of fires you light yourself. How you played decides who, and now and then it’s only luck. Watch the colour of the flame.</p>
  ${f ? `<p class="flameline" style="--turn:${f.turn}deg"><i></i>${esc(f.text)}</p>` : ''}${eggs(s)}
  ${met.length ? sitting(s) : ''}
  <div class="petcards">${cards.join('')}${PETS.filter(p => !petMet(s, p.id)).map(p => card(s, v, p)).join('')}</div>${fusing(s, v)}</section>`;
}
