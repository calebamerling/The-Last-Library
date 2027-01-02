// Characters on a computer: five desks along the wall, and whoever hasn't got one waiting on the bench.
import { MEMORY_TREE } from '../content/latertrees';
import { JOBS, PEOPLE, PERSON, type Job } from '../content/people';
import { fmt } from '../core/num';
import { jobOpen, skill } from '../core/people';
import { canBuyLater, forgetReady, unwriteReady } from '../core/resets';
import type { GameState } from '../core/types';
import { dustSheet, emptyChair } from './deskart';
import { dusk } from './light';
import { esc } from './morph';
import { person } from './people';
import { L, P, R, lampArt, many, rug, shadow, shell, svgBoard } from './placeart';
import { type Place, at, plate, thing } from './placekit';
import { deskCard, forgetOmen, memoryTree, personCard, unwriteOmen } from './rooms';
import { MIRROR } from './stacks';
import { once } from './townart';
import type { View } from './views';

const DESK: Record<Job, number> = { writing: 180, hiring: 450, lights: 720, fire: 990, shelves: 1260 };
const pane = (x: number) => `${P(`M${x - 62} 300V150Q${x - 62} 84 ${x} 84T${x + 62} 150V300Z`, '#94603a', 'stroke="#dca060" stroke-width="3"')}${P(`M${x - 50} 290V152Q${x - 50} 97 ${x} 97T${x + 50} 152V290Z`, '#3f6ca8')}${many(7, i => `<circle cx="${x - 40 + ((i * 37) % 82)}" cy="${124 + ((i * 29) % 80)}" r="1.700" fill="#fff"/>`)}${P(`M${x - 50} 290V250l22-18 20 12 24-22 34 26v42Z`, '#27406c')}${L(`M${x} 97V290M${x - 50} 190H${x + 50}`, '#94603a', 6)}${R(x - 70, 298, 140, 12, '#a9693c', 3)}`;
const wall = () => once('place staffroom', () => svgBoard(`${shell('sf', { top: '#6b4a3a', low: '#8f6a4a', motif: '#f0cf9a', panel: '#5b3430', panelEdge: '#7c4a3e', rail: '#b87848', floor: '#70432f', beam: '#40241e', line: 472 })}
  ${[315, 585, 855, 1125].map(pane).join('')}${Object.values(DESK).map(x => lampArt(x, 130)).join('')}
  ${rug(625, 690, 470, 50, '#31586a')}
  ${Object.values(DESK).map(x => shadow('sf', x, 472, 130, 14)).join('')}
  ${dusk('sfl', '#7c7296', [...Object.values(DESK).map(x => ({ x, y: 330, r: 260, c: '#ffe3b0' })), { x: 640, y: 650, r: 480, c: '#ffe8c0' }, { x: 1200, y: 620, r: 300, c: '#ffe3b4', a: 0.7 }, { x: 110, y: 600, r: 240, c: '#cdb8ff', a: 0.6 }])}`));
const TOOLS: Record<Job, string> = {
  writing: `${P('M128 8h44l-6-16h-32Z', '#fbf0d4')}${L('M138-3h24M136 2h28', '#8a6a4a', 2)}${P('M40 8q2-14 12-14t12 14Z', '#22304a')}${L('M54-6Q62-34 84-46', '#fff6e0', 5)}`,
  hiring: `${P('M34 8v-30h36v30Z', '#b9a06a')}${L('M40-14h24M40-7h24M40 0h16', '#6a4a2a', 2)}${P('M140 8q0-16 15-16t15 16Z', '#ffcf7a')}<circle cx="155" cy="-11" r="3" fill="#c98a4e"/>`,
  lights: `${R(44, -18, 10, 26, '#fbf0d4')}${P('M49-18c-7-8-2-11 0-20 5 8 7 14 0 20Z', '#ffb84a')}${R(146, -10, 10, 18, '#fbf0d4')}${P('M151-10c-7-8-2-11 0-20 5 8 7 14 0 20Z', '#ffb84a')}`,
  fire: `${R(36, -8, 34, 16, '#a8402e', 2)}${R(36, -8, 34, 5, '#ffcf7a', 2)}${L('M140 6l24-8M146 8l22-3', '#e9d2a0', 3)}<circle cx="165" cy="-3" r="3.500" fill="#c83a32"/>`,
  shelves: `${[['#2f7560', 0], ['#c0842c', -11], ['#854480', -22]].map(([c, y]) => R(132, Number(y) - 3, 42, 11, c as string, 2)).join('')}${R(36, -28, 11, 36, '#3f62a0', 1)}${R(48, -24, 12, 32, '#a8402e', 1)}${R(61, -30, 10, 38, '#7c8a38', 1)}`,
};
const desk = (j: Job) => once(`staff desk ${j}`, () => `<svg viewBox="0 -40 208 148" aria-hidden="true">${P('M12 22h184l-5 84h-16V48H33v58H17Z', '#6b3e26')}${R(20, 22, 168, 52, '#8a5230')}${R(28, 32, 70, 32, '#7a4528', 3, 'stroke="#a9693c" stroke-width="2"')}${R(110, 32, 70, 32, '#7a4528', 3, 'stroke="#a9693c" stroke-width="2"')}<circle cx="63" cy="48" r="4.500" fill="#ffcf7a"/><circle cx="145" cy="48" r="4.500" fill="#ffcf7a"/>${R(2, 8, 204, 16, '#b0703f', 4)}${R(2, 8, 204, 5, '#e5a868', 2)}${TOOLS[j]}</svg>`);
const BENCHLONG = `<svg viewBox="0 0 700 60" preserveAspectRatio="none" aria-hidden="true">${P('M30 20h20l-4 40H26ZM650 20h20l4 40h-20ZM340 20h20v40h-20Z', '#5b3420')}${R(4, 4, 692, 20, '#a9693c', 5)}${R(4, 4, 692, 6, '#e5a868', 3)}</svg>`;
const CABINET = `<svg viewBox="0 0 150 170" aria-hidden="true">${R(6, 10, 138, 156, '#6b3e26', 4)}${R(0, 0, 150, 16, '#a9693c', 4)}${R(0, 0, 150, 5, '#e5a868', 2)}${many(12, i => { const x = 16 + (i % 3) * 41, y = 26 + Math.floor(i / 3) * 34; return `${R(x, y, 36, 28, '#8a5230', 3, 'stroke="#b87848" stroke-width="2"')}${R(x + 8, y + 6, 20, 8, '#f4e2b8', 1)}<circle cx="${x + 18}" cy="${y + 20}" r="3" fill="#ffcf7a"/>`; })}${P('M98 60h36v30H98Z', '#a9693c')}${P('M102 60l8-26 8 6 8-10 6 30Z', '#cdb8ec')}${L('M112 44l3 12M122 42l-1 14', '#8a6ab0', 2)}</svg>`;
export const STRANGEDOOR = `<svg viewBox="0 0 130 226" aria-hidden="true">${P('M4 222V66Q4 4 65 4T126 66V222Z', '#3a2a4a', 'stroke="#8a6ab0" stroke-width="4"')}${P('M16 222V70Q16 17 65 17T114 70V222Z', '#5a3f78')}${P('M30 210V76Q30 34 60 32V210ZM70 32q30 2 30 44V210H70Z', '#4a3266')}<path class="stir" d="M52 218q-16 6 13 6t13-6q-4-10-13-10t-13 10Z" fill="#cdb8ec" opacity=".7"/><circle cx="98" cy="130" r="6" fill="#ffcf7a"/><path d="M65 70a13 13 0 0 1 6 24l4 20H55l4-20a13 13 0 0 1 6-24Z" fill="#140a1e"/></svg>`;

const short = (id: string) => { const n = PERSON[id].name; return n.startsWith('Mrs.') ? n.slice(5) : id === 'pell' ? 'Pell' : n.split(' ')[0]; };
const jobOf = (s: GameState, id: string) => JOBS.find(j => s.characters.jobs[j.id] === id);
const times = (k: number) => (k ? `×${fmt(k, 2)}` : '');
function things(s: GameState, v: View): string {
  const c = s.characters, out: string[] = [], met = PEOPLE.filter(p => c.met[p.id]), idle = met.filter(p => !jobOf(s, p.id)), look = v.look ?? '';
  out.push(`<div class="roomsign" data-k="title"><h2>Characters</h2><p>${met.length ? 'People notice who has the desk next to theirs.' : 'Nobody’s here yet.'}</p></div>`);
  for (const j of JOBS) {
    const open = jobOpen(s, j.id), id = c.jobs[j.id], p = id && PERSON[id], x = DESK[j.id];
    out.push(`<button class="workdesk ${look === `job:${j.id}` ? 'open' : ''} ${open && !p && idle.length ? 'ready' : ''}" data-k="d-${j.id}" data-act="look:job:${j.id}" style="${at(x, 222, 212)}" aria-label="${j.sign ?? j.title}${p ? `, ${esc(p.name)}` : ''}"><span class="body">${p ? person(id) : open ? `<span class="chairart">${emptyChair()}</span>` : ''}<span class="deskart ${open ? '' : 'covered'}">${open ? desk(j.id) : dustSheet()}</span></span>${plate(j.sign ?? j.title, !open ? 'Under a dust sheet' : p ? esc(p.name) : idle.length ? 'Nobody yet' : 'Empty', open && p ? times(skill(s, j.id)) : '')}</button>`);
  }
  const n = idle.length, gap = Math.min(118, 850 / Math.max(1, n));
  out.push(`<span class="longbench" data-k="bench" style="${at(625, 654, Math.max(260, n * gap + 50))}">${BENCHLONG}</span>`);
  idle.forEach((p, i) => out.push(`<button class="waiter ${look === `who:${p.id}` ? 'open' : ''}" data-k="w-${p.id}" data-act="look:who:${p.id}" style="${at(625 + (i - (n - 1) / 2) * gap, 528, Math.min(gap, 118))}" aria-label="${esc(p.name)}, level ${c.met[p.id].level}"><span class="body">${person(p.id)}</span>${plate(esc(short(p.id)))}</button>`));
  if (!n) out.push(`<span class="gone" data-k="noone" style="${at(625, 700, 230)}">${plate(met.length ? 'Everybody’s working' : 'Somebody will come')}</span>`);
  const can = MEMORY_TREE.some(t => canBuyLater(s, t.id));
  out.push(thing(v, 'memories', 1150, 702, 130, 147, CABINET, plate('Memories', can ? 'Something to remember' : '', fmt(c.memories)), 'Memories', can));
  if (!s.author.ended) out.push(thing(v, 'forget', 120, 702, 106, 170, MIRROR, plate(forgetReady(s) ? 'Ready to forget' : 'Something stirring'), 'A dark mirror', forgetReady(s)));
  if (unwriteOmen(s)) out.push(thing(v, 'unwrite', 1322, 702, 98, 170, STRANGEDOOR, plate(unwriteReady(s) ? 'A door has appeared' : 'A strange door'), 'A strange door', unwriteReady(s)));
  return out.join('');
}
/** How good somebody would be at a job, if they sat down now. */
function wouldBe(s: GameState, job: Job, id: string): number {
  const jobs = Object.fromEntries(Object.entries(s.characters.jobs).filter(([, x]) => x !== id)); jobs[job] = id;
  return skill({ ...s, characters: { ...s.characters, jobs } }, job);
}
function panel(s: GameState, v: View, key: string, id: string): ['slim' | 'wide', string] | null {
  const c = s.characters;
  if (key === 'job') {
    const j = JOBS.find(x => x.id === id); if (!j) return null; const now = c.jobs[j.id], who = PEOPLE.filter(p => c.met[p.id] && p.id !== now).map(p => ({ p, k: wouldBe(s, j.id, p.id) })).sort((a, b) => b.k - a.k);
    return ['slim', `<section class="desks solo">${deskCard(s, { ...v, person: null }, j)}</section>${now ? `<button class="chip act" data-act="look:who:${now}">About ${esc(PERSON[now].name)}</button>` : ''}${jobOpen(s, j.id) && who.length ? `<section><h4>${now ? 'Or somebody else' : 'Who should sit here?'}</h4><div class="whos">${who.map(({ p, k }) => { const at = jobOf(s, p.id); return `<button class="whorow" data-k="${p.id}" data-act="seat:${j.id}:${p.id}">${person(p.id)}<span><b>${esc(p.name)}</b><small>${at ? `Would leave ${esc(at.sign ?? at.title)}` : p.best === j.id ? 'Best at this' : `Level ${c.met[p.id].level}`}</small></span><em>${times(k)}</em></button>`; }).join('')}</div></section>` : ''}`];
  }
  if (key === 'who') {
    const p = PERSON[id]; if (!p || !c.met[id]) return null; const at = jobOf(s, id);
    return ['slim', `<section class="bio">${personCard(s, v, p)}</section><section><h4>${at ? 'Move to another desk' : 'Give a job'}</h4><div class="jobrow">${JOBS.filter(j => jobOpen(s, j.id) && j !== at).map(j => `<button class="chip act" data-k="${j.id}" data-act="seat:${j.id}:${id}"><b>${j.sign ?? j.title}</b> ${times(wouldBe(s, j.id, id))}${c.jobs[j.id] ? `<small>instead of ${esc(short(c.jobs[j.id]))}</small>` : ''}</button>`).join('')}</div>${at ? `<button class="chip act" data-act="look:job:${at.id}">Back to the ${esc((at.sign ?? at.title).toLowerCase())} desk</button>` : ''}</section>`];
  }
  return key === 'memories' ? ['wide', memoryTree(s)] : key === 'forget' ? ['slim', forgetOmen(s)] : key === 'unwrite' ? ['slim', unwriteOmen(s)] : null;
}
export const staffroom: Place = { art: wall, things, panel, x: (key, id) => (key === 'job' ? DESK[id as Job] ?? 0 : key === 'unwrite' ? 1322 : key === 'memories' ? 0 : 600) };
