import { wentDown } from '../core/below';
import { written } from '../core/engine';
// The later rooms: Characters, the Forbidden Wing and The Author.
import { AUTHOR_TREE, CLAUSE } from '../content/author';
import { ENDING } from '../content/endings';
import { MEMORY_BRANCHES, MEMORY_TREE, WING_BRANCHES, WING_TREE, type LaterNode } from '../content/latertrees';
import { JOBS, PEOPLE, PERSON } from '../content/people';
import { MANAGERS } from '../content/managers';
import { SETS } from '../content/sets';
import { fmt, fmtTime, type Num } from '../core/num';
import { feelingsAt, jobOpen, lessons, levelCost, offers, sceneNeed, skill, FIRE_STEP, burnsAt, fireSet } from '../core/people';
import { rulesOf } from '../core/rules';
import { authorCost, authorityFor, canBuyLater, clauseRoom, clausesOpen, cursesOpen, decreePoints, decreeProblem, decreeTarget, deepCost, deepOpen, forgetReady, forgetSigns, hasLater, lastReady, lastSigns, lecterns, memoryGain, unwriteReady, unwriteSigns, whisperGain, type Sign } from '../core/resets';
import { STAGES, type GameState } from '../core/types';
import { cover, portrait } from './art';
import { esc } from './morph';
import { person } from './people';
import type { View } from './views';

const bar = (p: number) => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;
const off = (no: boolean) => (no ? 'aria-disabled="true"' : '');
const times = (n: number) => `×${n < 10 ? n.toFixed(2).replace(/0$/, '') : Math.round(n)}`;

export function omen(title: string, sub: string, signs: Sign[], button = ''): string {
  return `<section class="omen"><h3>${esc(title)}</h3><p class="sub">${esc(sub)}</p><ul class="signs">${signs.map((g, i) => `<li data-k="g${i}" class="${g.have >= g.need ? 'ok' : ''}"><span>${esc(g.text)}</span>${bar(g.have / g.need)}<small>${fmt(g.have)} / ${fmt(g.need)}</small></li>`).join('')}</ul>${button}</section>`;
}
export function forgetOmen(s: GameState): string {
  const ok = forgetReady(s);
  if (s.author.ended) return '';
  return omen(ok ? 'The library is ready to forget' : s.characters.forgets ? 'Forget again' : 'Something is stirring under the ash', s.rail.trips ? 'It wakes when any four of these are true. The longer it waits, the less it asks for.' : 'It wakes when any three of these are true.', forgetSigns(s),
    ok ? `<button class="big wake" data-act="forgetask">Forget, for ${memoryGain(s)} memories</button>` : '');
}
function tree(s: GameState, title: string, money: Num, unit: string, sub: string, branches: typeof MEMORY_BRANCHES, nodes: LaterNode[]): string {
  return `<section><h3 data-tip="${title.toLowerCase()}">${title} <span class="money">${fmt(money)}</span></h3><p class="sub">${sub}</p><div class="tree">${branches.map(b => `<div class="branch" data-k="${b.id}"><h4>${b.title}</h4><small>${b.text}</small>${nodes.filter(n => n.branch === b.id).map((n, i, all) => {
    const got = hasLater(s, n.id);
    if (!got && i > 1 && !hasLater(s, all[i - 2].id)) return ''; // show only the next two
    return `<button class="node ${got ? 'got' : ''}" data-k="${n.id}" data-act="later:${n.id}" ${off(!canBuyLater(s, n.id))}><b>${esc(n.title)}</b><span>${esc(n.text)}</span>${got ? '' : `<small>${n.cost} ${unit}</small>`}</button>`;
  }).join('')}</div>`).join('')}</div></section>`;
}
/** Endless ash upgrade and story sets, shown on the Shelves tab from the first Forget. */
export const shelvesLater = (s: GameState) => embers(s) + setsPart(s);
export function embers(s: GameState): string {
  if (!deepOpen(s)) return '';
  return `<section><h3 data-tip="deep">Bank the embers</h3><p class="sub">There’s no end to this one. Each time, everyone works 40% faster and every book leaves a quarter more ash, until the next Forget.</p><button class="node wide" data-act="deep" ${off(s.shelves.ash.lt(deepCost(s)))}><b>Bank them ${s.shelves.deep ? 'again' : 'once'}</b><span>Banked ${s.shelves.deep} ${s.shelves.deep === 1 ? 'time' : 'times'}</span><small>${fmt(deepCost(s))} ash</small></button></section>`;
}
export function setsPart(s: GameState): string {
  if (!deepOpen(s)) return '';
  const own = s.shelves.owned;
  return `<section><h3>Story sets</h3><p class="sub">Bring every story in a set to its second edition and it pays you back for good.</p><div class="sets">${SETS.map(x => { const n = x.of.filter(i => (own[i]?.edition ?? 0) >= 2).length, done = n === x.of.length; return `<div class="set ${done ? 'done' : ''}" data-k="${x.id}"><div class="stand">${x.of.map(i => cover(i, own[i]?.edition ?? 1, (own[i]?.edition ?? 0) >= 2 ? '' : 'ghost')).join('')}</div><h4>${esc(x.title)}</h4><p>${x.of.map(i => `<span class="${(own[i]?.edition ?? 0) >= 2 ? 'yes' : ''}">${own[i] ? esc(ENDING[i].title) : 'A story you don’t own'}</span>`).join('')}</p><b>${esc(x.reward)}</b>${bar(n / x.of.length)}</div>`; }).join('')}</div></section>`;
}

// ---------- characters ----------
export function deskCard(s: GameState, v: View, j: (typeof JOBS)[number]): string {
  const c = s.characters, who = v.person;
    const id = c.jobs[j.id], open = jobOpen(s, j.id), p = id && PERSON[id];
    if (!open) return `<div class="desk shut" data-k="${j.id}"><h4>${j.title}</h4><p>${j.does}</p><p class="sub">Still under a dust sheet. It opens with “${esc(MEMORY_TREE.find(n => n.id === ({ lights: 'm1', fire: 'm2', shelves: 'm3' } as Record<string, string>)[j.id])?.title ?? 'the Staffroom')}” in the Staffroom branch${v.look ? ' of Memories' : ' below'}.</p></div>`;
    const set = j.id === 'fire' && p ? fireSetter(s)
      : j.id === 'lights' && p ? `<div class="setter">${STAGES.map(t => `<button class="chip act" data-act="plan:${t}" aria-pressed="${c.plan.includes(t)}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>` : j.id === 'hiring' && p ? overseerLine(s) : '';
    return `<div class="desk ${p ? '' : 'free'}" data-k="${j.id}"><h4>${j.sign ?? j.title}</h4><p>${j.does}</p>
      ${p ? `<p class="sits">${portrait(p.id)}<b>${esc(p.name)}</b> ${times(skill(s, j.id))}</p>${feelingsAt(s, j.id).map(f => `<p class="${f.factor > 1 ? 'like' : 'warn'}">${esc(f.text)}</p>`).join('')}${set}<button class="link" data-act="seat:${j.id}:">Send ${esc(p.name)} home</button>` : ''}
      ${who && id !== who ? `<button class="chip act hot" data-act="seat:${j.id}:${who}">${p ? 'Swap in' : 'Sit'} ${esc(PERSON[who].name)}${p ? '' : ' here'}</button>` : !p ? `<p class="sub">${Object.keys(c.met).length ? 'Empty. Choose somebody below.' : 'Nobody’s here to sit at it yet.'}</p>` : ''}</div>`;
}
export function personCard(s: GameState, v: View, p: (typeof PEOPLE)[number]): string {
  const c = s.characters, who = v.person;
    const m = c.met[p.id], n = m.scene < 4 ? sceneNeed(m.scene) : null, job = JOBS.find(j => c.jobs[j.id] === p.id), cost = levelCost(m.level);
    return `<article class="card person ${who === p.id ? 'picked' : ''}" data-k="${p.id}">${v.look ? `<span class="portrait whole">${person(p.id)}</span>` : portrait(p.id)}<header><h4>${esc(p.name)}</h4><small>Level ${m.level}</small></header><p class="sub">${esc(p.role)}. ${job ? `Working in ${job.title}.` : 'Not working.'}</p><p>${esc(m.scene >= 4 ? p.after : p.habit)} Best at ${JOBS.find(j => j.id === p.best)!.title}.</p>
      ${m.scene ? (v.open === p.id ? p.scenes.slice(0, m.scene).map(t => `<blockquote>${esc(t)}</blockquote>`).join('') : `<blockquote>${esc(p.scenes[m.scene - 1])}</blockquote>`) : ''}
      ${n ? `<div class="tale">${bar(m.work / 3600 / n.hours)}<small>${m.level < n.level ? `The story continues at level ${n.level}, after ${n.hours}h of work` : m.work / 3600 < n.hours ? `The story continues after ${fmtTime((n.hours * 3600 - m.work))} more at work` : 'Any moment now'}</small></div>` : '<small>This story is complete.</small>'}
      <footer>${v.look ? '' : `<button class="chip act" data-act="person:${p.id}" aria-pressed="${who === p.id}">${who === p.id ? 'Choose a desk above' : 'Give a job'}</button>`}<button class="chip act" data-act="train:${p.id}" ${off(c.memories.lt(cost))}>Level up: ${cost}</button>${m.scene > 1 ? `<button class="link" data-act="read:${p.id}">${v.open === p.id ? 'Less' : 'From the start'}</button>` : ''}</footer></article>`;
}
export const memoryTree = (s: GameState) => tree(s, 'Memories', s.characters.memories, 'memories', 'What’s left when the library forgets. Spend them here, or on teaching people.', MEMORY_BRANCHES, MEMORY_TREE);
export const unwriteOmen = (s: GameState) => s.author.ended || (s.characters.forgets < 2 && !s.wing.unwrites) ? '' : omen(unwriteReady(s) ? 'A door has appeared' : s.wing.unwrites ? 'Unwrite again' : 'There is a door that wasn’t here before', s.rail.trips ? 'It opens when all three of these are true.' : 'It opens when any three of these are true.', unwriteSigns(s), unwriteReady(s) ? `<button class="big wake" data-act="unwriteask">Unwrite, for ${whisperGain(s)} whispers</button>` : '');
export function charactersTab(s: GameState, v: View): string {
  const desks = JOBS.map(j => deskCard(s, v, j)).join(''), people = PEOPLE.filter(p => s.characters.met[p.id]).map(p => personCard(s, v, p)).join('');
  return `<section><h3 data-tip="jobs">Who works where</h3><p class="sub" data-tip="feelings">People notice who has the desk next to theirs.</p><div class="desks">${desks}</div></section>
  <section><h3>People</h3><div class="cards">${people}</div></section>
  ${memoryTree(s)}
  ${forgetOmen(s)}
  ${unwriteOmen(s)}`;
}
/** When to light the match: at a number of books, after a while, or once there's enough ash. */
function fireSetter(s: GameState): string {
  const c = s.characters, k = FIRE_STEP[c.fireBy], n = fireSet(s), btn = (d: number) => `<button class="chip act" data-act="fireat:${d}" aria-label="${d > 0 ? 'More' : 'Less'}, by ${Math.abs(d)}" ${off(d > 0 ? n >= k.most : n <= k.least)}>${d > 0 ? '+' : '−'}${Math.abs(d)}</button>`;
  const say = c.fireHold ? 'Holding the match' : c.fireBy === 'minutes' ? `Burn after ${n} minutes` : c.fireBy === 'ash' ? `Burn at ${n}% of your best fire` : `Burn at ${n} ${n === 1 ? 'book' : 'books'}`, soon = c.fireBy === 'books' && !c.fireHold ? n - burnsAt(s) : 0;
  const best = s.shelves.bestBurn, note = c.fireBy !== 'ash' || c.fireHold ? '' : `<p class="sub">${best.gt(0) ? `That’s ${fmt(best.times(n / 100))} ash. Your best since you last forgot is ${fmt(best)}.` : 'There hasn’t been a fire to compare with yet, so the first will be a small one.'}</p>`;
  return `<div class="setter firepick">${(['books', 'minutes', 'ash'] as const).map(b => `<button class="chip act" data-act="fireby:${b}" aria-pressed="${c.fireBy === b}">${b[0].toUpperCase() + b.slice(1)}</button>`).join('')}</div><p class="firesay"><b>${say}</b></p><div class="setter">${btn(-k.big)}${btn(-k.step)}${btn(k.step)}${btn(k.big)}</div>${note}<button class="chip act" data-act="firehold" aria-pressed="${c.fireHold}">${c.fireHold ? 'Carry on burning' : 'Hold the match'}</button>${soon > 0 ? `<p class="warn">${esc(PERSON[c.jobs.fire!].name)} can’t wait, and will light it at ${burnsAt(s)}.</p>` : ''}${s.phase === 'shelving' && c.jobs.shelves ? '<p class="sub">They’ll start once you’ve opened the next library.</p>' : ''}${rulesOf(s).noStaff ? '<p class="warn">Nobody on your staff can work in this library.</p>' : ''}${c.jobs.shelves ? '' : '<p class="warn">Waiting for somebody in Shelves, to open the next library.</p>'}${rulesOf(s).manual && !rulesOf(s).longBook ? '<p class="warn">A story on your shelf makes you close books by hand, and there’s nothing to burn until you do.</p>' : ''}`;
}
function overseerLine(s: GameState): string {
  const alone = MANAGERS.filter(m => !s.staff[m.id].met && s.stats.reveal[m.id]).map(m => m.runs), resting = MANAGERS.filter(m => s.staff[m.id].met && !s.staff[m.id].on).map(m => m.runs), has = MANAGERS.some(m => s.staff[m.id].met), and = (l: string[]) => l.join(', ').replace(/, ([^,]*)$/, ' and $1');
  return `${has ? `<p class="like">Managers learn ${lessons(s).toFixed(1)}× as fast.</p>` : ''}${alone.length ? `<p>Hiring ${and(alone)} in person.</p>` : ''}${resting.length ? `<p>Leaving ${and(resting)} alone, because you told their manager${resting.length > 1 ? 's' : ''} to stop.</p>` : ''}`;
}
export function forgetDialog(s: GameState, pick: string | null): string {
  const o = offers(s);
  return `<h2>Let the library forget?</h2><p>The ash goes, and everything you bought with it. Your stories, editions, pairs, scraps and people stay. You gain <b>${memoryGain(s)} memories</b>.</p>
  ${o.length ? `<p class="sub">When it forgets, somebody can walk out of it. Who?</p><div class="cards">${o.map(id => { const p = PERSON[id]; return `<button class="card keep" data-k="${id}" data-act="meet:${id}" aria-pressed="${pick === id}">${portrait(id)}<h4>${esc(p.name)}</h4><p class="sub">${esc(p.role)}, from “${esc(ENDING[p.from].title)}”</p><p>${esc(p.habit)}</p></button>`; }).join('')}</div>` : ''}
  <div class="acts"><button class="link" data-act="cancel">Not yet</button><button class="big" data-act="forget" ${off(!!o.length && !pick)}>Forget</button></div>`;
}
export function unwriteDialog(s: GameState): string {
  return `<h2>Unwrite it?</h2><p>The ash goes, and so do your memories, what you bought with them, and what people were taught. Your stories and editions stay, and so do your people, their stories so far, and every scrap. You gain <b>${whisperGain(s)} whispers</b>.</p>
  <div class="acts"><button class="link" data-act="cancel">Not yet</button><button class="big" data-act="unwrite">Unwrite</button></div>`;
}

// ---------- the forbidden wing ----------
export function curseCard(s: GameState, c: ReturnType<typeof cursesOpen>[number]): string {
  const w = s.wing, free = s.phase === 'shelving', room = lecterns(s);
    const on = w.open.includes(c.id), won = w.beaten[c.id];
    return `<article class="cursed ${on ? 'on' : ''} ${won ? 'won' : ''}" data-k="${c.id}">${cover(c.id, 1, 'hex')}<h4>${esc(c.title)}</h4><p class="look">${esc(c.look)}</p><p class="like">${esc(c.good)}</p><p class="warn">${esc(c.bad)}</p>
      <p>${won ? `<b>Beaten.</b> ${esc(c.reward)}` : `Finish ${c.goal} books with it open. ${esc(c.reward)}`}</p>${on && !won ? `${bar(written(s) / c.goal)}<small>${written(s)} of ${c.goal} books</small>` : ''}
      ${free ? `<button class="chip act" data-act="curse:${c.id}" aria-pressed="${on}" ${off(!on && w.open.length >= room)}>${on ? 'Close it' : 'Open it'}</button>` : on ? '<small>Open until you light a fire yourself</small>' : ''}</article>`;
}
export const curseSay = (s: GameState) => { const room = lecterns(s); return `${s.phase === 'shelving' ? `You may open ${room === 1 ? 'one' : room === 2 ? 'two' : 'three'} before you begin the next library.` : 'You can open one between a fire and the next library.'} Each one you’ve beaten also makes ordinary bindings a little stronger.`; };
export const whisperTree = (s: GameState) => tree(s, 'Whispers', s.wing.whispers, 'whispers', 'They’d like you to come a little closer.', WING_BRANCHES, WING_TREE);
export const lastOmen = (s: GameState) => (s.author.ended ? '' : omen(lastReady(s) ? 'There is one page left' : 'The last page', 'It needs the first of these, and any two of the others.', lastSigns(s), lastReady(s) ? '<button class="big wake" data-act="lastask">Turn to the last page</button>' : ''));
export function wingTab(s: GameState, v: View): string {
  void v;
  const w = s.wing, cards = cursesOpen(s).map(c => curseCard(s, c)).join('');
  return `<section><h3 data-tip="curses">Cursed books</h3><p class="sub">${curseSay(s)}</p><div class="curses">${cards}</div>${w.unwrites < 2 && !s.author.ended ? '<p class="sub" style="margin-top:12px">Three more are chained up at the back. The chains look as if they might not survive another Unwrite.</p>' : ''}</section>
  ${whisperTree(s)}
  ${lastOmen(s)}`;
}

// ---------- the author ----------
export function authorParts(s: GameState): { decree: string; clauses: string; authority: string; say: string } {
  const a = s.author, free = s.phase === 'shelving', bad = decreeProblem(s, a.decree), pts = decreePoints(a.decree), target = decreeTarget(s);
  const say = a.decree.map(id => CLAUSE[id]).filter(Boolean);
  const list = clausesOpen(s), subjects = [...new Set(list.map(c => c.subject))];
  return { say: say.length ? say.map(c => `${c.subject} ${c.text}`).join('; ') : '', decree: `<section class="decree"><h3>Library ${a.library}</h3><p class="said">${say.length ? `Let it be written: ${say.map(c => `${c.subject} ${c.text}`).join('; ')}.` : 'Nothing has been decreed. The library will be ordinary, as far as it can manage.'}</p>
    <p class="sub">${bad && free ? esc(bad) : `Finish ${target} books in one library, then burn it, for ${authorityFor(s)} Authority.${pts > 0 ? ` Hardship adds ${pts * 25}%.` : ''}`}</p>${free ? '' : wentDown(s) ? '<small>This library went downstairs, so no decree can reach it.</small>' : `${bar(written(s) / target)}<small>${written(s)} of ${target} books</small>`}</section>`,
  clauses: `<section><h3>${free ? 'Write the next decree' : 'Words you know'}</h3><p class="sub">Up to ${clauseRoom(s)} clauses, one for each subject. Kind ones cost points and harsh ones pay for them.${free ? '' : ' You can change it after a fire.'}</p>
    <div class="clauses">${subjects.map(sub => `<div data-k="${esc(sub)}"><h4>${esc(sub[0].toUpperCase() + sub.slice(1))}</h4>${list.filter(c => c.subject === sub).map(c => `<button class="clause ${c.points < 0 ? 'kind' : 'harsh'}" data-k="${c.id}" data-act="clause:${c.id}" aria-pressed="${a.decree.includes(c.id)}" ${off(!free)}><span>${esc(c.text)}</span><b>${c.points > 0 ? '+' : '−'}${Math.abs(c.points)}</b></button>`).join('')}</div>`).join('')}</div></section>`,
  authority: `<section><h3 data-tip="authority">Authority <span class="money">${fmt(a.authority)}</span></h3><div class="tree">${AUTHOR_TREE.map(n => { const lv = a.tree[n.id] ?? 0, full = !!n.max && lv >= n.max, cost = authorCost(s, n.id); return `<button class="node ${full ? 'got' : ''}" data-k="${n.id}" data-act="author:${n.id}" ${off(full || a.authority.lt(cost))}><b>${esc(n.title)}${lv ? ` ${lv}` : ''}</b><span>${esc(n.text)}</span>${full ? '' : `<small>${fmt(cost)} Authority</small>`}</button>`; }).join('')}</div></section>` };
}
export function authorTab(s: GameState, v: View): string { void v; const p = authorParts(s); return p.decree + p.clauses + p.authority; }
