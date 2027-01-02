// Every screen is a plain function from the game to HTML. `data-act` names what a tap does.
import { CLUES } from '../content/clues';
import { ENDING, ENDINGS } from '../content/endings';
import { PAIR, PAIRS, pairKey } from '../content/pairs';
import { STORIES } from '../content/stories';
import { seats } from '../core/pets';
import { BRANCHES, TREE } from '../content/tree';
import { OIL_MAX, affordable, canClose, canHire, canHireKind, canMoveCandle, helperShown, nextMilestone, pressesForYou, price, realRates, recruitNeed, thickness, worth } from '../core/engine';
import { PERSON } from '../content/people';
import { reopens } from '../core/people';
import { nextUp, nudge, secondsToBook, SIZES } from '../core/goals';
import { fmt, fmtTime } from '../core/num';
import { MAX_EDITION, bindShare, rulesOf, specialOf, strengthIn, storyStrength } from '../core/rules';
import { bindingOpen, burnNeed, canBurn, canBuy, fireAsh, keepNeed, keepable, ownedIds, pairBlock, shelved } from '../core/shelves';
import { pagesSection } from './pages';
import { place } from '../core/rail';
import { skyline } from './railart';
import { townNews } from './town';
import { flameLine, lunchChip, perch } from './pets';
import { carried, catNap, deskNews } from './train';
import { READERS } from '../content/readers';
import { forgetOmen, shelvesLater } from './rooms';
import { HELPERS } from '../core/state';
import { HELPER_IDS, STAGES, type GameState, type HelperId, type Stage } from '../core/types';
import { STAGE_ART, cover } from './art';
import { CANDLE } from './deskart';
import { headed } from './deskroom';
import { ICON } from './icons';
import { esc } from './morph';
import { litLine } from './tips';
import { floorChip } from './below';
import { gardenChips } from './garden';
import { managerStrip } from './managers';
import { genreChip, genreSection } from './genres';
import { GENRE } from '../content/genres';

export interface View { tab: string; bulk: 1 | 10 | 'max'; picked: string | null; open: string | null; person: string | null; plot: number | null; seating: string | null; test: boolean; speed: number; /** The desk is drawn as a room, and this is what's open beside it. */ room: boolean; peek: string | null; /** What's open beside the other rooms. */ look: string | null }
const STAGE_NAME: Record<Stage, string> = { letters: 'Letters', words: 'Words', pages: 'Pages', books: 'Books' };
const HELPER_OF = Object.fromEntries(HELPER_IDS.map(h => [HELPERS[h].stage, h])) as Record<Stage, HelperId>;
const bar = (p: number, cls = '') => `<span class="bar ${cls}"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;

// ---------- desk ----------
export function rows(s: GameState, v: View): string {
  const q = realRates(s), d = s.desk, r = rulesOf(s), R = s.stats.reveal, n0 = pressesForYou(s, r), writer = r.noStaff ? undefined : s.characters.jobs.writing;
  const count: Record<Stage, string> = { letters: fmt(d.letters), words: fmt(d.words), pages: fmt(d.pages), books: fmt(d.books) };
  const rate: Record<Stage, string> = { letters: `${fmt(q.letters, 1)}/s`, words: `${fmt(q.words, 1)}/s`, pages: `${fmt(q.pages, 2)}/s`, books: r.manual ? (v.room ? 'you close it' : 'the next closes when you say') : `next ${v.room && (d.candle === 'books' || d.wander === 'books') ? '' : 'in '}${fmtTime(secondsToBook(s))}` };
  return STAGES.map(st => {
    const id = HELPER_OF[st], h = HELPERS[id];
    if (!(st === 'letters' ? R.quill : helperShown(s, id) || (st === 'words' && R.words) || (st === 'books' && d.books > 0) || (st === 'pages' && R.candle))) return '';
    const lit = d.candle === st, wand = d.wander === st, glow = (d.glow[st] ?? 0) > 0;
    const n = v.bulk === 'max' ? Math.max(1, affordable(s, id)) : v.bulk;
    const have = d.helpers[id], can = canHire(s, id, n), ms = nextMilestone(have);
    const hire = !helperShown(s, id) ? '' : !canHireKind(s, id)
      ? '<span class="hire none">One kind only</span>'
      : `<button class="hire" data-act="hire:${id}" ${can ? '' : 'aria-disabled="true"'} aria-label="Hire ${n} ${n > 1 ? h.plural : h.title}, ${fmt(price(s, id, n))} words">
          <span class="hi">${ICON[id]}</span><span class="ht"><b>${n > 1 ? `${n} ${h.plural.toLowerCase()}` : h.title}</b><small>${fmt(price(s, id, n))} words</small></span><span class="hn">${have}</span>
          ${bar((have % 10) / 10, 'ten')}</button>`;
    const fixed = r.fixed && d.placed;
    const sock = !R.candle ? '' : `<button class="sock ${lit ? 'on' : ''} ${wand ? 'on wander' : ''} ${glow ? 'glow' : ''} ${v.room && headed(s, id) ? 'beside' : ''}" data-act="candle:${st}" ${!canMoveCandle(s) && !canMoveCandle(s, 'wander') ? 'aria-disabled="true"' : ''} aria-pressed="${lit || wand}" aria-label="${lit ? (fixed ? 'Candle stays on' : 'Snuff the candle on') : 'Move the candle to'} ${STAGE_NAME[st]}">${v.room ? CANDLE : ICON.candle}</button>`;
    return `<div class="row ${lit || wand ? 'lit' : ''} ${glow ? 'glow' : ''} ${!d.candle && !d.wander && r.dark ? 'inkdark' : ''}" data-k="${st}">${sock}<div class="what"><b>${STAGE_ART[st]}${STAGE_NAME[st]}</b><span class="num">${count[st]}</span><small>${v.room ? `<span>${rate[st]}</span>${lit || wand ? litLine(s, st, true) : ''}` : rate[st]}${st === 'letters' && n0 && !r.blind ? `<em class="by">${fmt(q.press.times(n0), 1)} from ${writer ? `${esc(PERSON[writer].name.split(' ')[0])}’s` : 'the'} ${fmt(n0, 1)} presses a second</em>` : ''}${(lit || wand) && !v.room ? litLine(s, st) : ''}</small></div>${hire}</div>${have && !canHire(s, id) && ms - have === 1 ? '' : ''}`;
  }).join('');
}
export function bulkBar(s: GameState, v: View): string {
  if (s.desk.helpers.quill < 10 && !s.stats.reveal.shelves) return '';
  return `<div class="underdesk">${managerStrip(s)}<div class="bulk" role="group" aria-label="How many to hire">${([1, 10, 'max'] as const).map(b => `<button data-act="bulk:${b}" aria-pressed="${v.bulk === b}">${b === 'max' ? 'Most' : `×${b}`}</button>`).join('')}</div></div>`;
}
const closeWords = (s: GameState) => [canClose(s) ? '' : 'aria-disabled="true"', `${fmt(worth(s))} ash at ${fmt(thickness(s), 1)}×`];
/** In the room this is the book's own button, under the page. */
export const closeRibbon = (s: GameState) => { if (!rulesOf(s).manual) return ''; const [no, what] = closeWords(s); return `<button data-k="close" class="chip closer" data-act="close" ${no}><b>Close the book</b><small>${what}</small></button>`; };
export function extras(s: GameState, v: View): string {
  const r = rulesOf(s), d = s.desk, out: string[] = [lunchChip(s)];
  if (townNews(s)) out.push('<button data-k="town" class="chip act hot" data-act="go:town">The town has unfolded</button>');
  out.push(...floorChip(s), ...deskNews(s), ...genreChip(s), ...gardenChips(s));
  if (d.vocab > 0.5) out.push(`<span data-k="vocab" class="chip">Vocabulary ×${r.blind ? '▒▒' : ((1 + d.vocab) ** 0.35).toFixed(2)}</span>`);
  if (r.manual && !v.room) { const [no, what] = closeWords(s); out.push(`<button data-k="close" class="chip act" data-act="close" ${no}>Close the book: ${what} length</button>`); }
  if (r.lamp) out.push(`<button data-k="lamp" class="chip act ${d.lampOn ? 'hot' : ''}" data-act="lamp" ${s.shelves.oil > 0 ? '' : 'aria-disabled="true"'}>${d.lampOn ? 'Put the lamp out' : 'Light the lamp'}: ${fmtTime(s.shelves.oil)} of oil${s.shelves.oil >= OIL_MAX ? ', full' : ''}</button>`);
  if (r.sprintFor) { const left = r.sprintFor + d.sprintExtra - d.clock; out.push(`<span data-k="rush" class="chip ${left > 0 ? 'hot' : ''}">${left > 0 ? `The rush lasts ${fmtTime(left)}` : 'The rush is over'}</span>`); }
  if (r.still) out.push(`<span data-k="still" class="chip ${d.still >= r.stillDelay ? 'hot' : ''}">${d.still >= r.stillDelay ? 'Keeping still. They’re faster.' : `Still in ${Math.ceil(r.stillDelay - d.still)}s`}</span>`);
  if (r.recruit && d.kinds) out.push(`<span data-k="recruit" class="chip">Next recruit: ${d.recruitCount} of ${recruitNeed(s)} presses</span>`);
  return out.join('');
}
export function burnBar(s: GameState): string {
  if (!s.stats.reveal.burn) return '';
  const need = burnNeed(s), ok = canBurn(s), ash = s.desk.ash.floor();
  const keep = s.shelves.burns ? keepNeed(s) : need, fresh = keepable(s).some(k => k.fresh);
  const fl = flameLine(s), note = ok && fl ? fl.short : !ok && s.desk.books < need ? `${s.desk.books} of ${need} ${need === 1 ? 'book' : 'books'}` : `${fmt(ash)} ash${fresh && s.desk.books < keep ? `. ${keep} books would save a story` : ''}`;
  return `<button class="burn ${fl ? 'odd' : ''}" ${fl ? `style="--turn:${fl.turn}deg"` : ''} data-act="burn" ${ok ? '' : 'aria-disabled="true"'}>${ICON.flame}<span><b>Burn the library</b><small>${note}</small></span></button>`;
}
/** What you can see out of the window, over the top of the shelf. */
const outlook = (s: GameState) => { const p = place(s).id; return p === 'street' ? '' : `<div class="outlook" data-k="${p}" aria-hidden="true">${skyline(p, false)}${skyline(p, true)}</div>`; };
export function spines(s: GameState, v: View): string {
  const n = s.desk.books, show = Math.min(n, 26);
  const view = v.room ? '' : outlook(s), who = v.room ? perch(s, 'peek:pets', true) : perch(s);
  if (!n) return (v.room ? '<div class="spines"></div>' : view) + who;
  const g = [s.genres.pick, s.genres.second].map(x => GENRE[x]?.hue).filter(Boolean), dye = (i: number) => (g.length ? `color-mix(in srgb, ${g[i % g.length]} 62%, ${hue[(i * 5) % 8]})` : hue[(i * 5) % 8]);
  const hue = ['#8a2f20', '#a26a25', '#2f5f4e', '#6b3a60', '#33598a', '#70682c', '#a84e2e', '#454a78'];
  return `${view}<div class="spines" style="--pets:${seats(s).length}" aria-label="${n} books in this library">${Array.from({ length: show }, (_, k) => { const i = n - show + k; return `<i data-k="${i}" class="v${(i * 7) % 4}" style="--n:${k};height:${62 + ((i * 37) % 34)}%;width:${11 + Math.min(16, i)}px;background:${dye(i)}"></i>`; }).join('')}</div>${who}`;
}
/** What to open when you follow a goal to its room. */
export function lookFor(g: { id: string; tab: string }): string {
  const [k, a = ''] = g.id.split('-'); if (k === 'ending') return `:shelf:${a}`; if (['seat', 'told'].includes(k)) return '';
  const to = ({ node: 'ash', branch: 'ash', deep: 'ash', genre: 'genres', together: 'genres', page: 'pages', pages: 'pages', words: 'pages', pairs: 'pairs', set: 'ash', forget: 'forget', unwrite: 'unwrite', memory: 'memories', whisper: 'whispers', last: 'last', egg: 'eggs', plants: 'beds', bloom: 'beds', floor: 'floor', author: 'authority' } as Record<string, string>)[k];
  return to ? `:${to}` : ['scene', 'level'].includes(k) ? `:who:${a}` : k === 'grow' ? `:pet:${a}` : k === 'home' ? `:home:${a}` : '';
}
export function nextPanel(s: GameState, v: View): string {
  if (!s.stats.reveal.next) return '';
  const g = nextUp(s, v.tab), tip = nudge(s);
  return `<h2>Next up</h2><ul>${g.map(x => `<li data-k="${x.size}"><button class="goal ${x.title.length > 31 ? 'wordy' : ''}" data-act="go:${x.tab}${lookFor(x)}"><small>${SIZES.find(z => z.id === x.size)!.title}</small><b>${esc(x.title)}</b>${x.detail ? `<em>${esc(x.detail)}</em>` : ''}${bar(x.progress)}</button><button class="pin" data-act="pin:${x.size}:${x.id}" aria-pressed="${x.pinned}" aria-label="${x.pinned ? 'Unpin' : 'Pin'} ${esc(x.title)}">${ICON.pin}</button></li>`).join('')}</ul>${tip ? `<p class="nudge">${esc(tip)}</p>` : ''}`;
}

// ---------- shelves ----------
export const stars = (e: number) => `<span class="ed" aria-label="Edition ${e} of ${MAX_EDITION}">${'●'.repeat(e)}${'○'.repeat(MAX_EDITION - e)}</span>`;
/** When you pick up a story that belongs with another of yours, three of them tilt, and one of those is right. */
export function leaners(s: GameState, id: string | null): string[] {
  if (!id || !s.stats.reveal.binding) return [];
  const mine = Object.keys(s.shelves.owned).filter(x => x !== id && ENDING[x]), to = PAIRS.filter(p => p.of.includes(id) && !(p.id in s.shelves.pairs)).map(p => p.of[p.of[0] === id ? 1 : 0]).find(x => mine.includes(x));
  if (!to) return [];
  const mix = (x: string) => [...(id + x)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
  return [to, ...mine.filter(x => x !== to && !s.shelves.tried[pairKey(id, x)]).sort((a, b) => mix(a) - mix(b)).slice(0, 2)];
}
export function leanLine(s: GameState, id: string | null, tilt: string[]): string {
  if (!id) { const n = PAIRS.filter(p => !(p.id in s.shelves.pairs) && p.of.every(x => s.shelves.owned[x])).length; return n ? `<p class="lean">${n === 1 ? 'Two of your stories belong' : `${n} pairs of your stories belong`} together, and you haven’t found ${n === 1 ? 'them' : 'them all'} yet. ${s.shelves.slots.some(x => !x) ? 'Fill the shelf first, then choose' : 'Choose'} a story below and watch which others lean.</p>` : ''; }
  const name = esc(ENDING[id]?.title ?? ''); return `<p class="lean">${tilt.length > 1 ? `“${name}” belongs with one of the ${tilt.length} stories that are leaning.` : tilt.length ? `“${name}” belongs with the one that’s leaning.` : `“${name}” has nobody waiting for it among the stories you own.`}</p>`;
}
/** One press puts a pair you've found on the shelf, or takes it down again. */
function pairButton(s: GameState, id: string): string {
  const no = pairBlock(s, id), free = s.phase === 'shelving';
  if (no === 'up') return `<div class="pairact"><small class="on">On the shelf</small>${free ? `<button class="link" data-act="unpair:${id}">Take both down</button>` : ''}</div>`;
  if (no === 'missing') return '';
  const taken = no === 'bound' ? PAIR[id].of.find(x => s.shelves.slots.some(v => v?.b && (v.a === x || v.b === x))) : '';
  const why = no === 'writing' ? 'After the next fire.' : no === 'full' ? 'The shelf’s full. Take something down first.' : taken ? `“${esc(ENDING[taken].title)}” is bound to another story.` : '';
  return `<div class="pairact"><button class="chip act addpair" data-act="pairup:${id}" ${no ? 'aria-disabled="true"' : ''}><b>+</b> Put on the shelf</button>${why ? `<small>${why}</small>` : ''}</div>`;
}
export function shelfSlots(s: GameState, v: View): string[] {
  const sh = s.shelves, free = s.phase === 'shelving', bind = bindingOpen(s);
  return sh.slots.map((x, i) => {
    const sp = x && specialOf(x);
    if (!x) return `<button class="slot empty" data-k="s${i}" data-act="slot:${i}" ${free && v.picked ? '' : 'aria-disabled="true"'}><span>${free ? (v.picked ? 'Put it here' : 'Choose a story below') : 'Empty until the next fire'}</span></button>`;
    return `<div class="slot ${x.b ? 'bound' : ''} ${sp ? 'special' : ''}" data-k="s${i}">${catNap(s, i)}<div class="stand">${[x.a, x.b].filter(Boolean).map(id => cover(id!, sh.owned[id!]?.edition ?? 1)).join('')}</div>
      ${sp ? `<h4>${esc(sp.title)}</h4>` : x.b ? '<h4>Bound together</h4>' : ''}
      ${[x.a, x.b].filter(Boolean).map(id => ENDING[id!] ? `<p data-k="${id}"><b>${esc(ENDING[id!].title)}</b><span>${esc(ENDING[id!].rule(strengthIn(s, x, id!)))}</span>${free ? ` <button class="link" data-act="take:${id}">Take down</button>` : ''}</p>` : `<p>A book this version can’t read yet.</p>`).join('')}
      ${sp ? `<p class="extra">${esc(sp.rule)}</p>` : x.b ? `<p class="extra">Ordinary binding: ${bindShare(s) < 1 ? `each rule at ${Math.round(bindShare(s) * 100)}%` : 'each rule at full strength'}.</p>` : ''}
      ${free && v.picked && !x.b && bind ? `<button class="chip act" data-act="slot:${i}">Bind them${sh.tried[pairKey(x.a, v.picked)] ? ' again' : ''}</button>` : ''}</div>`;
  });
}
export function storyCard(s: GameState, v: View, id: string, tilt: string[] = []): string {
  const sh = s.shelves, free = s.phase === 'shelving', on = shelved(s);

    const e = ENDING[id], st = STORIES[id], o = sh.owned[id], opened = v.open === id, placed = on.includes(id);
    return `<article class="card ${placed ? 'placed' : ''} ${v.picked === id ? 'picked' : ''} ${tilt.includes(id) ? 'tilt' : ''}" data-k="${id}">${cover(id, o.edition)}${id in s.readers.notes ? '<i class="ribbon"></i>' : ''}
      <header><h4>${esc(e.title)}</h4>${stars(o.edition)}</header><p>${esc(e.rule(storyStrength(s, id)))}</p>
      ${opened ? `<blockquote>${esc(st.body)} <b>${esc(st.end)}</b></blockquote>${id in s.readers.notes && READERS[id] ? `<p class="margin"><span>${esc(READERS[id].note)}</span><small>${esc(READERS[id].who)}. The story is a tenth stronger for it.</small></p>` : ''}` : ''}
      <footer>${free && !placed ? `<button class="chip act" data-act="pick:${id}" aria-pressed="${v.picked === id}">${v.picked === id ? 'Put back' : 'Choose'}</button>` : placed ? '<small>On the shelf</small>' : ''}<button class="link" data-act="read:${id}">${opened ? 'Close' : 'Read it'}</button></footer></article>`;
}
export type ShelfPart = 'begin' | 'genres' | 'shelf' | 'pages' | 'carried' | 'stories' | 'lost' | 'ash' | 'pairs' | 'scraps' | 'later' | 'forget';
/** Every part of the Shelves, by name. */
export function shelfParts(s: GameState, v: View): Record<ShelfPart, string> {
  const tilt = s.phase === 'shelving' ? leaners(s, v.picked) : [];
  const sh = s.shelves, free = s.phase === 'shelving', own = ownedIds(s).filter(id => ENDING[id]), bind = bindingOpen(s);
  const slots = shelfSlots(s, v).join(''), card = (id: string) => storyCard(s, v, id, tilt);
  const unknown = ENDINGS.filter(e => !sh.owned[e.id] && (s.story.seen[e.id] ?? 0) > 0);
  const lost = unknown.map(e => {
    const wait = sh.pile.includes(e.id) || s.desk.found.includes(e.id), n = s.story.seen[e.id] ?? 0;
    return `<li data-k="${e.id}">${cover(e.id, 1, 'ghost')}<b>${esc(e.title)}</b> <span>${wait ? `Its ending is waiting in the Scorched Pile. Burn a library of ${keepNeed(s)} books to save it.` : n >= 3 ? esc(e.hint) + (n >= 7 ? ` <em>${esc(e.how)}</em>` : '') : 'Still missing its last lines.'}</span></li>`;
  }).join('');
  const found = PAIRS.filter(p => p.id in sh.pairs);
  return {
    begin: free ? `<div class="begin"><p><b>The library is ash.</b> Arrange the shelf, spend what you like, then start again.</p><button class="big" data-act="begin">${s.below.next ? `Begin on floor ${s.below.done + 1}` : 'Begin a new library'}</button></div>` : '',
    genres: genreSection(s),
    shelf: `<section><h3 data-tip="shelf">The shelf</h3><p class="sub">${free ? 'Changes stay until the next fire.' : 'These rules hold until you burn this library.'}${bind ? ' Two stories can be bound into one place. Some belong together.' : ''}</p>${bind && free ? leanLine(s, v.picked, tilt) : ''}<div class="slots">${slots}</div></section>`,
    pages: pagesSection(s, v), carried: carried(s, v),
    stories: `<h3>Stories you saved</h3><div class="cards">${own.map(card).join('')}</div>`,
    lost: lost ? `<h3>Stories without endings</h3><ul class="lost">${lost}</ul>` : '',
    ash: ashTree(s),
    pairs: found.length ? `<section><h3 data-tip="binding">Special pairs</h3>${free ? '<p class="sub">The + puts both stories on the shelf together.</p>' : ''}<div class="cards">${found.map(p => `<article class="card pairc" data-k="${p.id}"><div class="stand">${p.of.map(i => cover(i, sh.owned[i]?.edition ?? 1)).join('')}</div><header><h4>${esc(p.title)}</h4></header><p class="sub">${p.of.map(i => esc(ENDING[i].title)).join(' + ')}</p><p>${esc(p.rule)}</p>${pairButton(s, p.id)}<blockquote>${esc(PAIR[p.id].tale)}</blockquote></article>`).join('')}</div></section>` : '',
    scraps: s.story.clues.length ? `<section><h3>Scraps that wouldn’t burn</h3><div class="clues">${CLUES.filter(c => s.story.clues.includes(c.id)).map(c => `<figure data-k="${c.id}"><figcaption>${esc(c.title)}</figcaption><p>${esc(c.text)}</p></figure>`).join('')}</div></section>` : '',
    later: shelvesLater(s), forget: sh.burns >= 2 ? forgetOmen(s) : '',
  };
}
export function shelvesTab(s: GameState, v: View): string {
  const p = shelfParts(s, v);
  return `${p.begin}
  ${p.genres}
  ${p.shelf}
  ${p.pages}
  ${p.carried}
  <section>${p.stories}${p.lost}</section>
  ${p.ash}
  ${p.pairs}
  ${p.scraps}
  ${p.later}
  ${p.forget}`;
}
function ashTree(s: GameState): string {
  const sh = s.shelves;
  return `<section><h3 data-tip="ash">Ash <span class="money">${fmt(sh.ash)}</span></h3><p class="sub">What the fire teaches you.${s.phase === 'shelving' ? ' <button class="link" data-act="refund">Take all the ash back</button>' : ''}</p>
  <div class="tree">${BRANCHES.map(b => `<div class="branch" data-k="${b.id}"><h4>${b.title}</h4><small>${b.text}</small>${TREE.filter(n => n.branch === b.id).map(n => {
    const got = sh.tree[n.id], open = !n.needs || sh.tree[n.needs];
    if (!got && !open) { const i = TREE.filter(t => t.branch === b.id).indexOf(n), prev = TREE.filter(t => t.branch === b.id)[i - 1]; if (!(prev && (!prev.needs || sh.tree[prev.needs]))) return ''; }
    return `<button class="node ${got ? 'got' : ''}" data-k="${n.id}" data-act="node:${n.id}" ${canBuy(s, n.id) ? '' : 'aria-disabled="true"'}><b>${esc(n.title)}</b><span>${esc(n.text)}</span>${got ? '' : `<small>${fmt(n.cost)} ash</small>`}</button>`;
  }).join('')}</div>`).join('')}</div></section>`;
}

// ---------- the fire's question ----------
export function burnDialog(s: GameState, choice: string | null, half = false): string {
  const opts = keepable(s), any = opts.some(o => o.ok), fresh = opts.some(o => o.fresh);
  return `<h2>${half ? 'Burn half of it?' : any ? 'You can carry one story out' : 'Let it burn?'}</h2>
  <p class="sub">${any ? (fresh ? 'Its ending becomes a rule in every library you put it in. The others will wait in the Scorched Pile.' : 'Nothing new this time, so one you own can gain an edition and grow stronger.') : fresh ? `This library is too small to save a story whole (${keepNeed(s)} books needed). New endings will wait in the Scorched Pile.` : 'Nothing to carry out this time. You will still have the ash.'}</p>
  ${!half && flameLine(s) ? `<p class="flameline" style="--turn:${flameLine(s)!.turn}deg"><i></i>${esc(flameLine(s)!.text)}</p>` : ''}
  <div class="cards">${opts.filter(o => o.ok || (o.fresh && !any)).map(o => { const e = ENDING[o.id], st = STORIES[o.id]; return `<button class="card keep" data-k="${o.id}" data-act="keep:${o.id}" ${o.ok ? '' : 'aria-disabled="true"'} aria-pressed="${choice === o.id}">${cover(o.id, o.edition)}<h4>${esc(e.title)}</h4>${o.fresh ? `<blockquote>. . . ${esc(st.end)}</blockquote>` : stars(o.edition)}<p>${esc(e.rule(storyStrength(s, o.id, o.edition)))}</p></button>`; }).join('')}</div>
  <div class="acts"><button class="link" data-act="cancel">Not yet</button>${!half && reopens(s) ? `<button class="link" data-act="ignite:stop" ${any && !choice ? 'aria-disabled="true"' : ''}>Burn it, and stop at the shelves</button>` : ''}<button class="big fire-go" data-act="${half ? 'halfgo' : 'ignite'}" ${any && !choice ? 'aria-disabled="true"' : ''}>${half ? 'Burn half, for' : 'Burn it all, for'} ${fmt(fireAsh(s).floor())} ash</button></div>${!half && reopens(s) ? `<p class="sub">${esc(PERSON[s.characters.jobs.shelves!].name)} will put your shelf back and open the next library straight away.</p>` : ''}`;
}
