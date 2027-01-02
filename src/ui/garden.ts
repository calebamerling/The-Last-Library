// The garden: where the pets live when they're not on the desk. One picture on a computer, one page on anything smaller.
import { GIFT, INKS, PLANTS, TIER_NAME } from '../content/garden';
import { GENRE } from '../content/genres';
import { FIND_SAY, FINDS, FRIENDS, HOME, HOMES, type Friends, type HomeId } from '../content/homes';
import { PET, type PetId } from '../content/pets';
import { HOME_TOP, INK, INK_IDS, INK_MATCH, KEEPSAKE, TOGETHER, XP_HOUR, canHome, friendsNow, gardenOpen, gardenTotals, homeCost, homeLevel, huntNeed, hunting, inkMatches, living, made, nextInk, outside, pace, plantsKnown, roomIn, shareOfPlant, sitters } from '../core/garden';
import { fmt, fmtTime } from '../core/num';
import { TOP, bondOf, canSwap, levelPart, petLevel, petMet, petsMet, stageOf } from '../core/pets';
import type { GameState } from '../core/types';
import { fused } from './fusionart';
import { bottle, gardenDefs, plantArt } from './gardenart';
import { esc } from './morph';
import { pet } from './petart';
import { fusedName, xpLine } from './pets';
import { type Place, at, bar, plate } from './placekit';
import type { View } from './views';
import { nookArt, jar, pegs, yard } from './yardart';

export const inkName = (id: string) => `${INKS[id] ?? 'Black'} ink`;
const lc = (t: string) => t.toLowerCase(), cap = (t: string) => t.replace(/^./, c => c.toUpperCase()), list = (l: string[]) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
const x2 = (n: number) => `${Number(n.toFixed(2))}×`;
/** Hours of digging left, as a time at the rate they're going. */
const digging = (s: GameState) => { const at = living(s); return outside(s).reduce((n, id) => n + pace(s, id, at), 0); };

// ---------- the picture ----------
const STANDS: Record<HomeId, { x: number; foot: number; w: number }> = { burrow: { x: 330, foot: 398, w: 250 }, embers: { x: 830, foot: 396, w: 190 }, tree: { x: 1130, foot: 400, w: 330 }, pond: { x: 430, foot: 566, w: 250 }, log: { x: 1010, foot: 566, w: 236 }, rocks: { x: 1296, foot: 560, w: 230 } };
/** Where anybody without a home of their own sits. */
const LAWN: [number, number][] = [[620, 470], [716, 548], [800, 480], [640, 570], [560, 440], [860, 560], [730, 440], [150, 440], [1400, 420]];
const body = (s: GameState, id: PetId) => { const b = bondOf(s, id); return b ? fused(...b) : pet(id, stageOf(s, id)); };
/** Two in one body only need drawing once. */
const shown = (s: GameState) => outside(s).filter(id => { const b = bondOf(s, id); return !b || b[0] === id; });
const nameOf = (s: GameState, id: PetId) => (bondOf(s, id) ? fusedName(s, id) : PET[id].title);

const yardThings = (s: GameState, v: View): string => {
  const g = s.garden, look = v.look ?? '', out: string[] = [], homes = living(s), pals = friendsNow(s, homes), who = shown(s), known = plantsKnown(s), hunt = hunting(s);
  const step = Math.min(64, 1330 / Math.max(1, known.length - 1)), from = 720 - ((known.length - 1) * step) / 2; // two rows, opening out from the middle as more come up
  known.forEach((p, i) => { out.push(`<span class="sprout" data-k="s-${p.id}" style="left:${Math.round(from + i * step - 38)}px;top:${i % 2 ? 592 : 622}px;z-index:${i % 2 ? 1 : 2}" aria-hidden="true">${plantArt(p.id)}</span>`); });
  out.push(`<button class="borderbed ${look === 'beds' ? 'open' : ''}" data-k="beds" data-act="look:beds" style="left:16px;top:606px;width:1408px;height:150px" aria-label="The flower border: ${known.length} of ${PLANTS.length} plants">${plate('The border', `${known.length} of ${PLANTS.length} plants${hunt ? ', digging for another' : ''}`)}</button>`);
  for (const h of HOMES) {
    const { x, foot, w } = STANDS[h.id], l = homeLevel(s, h.id), ready = canHome(s, h.id), here = who.filter(id => homes[id] === h.id), tall = Math.round(w * 200 / 260), pal = pals.find(f => f.home === h.id);
    out.push(`<button class="thing nook ${l ? '' : 'bare'} ${look === `home:${h.id}` ? 'open' : ''} ${ready ? 'ready' : ''}" data-k="n-${h.id}" data-act="look:home:${h.id}" style="${at(x, foot - tall, w)}" aria-label="${h.title}${l ? `, level ${l}` : ', not made yet'}"><span class="body" style="height:${tall}px">${l ? nookArt(h.id) : pegs}</span>${plate(h.title, l ? pal ? 'getting on very well' : here.length ? cap(list(here.map(id => esc(lc(nameOf(s, id).split(/[ -]/).pop()!))))) : 'nobody home' : `${homeCost(s, h.id)} buttons`, l ? String(l) : '')}</button>`);
    here.forEach((id, i) => { const n = here.length; out.push(critter(s, id, look, x + (i - (n - 1) / 2) * (w * 0.36), foot + 4, pal?.of.includes(id))); });
  }
  who.filter(id => !homes[id]).forEach((id, i) => { const [x, y] = LAWN[i % LAWN.length]; out.push(critter(s, id, look, x, y)); });
  const inked = g.left > 0 ? GENRE[g.on] : null, bottles = INK_IDS.map(i => `<i>${bottle(GENRE[i].hue, Math.min(1, 0.06 + (g.ink[i] ?? 0) / 90))}</i>`).join('');
  out.push(`<button class="thing crate ${look === 'ink' ? 'open' : ''}" data-k="ink" data-act="look:ink" style="${at(150, 452, 168)}" aria-label="Ink">${gardenDefs}<span class="six">${bottles}</span>${plate('Ink', inked ? `${x2(inkMatches(s) ? INK_MATCH : INK)} for ${fmtTime(Math.ceil(g.left))}` : 'none pouring')}</button>`);
  out.push(`<button class="thing jar ${look === 'notes' ? 'open' : ''}" data-k="jar" data-act="look:notes" style="${at(120, 250, 100)}" aria-label="Buttons"><span class="body" style="height:104px">${jar(Math.min(35, Math.ceil(Math.sqrt(g.buttons) * 1.6)))}</span>${plate('Buttons', '', fmt(Math.floor(g.buttons)))}</button>`);
  const n = outside(s).length, next = HOMES.some(h => canHome(s, h.id) && !homeLevel(s, h.id));
  out.push(`<div class="roomsign" data-k="title"><h2>The garden</h2><p>${n ? `${n === 1 ? 'One pet lives' : `${n} pets live`} out here, and ${n === 1 ? 'brings' : 'bring'} you things.` : petsMet(s).length ? 'Everybody’s on the desk. The next pet you hatch will live here.' : 'Pets that aren’t on the desk will live here.'}${next ? ' <b>You can make another home.</b>' : ''}</p></div>`);
  return out.join('');
};
const critter = (s: GameState, id: PetId, look: string, x: number, foot: number, pal = false) => `<button class="critter ${pal ? 'pal' : ''} ${look === `pet:${id}` ? 'open' : ''}" data-k="c-${id}" data-act="look:pet:${id}" style="${at(x, foot - 82, 100)};--d:${-(x % 7) * 0.4}s" aria-label="${esc(nameOf(s, id))}, level ${petLevel(s, id)}"><span class="body">${body(s, id)}</span>${pal ? '<i class="heart" aria-hidden="true">♥</i>' : ''}<span class="plate"><b>${esc(nameOf(s, id))}</b><i class="n">${petLevel(s, id)}</i></span></button>`;

// ---------- the panels ----------
const friendCard = (s: GameState, f: Friends) => {
  const [a, b] = f.of, both = petMet(s, a) && petMet(s, b), t = s.garden.friends[f.id] ?? 0;
  if (made(s, f)) return `<div class="keepsake done" data-k="${f.id}"><b>${f.title}</b><p>${f.tale}</p><small>${GIFT[f.gift].rule(KEEPSAKE)} For good.</small></div>`;
  return `<div class="keepsake" data-k="${f.id}"><b>${both ? `The ${lc(PET[a].title)} and the ${lc(PET[b].title)}` : 'Two who’d get on'}</b><p>${both ? `They get on especially well. Living here together they’re a quarter faster, and after a day of it they’ll have made something.` : 'There are two pets who’d get on especially well here. You haven’t met them both yet.'}</p>${both ? `${bar(t / TOGETHER)}<small>${Math.floor(t)} of ${TOGETHER} hours together</small>` : ''}</div>`;
};
function homeCard(s: GameState, id: HomeId): string {
  const h = HOME[id], l = homeLevel(s, id), cost = homeCost(s, id), homes = living(s), here = shown(s).filter(x => homes[x] === id), likes = h.likes.filter(x => petMet(s, x)), hidden = h.likes.length - likes.length, rate = (n: number) => x2(1.5 + 0.25 * n), desk = likes.filter(x => !outside(s).includes(x));
  return `<section class="homecard" data-k="${id}"><div class="banner">${l ? nookArt(id) : pegs}</div><h3>${h.title}</h3><p class="sub"><i>${h.say}</i></p>
    <p><b>Suits</b> ${list([...likes.map(x => `the ${lc(PET[x].title)}`), ...(hidden ? [`${hidden === 1 ? 'somebody' : `${hidden} others`} you haven’t met`] : [])])}.</p>
    ${l ? `<p><b>Living here</b> ${here.length ? list(here.map(x => `the ${esc(lc(nameOf(s, x)))}`)) : desk.length ? `nobody, while ${desk.length > 1 ? 'they’re' : `the ${lc(PET[desk[0]].title)}’s`} on the desk` : 'nobody yet'}. There’s room for ${roomIn(s, id)}.</p><p class="does">Anybody here learns and digs ${rate(l)} as fast as out on the grass.</p>` : `<p class="does">Anybody it suits moves in by themselves, and learns and digs ${rate(1)} as fast.</p>`}
    ${l < HOME_TOP ? `<button class="big" data-act="nook:${id}" ${canHome(s, id) ? '' : 'aria-disabled="true"'}>${l ? `Improve it: ${rate(l + 1)}${l === 4 ? ', room for 3' : ''}` : 'Make it'}<small>${fmt(cost)} buttons. You have ${fmt(Math.floor(s.garden.buttons))}</small></button>` : '<p class="sub">It couldn’t be any nicer.</p>'}</section>${FRIENDS.filter(f => f.home === id).map(f => friendCard(s, f)).join('')}`;
}
function petOut(s: GameState, id: PetId): string {
  const homes = living(s), h = homes[id], p = pace(s, id, homes), good = HOMES.filter(x => x.likes.includes(id)), left = (1 - (s.garden.dug[id] ?? 0)) / p * 3600;
  return `<section class="outcard" data-k="${id}"><div class="banner">${body(s, id)}</div><h3>${esc(nameOf(s, id))}</h3><p class="lvx"><b>Level ${petLevel(s, id)}</b>${petLevel(s, id) < TOP ? ` <small>${xpLine(s, id)}</small>` : ''}</p>${petLevel(s, id) < TOP ? bar(levelPart(s, id)) : ''}
    <p>${h ? `Lives in ${HOME[h].title.replace('The', 'the')}.` : `Sleeps on the grass. ${list(good.map(x => x.title))} would suit it${good.some(x => homeLevel(s, x.id)) ? ', but there’s no room' : ''}.`}</p><p><b>${Math.round(XP_HOUR * p * 100)} XP</b> an hour, and something from the garden every ${fmtTime(Math.round(3600 / p))}. ${FIND_SAY[FINDS[id]]}</p><p class="sub">Back with something in ${fmtTime(Math.max(1, Math.ceil(left)))}.</p>
    <div class="acts"><button class="chip act" data-act="go:pets:pet:${bondOf(s, id)?.[0] ?? id}">${canSwap(s) ? 'Put it on the desk' : 'See what it can do'}</button></div></section>`;
}
function hunt(s: GameState): string {
  const p = hunting(s), need = huntNeed(s), rate = digging(s), left = rate ? (need - s.garden.hunt) / rate * 3600 : 0, when = rate ? `About ${fmtTime(Math.max(60, Math.ceil(left)))} to go` : 'Nobody’s out there to dig';
  if (!need) return `<section class="hunt" data-k="hunt"><h3>What they’re digging for</h3><p>Nothing at the moment. New plants come from two older ones, and the next needs a word you haven’t saved from a fire yet.</p></section>`;
  return `<section class="hunt" data-k="hunt"><h3>${p ? 'What they’re digging for' : 'Every plant is up'}</h3>${p ? `<p class="riddle">${esc(p.riddle!)}</p>` : `<p>Now they’re helping it all to bloom. Each time it does, every plant gets a fifth stronger.${s.garden.pressed ? ` It’s bloomed ${s.garden.pressed === 1 ? 'once' : `${s.garden.pressed} times`}.` : ''}</p>`}${bar(s.garden.hunt / need)}<small>${when}. Every pet in the garden helps.</small></section>`;
}
function border(s: GameState): string {
  const known = plantsKnown(s), rest = TIER_NAME.map((t, i) => ({ t, n: PLANTS.filter(p => p.tier === i).length, got: known.filter(p => p.tier === i).length }));
  return `${hunt(s)}<section data-k="gives"><h3>What it all does</h3><p class="sub">Saved words come up by themselves. Everything here stays, and helps for good.</p><ul class="gives">${gardenTotals(s).map(([g, v]) => `<li>${GIFT[g].rule(v)}</li>`).join('')}</ul></section>
    <section data-k="all"><h3>${known.length} of ${PLANTS.length} plants</h3><p class="sub">${rest.map(r => `${r.t}: ${r.got} of ${r.n}`).join(' · ')}</p><div class="herbs">${known.slice().reverse().map(p => `<div class="herb" data-k="${p.id}">${plantArt(p.id)}<div><b>${p.title}</b><p>${esc(p.say)}</p><small>${GIFT[p.gift].rule(shareOfPlant(s, p.id))}</small></div></div>`).join('')}</div></section>`;
}
function inks(s: GameState): string {
  const g = s.garden, next = nextInk(s), own = GENRE[s.genres.pick];
  return `<section data-k="ink">${gardenDefs}<h3>Ink</h3><p>Some pets bring ink. It pours by itself when you’re writing in its colour, and then everyone works ${INK_MATCH}× as fast. A drop lasts a minute.</p>${g.left > 0 ? `<p class="does">${inkName(g.on)} is pouring: ${inkMatches(s) ? INK_MATCH : INK}× for ${fmtTime(Math.ceil(g.left))}.</p>` : `<p class="sub">${s.phase !== 'writing' ? 'It’s waiting for the next library.' : next ? 'It’s about to pour.' : own ? `There’s no ${lc(inkName(own.id))} left for now.` : 'There isn’t any yet.'}</p>`}
    <div class="inkrow">${INK_IDS.map(i => `<div class="inkpot ${g.left > 0 && g.on === i ? 'on' : ''}" data-k="${i}">${bottle(GENRE[i].hue, Math.min(1, 0.06 + (g.ink[i] ?? 0) / 90))}<b>${INKS[i]}</b><small>${Math.floor(g.ink[i] ?? 0)} ${Math.floor(g.ink[i] ?? 0) === 1 ? 'drop' : 'drops'}</small></div>`).join('')}</div><p class="sub">With no kind of story chosen, the fullest bottle pours, and everyone’s ${INK}× as fast.</p></section>`;
}
const noteLine = (w: string, n: number) => w === 'ink' ? `${n} drops of ink` : w === 'light' ? `${fmt(n)} lamplight` : w === 'ash' ? 'some ash' : `${n} buttons`;
function notes(s: GameState): string {
  const g = s.garden, sit = sitters(s);
  return `<section data-k="notes"><h3>${fmt(Math.floor(g.buttons))} buttons</h3><p>Nobody knows whose they were. Every pet brings one each time it comes back, and some bring more. They buy homes, and make them nicer.</p>${g.notes.length ? `<h4>Lately</h4><ul class="lately">${g.notes.map((x, i) => `<li data-k="${i}">${PET[x.id] ? pet(x.id, stageOf(s, x.id)) : ''}<span>The ${lc(PET[x.id]?.title ?? 'somebody')} brought ${noteLine(x.what, x.n)}.</span></li>`).join('')}</ul>` : '<p class="sub">Nothing yet. They come back about once an hour.</p>'}${s.pets.eggs.length && sit > 1 ? `<p class="does">They’re taking turns sitting on the eggs, which warm ${x2(sit)} as fast.</p>` : ''}</section>`;
}

export const garden: Place = {
  art: yard, things: yardThings,
  panel: (s, _v, key, id) => key === 'home' && HOME[id as HomeId] ? ['slim', homeCard(s, id as HomeId)] : key === 'pet' && outside(s).includes(id as PetId) ? ['slim', petOut(s, id as PetId)] : key === 'beds' ? ['wide', border(s)] : key === 'ink' ? ['slim', inks(s)] : key === 'notes' ? ['slim', notes(s)] : null,
  x: (key, id, s) => { const h = key === 'home' ? id as HomeId : key === 'pet' ? living(s)[id as PetId] : undefined; return h ? STANDS[h]?.x ?? 0 : 0; },
};
/** Everything on one page, for a small screen. */
export function gardenTab(s: GameState): string {
  const who = shown(s);
  return `<div class="gardenroom">${notes(s)}${who.length ? `<section data-k="who"><h3>Who’s out here</h3><div class="outs">${who.map(id => petOut(s, id)).join('')}</div></section>` : `<p class="sub" data-k="none">${petsMet(s).length ? 'Everybody’s on the desk. The next pet you hatch will live here.' : 'Pets that aren’t on the desk will live here.'}</p>`}<section data-k="homes"><h3>Homes</h3><div class="outs">${HOMES.map(h => `<div data-k="${h.id}">${homeCard(s, h.id)}</div>`).join('')}</div></section>${inks(s)}${border(s)}</div>`;
}
/** What the desk shows: the ink you're writing in. */
export function gardenChips(s: GameState): string[] {
  const g = s.garden; if (!gardenOpen(s) || g.left <= 0) return [];
  return [`<span data-k="inked" data-tip="ink" class="chip gchip hot" style="--hue:${GENRE[g.on]?.hue}"><i></i>${GENRE[g.on] ? inkName(g.on) : 'Ink'}: ${inkMatches(s) ? INK_MATCH : INK}× for ${fmtTime(Math.ceil(g.left))}</span>`];
}
/** The plant on the sill is whichever came up last. */
export const sillPlant = (s: GameState) => plantsKnown(s).at(-1)?.id ?? null;
export const homeWaiting = (s: GameState) => gardenOpen(s) && HOMES.some(h => canHome(s, h.id) && !homeLevel(s, h.id));
