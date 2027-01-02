// The ink garden's own page: the beds, what's planted, the inks, and the plant book.
import { CROSS, GIFT, INKS, PLANT, PLANTS, TIER_NAME, crossKey, wrapRate, type Plant } from '../content/garden';
import { GENRE, GENRES } from '../content/genres';
import { nest } from '../core/pets';
import { DROPS, INK, INK_MATCH, POUR, WIDE, canGrow, canPour, canPress, coldEgg, crossed, gardenOpen, growTime, inkMatches, isDull, needOf, nextRow, plantsKnown, plotCount, pourSize, raisedNow, shareOfPlant, talks } from '../core/garden';
import { fmtTime } from '../core/num';
import type { GameState } from '../core/types';
import { bottle, gardenDefs, plantArt } from './gardenart';
import { esc } from './morph';
import type { View } from './views';

const does = (s: GameState, id: string) => GIFT[PLANT[id].gift].rule(shareOfPlant(s, id)), drops = (n: number) => `${n} ${n === 1 ? 'drop' : 'drops'}`;
export const inkName = (id: string) => `${INKS[id] ?? 'Black'} ink`;
const beside = (i: number, n: number) => [i % WIDE ? i - 1 : -1, (i + 1) % WIDE ? i + 1 : -1, i - WIDE, i + WIDE].filter(j => j >= 0 && j < n);

function beds(s: GameState, v: View): string {
  const g = s.garden, n = plotCount(s), live = talks(s);
  const cells = Array.from({ length: n }, (_, i) => {
    const p = g.plots[i], k = p && PLANT[p.id], need = p && k ? needOf(s, p) : 1, done = p ? Math.min(1, p.grown / need) : 0, sel = v.bed === i, moving = v.moving !== null && v.moving !== i;
    const threads = live.filter(t => t.a === i).map(t => `<i class="thread ${t.b === i + 1 ? 'across' : 'down'} ${t.dull ? 'dull' : ''}" style="--p:${((t.have / t.need) * 100).toFixed(0)}%"><b></b></i>`).join('');
    const label = k ? `${k.title}, ${p!.ready ? 'grown' : `${Math.floor(done * 100)}% grown`}` : 'An empty bed';
    return `<div class="bed" data-k="${i}"><button class="soil ${sel ? 'sel' : ''} ${p?.ready ? 'ready' : ''} ${k ? '' : 'bare'} ${moving ? 'target' : ''}" data-act="bed:${i}" aria-label="${esc(label)}" aria-pressed="${sel}">${k ? `${p!.ready ? '<span class="shine"></span>' : ''}${plantArt(p!.id, p!.ready ? 1 : Math.floor(done * 24) / 25)}` : '<span class="plus" aria-hidden="true">+</span>'}<span class="mound"></span></button>
      <small>${k ? (p!.ready ? esc(k.title) : fmtTime(Math.ceil(need - p!.grown))) : 'Plant a word'}</small>${threads}</div>`;
  }).join('');
  const more = nextRow(s);
  return `<div class="beds">${cells}</div>${more ? `<p class="sub rowmore">There’s another row under the weeds. Grow ${more - crossed(s)} more new ${more - crossed(s) === 1 ? 'plant' : 'plants'} to clear it.</p>` : ''}`;
}
function talkLine(s: GameState, i: number): string {
  const l = talks(s).filter(t => t.a === i || t.b === i); if (!l.length) return '';
  return l.map(t => { const o = PLANT[s.garden.plots[t.a === i ? t.b : t.a]!.id].title; return t.dull ? `<p class="sub">It’s got nothing to say to the ${esc(o.toLowerCase())}.</p>` : t.have > 180 || !t.have ? `<p class="talking">Something’s ${t.have > 180 ? 'coming up between it and' : 'starting between it and'} the ${esc(o.toLowerCase())}${t.have > 180 ? `. ${fmtTime(Math.ceil(t.need - t.have))} to go.` : '.'}</p>` : `<p class="talking">It’s getting to know the ${esc(o.toLowerCase())}. You’ll know in ${fmtTime(Math.max(1, Math.ceil(180 - t.have)))}.</p>`; }).join('');
}
function panel(s: GameState, v: View): string {
  const g = s.garden, n = plotCount(s), i = v.bed; if (i === null || i >= n) return '';
  const p = g.plots[i], k = p && PLANT[p.id];
  if (v.moving !== null) return '<div class="gpanel" data-k="move"><p><b>Where should it go?</b> Tap another bed. If there’s something in it, they’ll swap.</p><button class="chip act" data-act="moving:x">Leave it where it is</button></div>';
  if (k) return `<div class="gpanel" data-k="p${i}"><div class="gwho">${plantArt(p!.id)}<div><h4>${esc(k.title)}</h4><small>${TIER_NAME[k.tier]}</small><p>${esc(k.say)}</p></div></div>
    <p><b>While it stands here:</b> ${esc(does(s, k.id))}</p><p><b>If you pick it:</b> ${drops(DROPS[k.tier])} of ${inkName(k.ink).toLowerCase()}. It keeps its roots, and grows back in half the time.</p>${talkLine(s, i)}
    <div class="acts">${p!.ready ? `<button class="big" data-act="gpick:${i}" style="--hue:${GENRE[k.ink].hue}">Pick it</button>` : ''}${p!.ready && coldEgg(s) ? `<button class="chip act" data-act="tuck:${i}">Tuck it round ${nest(s).length > 1 ? 'an egg' : 'the egg'}: ${wrapRate(k.id)}× for ${fmtTime(k.minutes * 60)}</button>` : ''}<button class="chip act" data-act="moving:${i}">Move it</button><button class="chip act" data-act="gdig:${i}">Dig it up</button></div></div>`;
  const near = beside(i, n).map(j => g.plots[j]?.id).filter((x): x is string => !!x), list = plantsKnown(s);
  return `<div class="gpanel" data-k="e${i}"><h4>What goes here?</h4><p class="sub">You keep the word, so plant it as often as you like.</p><div class="seeds">${list.sort((a, b) => b.tier - a.tier).map(x => { const dull = near.some(y => isDull(s, x.id, y)), know = near.some(y => { const c = CROSS[crossKey(x.id, y)]; return c && g.known[c]; });
    return `<button data-k="${x.id}" data-act="gplant:${i}:${x.id}" class="seed ${dull ? 'dull' : ''}">${plantArt(x.id)}<b>${esc(x.title)}</b><small>${fmtTime(growTime(s, x.id))}${g.raised[x.id] ? '' : ', new'}</small>${dull ? '<small>Nothing to say to its neighbour</small>' : know ? '<small>You’ve seen what these make</small>' : ''}</button>`; }).join('')}</div></div>`;
}
function inks(s: GameState): string {
  const g = s.garden, on = g.left > 0 ? g.on : '';
  return `<section><h3 data-tip="ink">Ink</h3><p class="sub">${on ? `The library’s being written in ${inkName(on).toLowerCase()} for another ${fmtTime(Math.ceil(g.left))}. Everyone’s ${inkMatches(s) ? INK_MATCH : INK}× as fast.` : `Pour some and the whole library’s written in it. Everyone’s ${INK}× as fast, or ${INK_MATCH}× if it matches the kind of story you’re writing. A drop lasts a minute.`}</p>
  <div class="wells">${GENRES.map(x => { const n = Math.floor(g.ink[x.id] ?? 0), can = canPour(s, x.id), fits = s.phase === 'writing' && inkMatches(s, x.id); return `<button data-k="${x.id}" class="well ${on === x.id ? 'on' : ''} ${fits ? 'fits' : ''}" style="--hue:${x.hue}" data-act="pour:${x.id}" ${can ? '' : 'aria-disabled="true"'} aria-label="Pour ${inkName(x.id)}, ${drops(n)}">${bottle(x.hue, n ? Math.min(1, 0.12 + n / 60) : 0)}<b>${inkName(x.id)}</b><small>${n ? drops(n) : 'Empty'}</small>${can ? `<em>Pour ${pourSize(s, x.id)}</em>` : ''}</button>`; }).join('')}</div></section>`;
}
function bookOf(s: GameState): string {
  const g = s.garden, page = (x: Plant) => {
    if (g.known[x.id]) return `<article class="leafp" data-k="${x.id}">${plantArt(x.id)}<div><h4>${esc(x.title)}</h4><small>${TIER_NAME[x.tier]}. ${x.of!.map(o => esc(PLANT[o].title)).join(' and ')}</small><p>${esc(x.say)}</p><p class="what">${esc(does(s, x.id))}</p></div></article>`;
    const fair = x.of!.every(o => canGrow(s, o));
    return `<article class="leafp blank ${fair ? 'fair' : ''}" data-k="${x.id}"><div><p class="riddle">${fair ? esc(x.riddle!) : 'This page is still blank.'}</p><small>${fair ? 'You’ve got both of these' : x.tier ? 'You haven’t met both of these yet' : ''}</small></div></article>`;
  };
  const list = PLANTS.filter(p => p.of), rank = (x: Plant) => (g.known[x.id] ? 1 : x.of!.every(o => canGrow(s, o)) ? 0 : 2);
  const open = [...list].sort((a, b) => rank(a) - rank(b)), blank = open.filter(x => rank(x) === 2).length;
  return `<section><h3 data-tip="plantbook">The plant book</h3><p class="sub">${crossed(s)} of ${list.length} pages filled. Each riddle’s about two plants. Let them grow side by side, and you’ll know in three minutes whether they’ve got anything to say to each other.</p><div class="leaves">${open.filter(x => rank(x) < 2).map(page).join('')}</div>${blank ? `<p class="sub">${blank} ${blank === 1 ? 'page is' : 'pages are'} still blank. They’ll fill with riddles as you find more words and plants.</p>` : ''}</section>`;
}
export function gardenTab(s: GameState, v: View): string {
  const g = s.garden, n = raisedNow(s);
  return `${gardenDefs}<div class="gardenroom"><section><h3 data-tip="garden">The ink garden</h3><p class="sub">Burnt words grow. ${s.garden.plots.some(Boolean) ? 'Leave a plant standing for what it does, or pick it for ink.' : 'Tap a bed to plant your first.'}</p>${beds(s, v)}${panel(s, v)}</section>
  ${inks(s)}${bookOf(s)}
  <section class="pressing"><h3 data-tip="pressing">Press the garden</h3><p class="sub">When you’ve grown all ${PLANTS.length} plants, you can press them in a book and start the beds afresh. You keep every discovery and all your ink, and everything in the garden is stronger for good.${g.pressed ? ` You’ve pressed it ${g.pressed === 1 ? 'once' : `${g.pressed} times`}.` : ''}</p><span class="bar"><i style="width:${((n / PLANTS.length) * 100).toFixed(1)}%"></i></span><div class="acts"><small>${n} of ${PLANTS.length} grown${g.pressed ? ' since the last time' : ''}</small>${canPress(s) ? '<button class="big" data-act="gpress">Press the garden</button>' : ''}</div></section></div>`;
}
export const pressDialog = () => `<h2>Press the garden?</h2><p>The beds are cleared, and every plant goes between two pages.</p><p>You keep every plant you’ve found, and your ink. From now on, plants give a fifth more and grow quicker.</p><div class="acts"><button class="big" data-act="gpressyes">Press it</button><button class="link" data-act="cancel">Leave it growing</button></div>`;
/** What the desk shows: the ink you're writing in, ink you could pour, and plants that are ready. */
export function gardenChips(s: GameState): string[] {
  if (!gardenOpen(s)) return [];
  const g = s.garden, out: string[] = [];
  if (g.left > 0) out.push(`<span data-k="inked" data-tip="ink" class="chip gchip hot" style="--hue:${GENRE[g.on]?.hue}"><i></i>${GENRE[g.on] ? inkName(g.on) : 'Ink'}: ${inkMatches(s) ? INK_MATCH : INK}× for ${fmtTime(Math.ceil(g.left))}</span>`);
  else if (s.phase === 'writing') { const l = GENRES.filter(x => pourSize(s, x.id) > 0).sort((a, b) => Number(inkMatches(s, b.id)) - Number(inkMatches(s, a.id)) || g.ink[b.id] - g.ink[a.id])[0]; if (l && (inkMatches(s, l.id) || pourSize(s, l.id) >= POUR)) out.push(`<button data-k="pour" class="chip act gchip" style="--hue:${l.hue}" data-act="pour:${l.id}"><i></i>Pour ${inkName(l.id).toLowerCase()}: ${inkMatches(s, l.id) ? INK_MATCH : INK}× for ${pourSize(s, l.id)}m</button>`); }
  if (!g.plots.slice(0, plotCount(s)).some(Boolean)) out.push('<button data-k="garden" class="chip act hot" data-act="go:garden">The garden’s empty</button>');
  return out;
}
