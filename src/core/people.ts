// People at work: how good each is, and what they do on their own.
import { FEELINGS, JOBS, PEOPLE, PERSON, type Job } from '../content/people';
import { affordable, bookFill, canHire, hire, moveCandle, nextMilestone, price, rates, type Emit } from './engine';
import { mouseSkill } from './pets';
import { rulesOf } from './rules';
import { burn, beginLibrary, canBurn, fireAsh } from './shelves';
import { HELPERS } from './state';
import { HELPER_IDS, type GameState, type HelperId } from './types';

const SCENE_HOURS = [2, 14, 40, 85], SCENE_LEVEL = [1, 2, 3, 5];
export const sceneNeed = (scene: number) => ({ hours: SCENE_HOURS[scene], level: SCENE_LEVEL[scene] });
export const staffed = (s: GameState, job: Job) => !!s.characters.jobs[job] && !rulesOf(s).noStaff;
export const levelCost = (lv: number) => Math.ceil(2 * 1.6 ** (lv - 1));
export const jobOpen = (s: GameState, job: Job) => job === 'writing' || job === 'hiring' || !!s.characters.tree[{ lights: 'm1', fire: 'm2', shelves: 'm3' }[job]];
const level = (s: GameState, id: string) => (s.characters.met[id]?.level ?? 1) + (s.characters.tree.m4 ? 1 : 0);

/** What someone's habit does to their work, right now. */
function habit(s: GameState, id: string, job: Job): number {
  const m = s.characters.met[id], done = m.scene >= 4, d = s.desk, jobs = s.characters.jobs;
  switch (id) {
    case 'wick': return job === 'fire' ? 2 : 1;
    case 'pell': return job === 'writing' ? 2.5 : 1;
    case 'nobody': return s.stats.away ? 3 : done ? 1 : 0.5;
    case 'osric': return 1 + Math.min(2, m.tenure / 3600 / 4);
    case 'juno': return job === 'lights' ? (done ? 2.5 : 2) : 1;
    case 'mote': return !d.candle && !d.wander ? 2.5 : done ? 1 : 0.5;
    case 'ada': return Math.max(done ? 1 : 0.6, 0.6 + 2 * Math.min(1, bookFill(s)));
    case 'pip': return d.clock < 600 ? 3 : done ? 1.2 : 0.5;
    case 'vane': { if (done) return 2; const near = beside(job).map(j => jobs[j]).filter(Boolean); return near.some(n => level(s, n) > level(s, 'vane')) ? 0.5 : 2; }
    case 'nell': return 1 + 0.35 * (Object.keys(jobs).length - 1);
    default: return 1;
  }
}
const ORDER = JOBS.map(j => j.id);
const BESIDE = Object.fromEntries(ORDER.map((j, i) => [j, [ORDER[i - 1], ORDER[i + 1]].filter(Boolean)])) as Record<Job, Job[]>;
const beside = (job: Job) => BESIDE[job];
const felt: Record<string, typeof FEELINGS> = {};
for (const f of FEELINGS) { const [a, b] = f.of; (felt[`${a} ${b}`] ??= []).push(f); (felt[`${b} ${a}`] ??= []).push(f); }
export function feelingsAt(s: GameState, job: Job): typeof FEELINGS {
  const jobs = s.characters.jobs, me = jobs[job], out: typeof FEELINGS = [];
  if (me) for (const j of BESIDE[job]) { const f = jobs[j] && felt[`${me} ${jobs[j]}`]; if (f) out.push(...f); }
  return out;
}
/** 1 is an ordinary day's work from a level 1 person. 0 means nobody is there. */
export function skill(s: GameState, job: Job): number {
  const id = s.characters.jobs[job];
  if (!id || !PERSON[id] || !s.characters.met[id] || rulesOf(s).noStaff) return 0;
  let k = (1 + 0.25 * (level(s, id) - 1)) * habit(s, id, job) * (PERSON[id].best === job ? 1.5 : 1);
  for (const f of feelingsAt(s, job)) k *= f.factor > 1 && s.characters.tree.c2 ? 1 + (f.factor - 1) * 2 : f.factor;
  if (s.characters.jobs.lights === 'juno' && job !== 'lights') k *= s.characters.met.juno.scene >= 4 ? 1.15 : 0.85;
  if (id !== 'nell' && Object.values(s.characters.jobs).includes('nell') && s.characters.met.nell.scene >= 4) k *= 1.2;
  return k;
}
export function assign(s: GameState, id: string, job: Job | null): boolean {
  const c = s.characters, m = c.met[id];
  if (!m || (job && !jobOpen(s, job))) return false;
  for (const j of ORDER) if (c.jobs[j] === id) { if (j === job) return false; delete c.jobs[j]; if (!(id === 'osric' && m.scene >= 4)) m.tenure = 0; }
  if (job) { const old = c.jobs[job]; if (old && !(old === 'osric' && c.met.osric.scene >= 4)) c.met[old].tenure = 0; c.jobs[job] = id; }
  return true;
}
export function train(s: GameState, id: string): boolean {
  const m = s.characters.met[id];
  if (!m || s.characters.memories.lt(levelCost(m.level))) return false;
  s.characters.memories = s.characters.memories.minus(levelCost(m.level)); m.level++;
  return true;
}
export const scenesSeen = (s: GameState) => Object.values(s.characters.met).reduce((n, m) => n + m.scene, 0);

/** Called for every step of time. */
export function work(s: GameState, dt: number, emit: Emit) {
  const c = s.characters;
  if (!c.forgets || rulesOf(s).noStaff) return;
  for (const job of ORDER) {
    const id = c.jobs[job], m = id && c.met[id];
    if (!m) continue;
    m.tenure += dt;
    m.work += dt * (c.tree.c1 ? 1.6 : 1) * (feelingsAt(s, job).some(f => f.factor > 1) ? 1.5 : 1);
    while (m.scene < 4 && m.work >= SCENE_HOURS[m.scene] * 3600 && m.level >= SCENE_LEVEL[m.scene]) { m.scene++; emit({ type: 'scene', id, scene: m.scene }); }
  }
  if (staffed(s, 'lights') && s.desk.clock >= c.nextLight && s.stats.reveal.candle) {
    c.nextLight = s.desk.clock + 60;
    const plan = c.plan, at = plan.length ? plan[Math.floor(s.desk.clock / 60) % plan.length] : null;
    if (at !== s.desk.candle) moveCandle(s, at, 'candle', emit);
  }
}
/** The best next helper for what it costs, looking at words and at books. */
export function bestHire(s: GameState, rows = HELPER_IDS): HelperId | null {
  const q = rates(s), d = s.desk, r = rulesOf(s);
  let best: HelperId | null = null, top = 0;
  for (const id of rows) {
    if (!canHire(s, id) || !r.who[id]) continue;
    const p = price(s, id);
    if (r.hoard && p.times(6).gt(d.words)) continue;
    const h = HELPERS[id], left = nextMilestone(d.helpers[id]) - d.helpers[id], out = h.out * r.who[id] * q.general * (left <= 3 ? 3 : 1);
    const words = id === 'quill' ? out / 5 : id === 'typesetter' ? out : 0, pages = id === 'scribe' || id === 'binder' ? out : words / 60;
    const score = q.words.max(1e-9).recip().times(words).plus(q.books.max(1e-9).recip().times(pages)).div(p).log10();
    if (best === null || score > top) { best = id; top = score; }
  }
  return best;
}
/** The Overseer keeps the managers at it, here or away, and covers the rows that haven't got one. A manager told to stop stays stopped. */
export const overseen = (s: GameState) => HELPER_IDS.filter(id => !s.staff[id].met || s.staff[id].on);
/** How many times faster managers learn with somebody at the Overseer's desk. */
export const LESSON_MOST = 3;
export const lessons = (s: GameState) => (staffed(s, 'hiring') ? Math.min(LESSON_MOST, 1 + 0.2 * skill(s, 'hiring')) : 1);
export function clerkHires(s: GameState, emit: Emit) {
  const c = s.characters, d = s.desk, boss = staffed(s, 'hiring'), rows = overseen(s);
  const able = (boss ? skill(s, 'hiring') : 0) + mouseSkill(s); // the mouse lends the Overseer a paw
  if (!able || d.clock < c.nextHire) return;
  c.nextHire = d.clock + Math.max(8 / able, d.clock * 0.01);
  for (let i = 0; i < 12; i++) { const id = bestHire(s, rows); if (!id) return; const n = affordable(s, id); hire(s, id, n >= 20 ? Math.floor(n / 2) : 1, emit); }
}
/** The steps each setting moves in, and how far it goes. Ash is a share of your best fire since you last forgot. */
export const FIRE_STEP = { books: { step: 1, big: 5, least: 1, most: 500 }, minutes: { step: 1, big: 10, least: 2, most: 720 }, ash: { step: 5, big: 25, least: 5, most: 200 } };
export const fireSet = (s: GameState) => { const c = s.characters; return c.fireBy === 'minutes' ? c.fireMin : c.fireBy === 'ash' ? c.fireAsh : c.fireAt; };
export function setFire(s: GameState, by: number) {
  const c = s.characters, k = FIRE_STEP[c.fireBy], n = Math.max(k.least, Math.min(k.most, fireSet(s) + by));
  if (c.fireBy === 'minutes') c.fireMin = n; else if (c.fireBy === 'ash') c.fireAsh = n; else c.fireAt = n;
}
/** The number of books they'll really light it at. Somebody has a habit of being early. */
export const burnsAt = (s: GameState) => { const c = s.characters; return Math.max(1, c.fireAt - (c.jobs.fire === 'wick' && c.met.wick.scene < 4 ? 2 : 0)); };
function fireDue(s: GameState): boolean {
  const c = s.characters;
  if (c.fireBy === 'minutes') return s.desk.clock >= c.fireMin * 60;
  if (c.fireBy === 'ash') return fireAsh(s).gte(s.shelves.bestBurn.times(c.fireAsh / 100).max(1));
  return c.fireAt > 0 && s.desk.books >= burnsAt(s);
}
/** Whoever's at Shelves also opens the next library after a fire you lit yourself, unless you said you'd stop and rearrange. */
export const reopens = (s: GameState) => staffed(s, 'shelves');
export const reopen = (s: GameState, emit: Emit) => reopens(s) && beginLibrary(s, emit);
/** The Fire desk. Needs Shelves staffed too, or nobody would open the next library. New endings always wait for you in the pile. */
export function autoBurn(s: GameState, emit: Emit): 'stopped' | 'burned' | void {
  if (s.phase !== 'writing') return 'stopped';
  if (s.below.on === 1) return; // nobody burns a library that's halfway down the stairs
  const c = s.characters;
  if (!staffed(s, 'fire') || !staffed(s, 'shelves') || !canBurn(s) || c.fireHold) return;
  if (!fireDue(s)) return;
  const res = burn(s, null, emit, true);
  if (!res) return;
  emit({ type: 'autoburn', ash: res.ash });
  beginLibrary(s, emit);
  return 'burned';
}
/** Up to three people whose stories you own and who haven't been met. */
export function offers(s: GameState): string[] {
  const c = s.characters, left = PEOPLE.filter(p => !c.met[p.id] && s.shelves.owned[p.from]);
  const spin = (c.forgets * 7 + s.wing.unwrites * 3) % Math.max(1, left.length);
  return [...left.slice(spin), ...left.slice(0, spin)].slice(0, 3).map(p => p.id);
}
