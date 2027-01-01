import '@fontsource/im-fell-english/400.css';
import '@fontsource/im-fell-english/400-italic.css';
import '@fontsource/alegreya-sans/400.css';
import '@fontsource/alegreya-sans/700.css';
import './style.css';
import { CURSE } from '../content/curses';
import { AFTER, LAST_PAGE } from '../content/lastpage';
import { PERSON, type Job } from '../content/people';
import { SET } from '../content/sets';
import { CLUES } from '../content/clues';
import { ENDING } from '../content/endings';
import { PAIR } from '../content/pairs';
import { STORIES } from '../content/stories';
import { advance, affordable, closeBook, goAway, hire, moveCandle, press, toggleLamp, type AwayReport } from '../core/engine';
import { beginLibrary, burn, buyNode, canBurn, keepable, placeEnding, refundTree, takeEnding } from '../core/shelves';
import { fmt, fmtTime, hideNumbers } from '../core/num';
import { assign, train } from '../core/people';
import { buyAuthor, buyDeep, buyLater, decreeProblem, endStory, forget, lastReady, toggleClause, toggleCurse, unwrite } from '../core/resets';
import { SaveError, SaveFile, exportCode, importCode } from '../core/save';
import { rulesOf } from '../core/rules';
import { newGame } from '../core/state';
import type { GameEvent, GameState, HelperId, Stage } from '../core/types';
import { burnPage } from './fire';
import { ICON } from './icons';
import { esc, paint } from './morph';
import { PageView } from './page';
import { authorTab, charactersTab, forgetDialog, unwriteDialog, wingTab } from './rooms';
import { scratch, thump } from './sound';
import { bulkBar, burnBar, burnDialog, extras, nextPanel, rows, shelvesTab, spines, type View } from './views';

const q = new URLSearchParams(location.search), test = q.has('test');
const file = new SaveFile(localStorage, test ? 'last-library-test' : 'last-library');
const view: View = { tab: 'desk', bulk: 1, picked: null, open: null, person: null, test, speed: 1 };
let s: GameState = newGame(Date.now()), busy = false, asleep = false, choice: string | null = null;

// ---------- frame ----------
document.getElementById('app')!.innerHTML = `
<header class="top"><nav id="tabs" aria-label="Rooms"></nav><button id="menu" class="icon" data-act="menu" aria-label="Menu">${ICON.menu}</button></header>
<main>
  <section id="desk">
    <div class="stage"><div id="spines"></div><div id="page" class="page"></div>
      <div class="press"><button id="write" type="button">Write a letter</button><div id="burnbar"></div></div></div>
    <div class="side"><div id="chips" class="chips"></div><div id="rows"></div><div id="bulk"></div></div>
  </section>
  <section id="room" hidden></section>
  <aside id="next" aria-label="Next up"></aside>
</main>
<div id="toasts" role="status" aria-live="polite"></div>
<dialog id="dlg"></dialog>${test ? '<div id="test"></div>' : ''}`;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const page = new PageView($('page')), dlg = $<HTMLDialogElement>('dlg');

// ---------- telling the player things ----------
function toast(title: string, text: string, cls = '') {
  const el = document.createElement('div');
  el.className = `toast ${cls}`; el.innerHTML = `<b>${esc(title)}</b><span>${esc(text)}</span>`;
  const box = $('toasts'); box.append(el);
  while (box.children.length > 3) box.firstChild!.remove();
  setTimeout(() => el.classList.add('out'), 6500); setTimeout(() => el.remove(), 7200);
}
function onEvent(e: GameEvent) {
  if (e.type === 'ending') toast(ENDING[e.id].title, `The ending came: ${STORIES[e.id].end}`, 'ending');
  if (e.type === 'pair') toast(PAIR[e.id].title, `These two belong together. ${PAIR[e.id].rule}`, 'pair');
  if (e.type === 'clue') toast('A scrap that wouldn’t burn', CLUES.find(c => c.id === e.id)!.title, 'clue');
  if (e.type === 'scene') { const p = PERSON[e.id]; toast(p.name, p.scenes[e.scene - 1], 'scene'); }
  if (e.type === 'curse') toast(`${CURSE[e.id].title}, beaten`, CURSE[e.id].reward, 'curse');
  if (e.type === 'set') toast(`${SET[e.id].title}, complete`, SET[e.id].reward, 'pair');
  if (e.type === 'decree') toast(`Library ${e.library} is written`, `${fmt(e.authority)} Authority.`, 'pair');
  if (e.type === 'book' && s.settings.sound && document.visibilityState === 'visible') thump();
}
function letterFromAway(a: AwayReport) {
  const lines = a.banked ? ['The library was still ash, so nobody could start. They will make up the time as soon as you begin.']
    : [a.books ? `${fmt(a.books)} ${a.books === 1 ? 'book was' : 'books were'} finished and ${fmt(a.words)} words written.` : `${fmt(a.words)} words were written.`,
      ...(a.ash.gte(1) ? [a.burnt ? `Your people burned libraries while you were gone, for ${fmt(a.ash)} ash in all.` : `There are ${fmt(a.ash)} more ash in it, if it came to that.`] : []), ...(a.oil > 1 ? [`The lamp gained ${fmtTime(a.oil)} of oil.`] : []),
      ...a.endings.map(e => `“${ENDING[e].title}” found its ending.`)];
  show(`<h2>While you were away</h2><p class="sub">${fmtTime(a.real)}</p>${lines.map(l => `<p>${esc(l)}</p>`).join('')}<div class="acts"><button class="big" data-act="cancel">Back to the desk</button></div>`, 'note');
}
function show(html: string, cls = '') { dlg.className = cls; dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const closeDlg = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });

// ---------- drawing ----------
let lastTab = '';
function draw() {
  const R = s.stats.reveal;
  const tabs = [['desk', 'Desk'], ...(R.shelves ? [['shelves', 'Shelves']] : []), ...(R.characters ? [['characters', 'Characters']] : []), ...(R.wing ? [['wing', 'Forbidden Wing']] : []), ...(R.author ? [['author', 'The Author']] : [])];
  paint($('tabs'), tabs.length > 1 ? tabs.map(([id, n]) => `<button data-k="${id}" data-act="go:${id}" ${view.tab === id ? 'aria-current="page"' : ''}>${n}</button>`).join('') : '');
  const blind = s.phase === 'writing' && rulesOf(s).blind;
  hideNumbers(blind); document.body.classList.toggle('blind', blind);
  document.body.dataset.room = view.tab;
  const desk = view.tab === 'desk';
  if (lastTab !== view.tab) { lastTab = view.tab; $('desk').hidden = !desk; $('room').hidden = desk; window.scrollTo(0, 0); $('tabs').querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  document.body.classList.toggle('opening', !R.quill);
  document.body.classList.toggle('dark', !s.desk.candle && !!R.candle && !s.desk.wander);
  if (desk) {
    paint($('rows'), rows(s, view)); paint($('chips'), extras(s)); paint($('bulk'), bulkBar(s, view)); paint($('burnbar'), burnBar(s)); paint($('spines'), spines(s));
    $('write').textContent = R.words ? 'Write' : 'Write a letter';
  } else paint($('room'), (view.tab === 'shelves' ? shelvesTab : view.tab === 'characters' ? charactersTab : view.tab === 'wing' ? wingTab : authorTab)(s, view));
  paint($('next'), nextPanel(s, view));
  hideNumbers(false);
  if (test) paint($('test'), `<b>Test save</b>${[1, 10, 60, 600].map(x => `<button data-act="speed:${x}" aria-pressed="${view.speed === x}">×${x}</button>`).join('')}<button data-act="skip:1">+1h away</button><button data-act="skip:8">+8h away</button>${['day2', 'day4', 'day10', 'day20', 'day27', 'day30'].map(d => `<button data-act="jump:${d}">${d.replace('day', 'Day ')}</button>`).join('')}<button data-act="fresh">Start over</button>`);
}

// ---------- what taps do ----------
const acts: Record<string, (a: string, b: string) => void> = {
  hire: id => { const n = view.bulk === 'max' ? Math.max(1, affordable(s, id as HelperId)) : view.bulk; hire(s, id as HelperId, n, onEvent); },
  bulk: b => { view.bulk = b === 'max' ? 'max' : (Number(b) as 1 | 10); },
  candle: st => {
    const stage = st as Stage, r = rulesOf(s), d = s.desk;
    if (r.second) { if (!d.placed || (!r.fixed && d.candle !== stage && d.wander)) moveCandle(s, stage); else moveCandle(s, d.wander === stage ? null : stage, 'wander'); }
    else moveCandle(s, d.candle === stage ? null : stage);
  },
  close: () => { closeBook(s, onEvent); }, lamp: () => { toggleLamp(s); },
  go: tab => { if (tab === 'burn') { view.tab = 'desk'; acts.burn('', ''); } else if (tab === 'desk' || s.stats.reveal[tab]) { view.tab = tab; view.person = null; } },
  pin: (size, id) => { if (s.goals.pins[size] === id) delete s.goals.pins[size]; else s.goals.pins[size] = id; },
  read: id => { view.open = view.open === id ? null : id; },
  pick: id => { view.picked = view.picked === id ? null : id; if (view.picked) { const i = s.shelves.slots.findIndex(x => !x); if (i >= 0 && placeEnding(s, id, i)) view.picked = null; } },
  slot: i => { if (view.picked && placeEnding(s, view.picked, Number(i))) view.picked = null; },
  take: id => { takeEnding(s, id); },
  node: id => { if (buyNode(s, id)) save(); }, refund: () => { refundTree(s); },
  deep: () => { buyDeep(s); }, later: id => { if (buyLater(s, id)) save(); }, author: id => { if (buyAuthor(s, id)) save(); },
  person: id => { view.person = view.person === id ? null : id; if (view.person) $('room').scrollIntoView({ block: 'start' }); }, train: id => { train(s, id); },
  seat: (job, id) => { if (id) assign(s, id, job as Job); else assign(s, s.characters.jobs[job], null); view.person = null; save(); },
  fireat: n => { s.characters.fireAt = Math.max(0, s.characters.fireAt + Number(n)); },
  plan: st => { const c = s.characters, t = st as Stage; c.plan = c.plan.includes(t) ? c.plan.filter(x => x !== t) : [...c.plan, t]; c.nextLight = 0; },
  curse: id => { toggleCurse(s, id); }, clause: id => { toggleClause(s, id); },
  forgetask: () => { choice = null; show(forgetDialog(s, null), 'burning-q'); }, meet: id => { choice = id; paint(dlg, forgetDialog(s, choice)); },
  forget: () => void wash('forget', () => { const g = forget(s, choice, onEvent); choice = null; return g === null ? null : { tab: 'characters', say: `<h2>The library forgets</h2><p>For a moment nobody can remember what the building is for. Then someone finds the kettle.</p><p class="sub">You gain ${g} memories.</p>` }; }),
  unwriteask: () => show(unwriteDialog(s)),
  unwrite: () => void wash('unwrite', () => { const g = unwrite(s, onEvent); return g === null ? null : { tab: 'wing', say: `<h2>Unwritten</h2><p>The letters climb back up into the pen. Behind where they were, there is a corridor, and it’s longer than the building.</p><p class="sub">You gain ${g} whispers.</p>` }; }),
  lastask: () => { if (lastReady(s)) lastPage(); }, lastkey: () => typeLast(),
  ending: () => { endStory(s, onEvent); view.tab = 'author'; save(); show(`<h2>The Author</h2><p>${esc(AFTER)}</p><p class="sub">Write a decree, and the next library will obey it.</p><div class="acts"><button class="big" data-act="cancel">Begin</button></div>`, 'note'); },
  begin: () => { const no = s.author.ended && decreeProblem(s, s.author.decree); if (no) { view.tab = 'author'; toast('That decree can’t stand', no); return; } beginLibrary(s, onEvent); view.picked = null; view.tab = 'desk'; save(); },
  burn: () => { if (!canBurn(s)) return; const o = keepable(s).filter(x => x.ok); choice = o.length === 1 ? o[0].id : null; show(burnDialog(s, choice), 'burning-q'); },
  keep: id => { choice = id; paint(dlg, burnDialog(s, choice)); },
  ignite: () => { void ignite(); }, cancel: closeDlg,
  menu: () => menu(), sound: () => { s.settings.sound = !s.settings.sound; menu(); if (s.settings.sound) scratch(); }, calm: () => { s.settings.calm = !s.settings.calm; menu(); },
  copy: () => { const t = $<HTMLTextAreaElement>('code'); t.value = exportCode(s); t.select(); navigator.clipboard?.writeText(t.value).then(() => note('Copied. Keep it somewhere safe.'), () => note('Select the text above and copy it.')); },
  savefile: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportCode(s)], { type: 'text/plain' })); a.download = `last-library-${new Date().toISOString().slice(0, 10)}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); note('Saved to your downloads.'); },
  check: () => tryImport(($('code') as HTMLTextAreaElement).value), load: () => { if (!incoming) return; file.backup(Date.now()); s = incoming; incoming = null; s.stats.lastSeen = Date.now(); busy = false; view.tab = s.phase === 'shelving' ? 'shelves' : 'desk'; closeDlg(); save(); toast('Save loaded', 'Your previous game was kept as a backup.'); },
  wipe: () => show('<h2>Start from a blank page?</h2><p>This erases your whole library. Copy a save first if there’s any chance you’ll want it back.</p><div class="acts"><button class="link" data-act="menu">Go back</button><button class="big fire-go" data-act="fresh">Erase everything</button></div>'),
  fresh: () => { file.wipe(); s = newGame(Date.now()); view.tab = 'desk'; closeDlg(); save(); },
  wake: () => { claim(); location.reload(); },
  speed: x => { view.speed = Number(x); }, skip: h => { const a = goAway(s, Number(h) * 3600, onEvent); if (a) letterFromAway(a); },
  jump: d => { void fetch(`./jumps/${d}.txt`).then(r => r.text()).then(t => { s = importCode(t); s.stats.lastSeen = Date.now(); view.tab = s.phase === 'shelving' ? 'shelves' : 'desk'; save(); }); },
};
document.addEventListener('click', e => {
  const b = (e.target as Element).closest?.('[data-act]');
  if (!b || b.getAttribute('aria-disabled') === 'true' || busy) return;
  const [name, a = '', ...rest] = b.getAttribute('data-act')!.split(':');
  acts[name]?.(a, rest.join(':')); draw();
});

async function ignite() {
  const opts = keepable(s).filter(o => o.ok);
  if (opts.length && !choice) return;
  closeDlg(); busy = true; view.tab = 'desk'; letGo(); draw();
  const first = s.shelves.burns === 0, calm = s.settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('page').scrollIntoView({ block: 'center' });
  await burnPage(page, { seconds: calm ? 1.6 : first ? 6.5 : s.shelves.burns < 6 ? 5 : 4, calm, sound: s.settings.sound });
  const r = burn(s, choice, onEvent);
  busy = false; choice = null; view.picked = null;
  if (!r) return;
  view.tab = 'shelves'; save(); draw();
  const k = r.kept;
  show(`<h2>${k ? 'One story stayed whole' : 'Everything went'}</h2>${k ? `<blockquote class="saved"><b>${esc(ENDING[k].title)}</b>${esc(STORIES[k].end)}</blockquote><p>${esc(ENDING[k].rule(1 + 0.2 * (s.shelves.owned[k].edition - 1)))}</p>` : ''}<p class="sub">${fmt(r.ash)} ash from ${r.books} ${r.books === 1 ? 'book' : 'books'}.</p><div class="acts"><button class="big" data-act="cancel">Go to the shelves</button></div>`, 'note');
}

/** Forget and Unwrite: the page goes white (or black), and something else is there afterwards. */
async function wash(kind: string, change: () => { tab: string; say: string } | null) {
  closeDlg(); busy = true; letGo();
  const el = document.createElement('div'); el.className = `wash ${kind}`; document.body.append(el);
  if (kind === 'forget') for (let i = 0; i < 60; i++) { const g = document.createElement('i'); g.textContent = 'the library forgets its words'[i % 29]; g.style.cssText = `left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;animation-delay:${(i % 12) * 0.08}s`; el.append(g); }
  await new Promise(r => setTimeout(r, s.settings.calm ? 500 : 1900));
  const r = change(); busy = false;
  el.classList.add('gone'); setTimeout(() => el.remove(), 900);
  if (!r) return;
  view.tab = r.tab; view.picked = null; save(); draw();
  show(`${r.say}<div class="acts"><button class="big" data-act="cancel">Go on</button></div>`, 'note');
}
let typed = 0;
function lastPage() { typed = 0; show(`<h2 class="sr">The last page</h2><div id="final"></div><div class="acts"><button class="link" data-act="cancel">Not yet</button><button class="big" id="lastkey" data-act="lastkey">Write</button></div>`, 'note final'); drawLast(); }
function drawLast() {
  const end = typed >= LAST_PAGE.length, el = document.getElementById('final');
  if (!el) return;
  paint(el, LAST_PAGE.slice(0, typed).split('\n\n').map(p => `<p>${esc(p)}</p>`).join(''));
  const b = $('lastkey'); b.textContent = end ? 'Close the book' : 'Write'; b.dataset.act = end ? 'ending' : 'lastkey';
  dlg.scrollTop = dlg.scrollHeight;
}
function typeLast() { const next = LAST_PAGE.indexOf(' ', typed + 5); typed = next < 0 ? LAST_PAGE.length : next + 1; if (s.settings.sound) scratch(); drawLast(); }

// ---------- menu and saves ----------
let incoming: GameState | null = null;
function menu() {
  show(`<h2>The Last Library</h2>
  <div class="opts"><button class="chip act" data-act="sound" aria-pressed="${s.settings.sound}">Sound: ${s.settings.sound ? 'on' : 'off'}</button><button class="chip act" data-act="calm" aria-pressed="${s.settings.calm}">Calmer fire: ${s.settings.calm ? 'on' : 'off'}</button></div>
  <h3>Your save</h3><p class="sub">The game saves itself in this browser every few seconds. To move to another device, or to be safe, copy your save and paste it there. Some phones clear sites you haven’t opened for a week, so adding this page to your Home Screen helps.</p>
  <label for="code">Save code</label><textarea id="code" data-own rows="3" spellcheck="false" placeholder="Paste a save code here to load it"></textarea><p id="codenote" role="status"></p>
  <div class="opts"><button class="chip act" data-act="copy">Copy my save</button><button class="chip act" data-act="savefile">Download it</button><button class="chip act" data-act="check">Load this code</button></div>
  <div class="acts"><button class="link" data-act="wipe">Start over</button><button class="big" data-act="cancel">Done</button></div>`, 'menu');
}
const note = (t: string) => { const n = document.getElementById('codenote'); if (n) n.textContent = t; };
function tryImport(code: string) {
  if (!code.trim()) return note('Paste a save code above first.');
  try {
    incoming = importCode(code);
    const i = incoming;
    show(`<h2>Load this save?</h2><p>${i.shelves.burns} ${i.shelves.burns === 1 ? 'fire' : 'fires'}, ${Object.keys(i.shelves.owned).length} endings, ${Object.keys(i.shelves.pairs).length} special pairs, ${fmt(i.shelves.totalAsh)} ash in all.</p><p class="sub">It replaces the game in this browser. The current one is kept as a backup.</p><div class="acts"><button class="link" data-act="menu">Keep my game</button><button class="big" data-act="load">Load it</button></div>`);
  } catch (e) { note(e instanceof SaveError ? e.message : 'This code can’t be read. Copy the whole thing and try again.'); }
}
let warned = false;
function save() { if (asleep) return; if (!file.write(s, Date.now()) && !warned) { warned = true; toast('Can’t save here', 'This browser is refusing to store your game. Use the menu to copy your save.'); } }

// Only the newest browser tab may save.
const me = `${Date.now()}-${Math.random()}`, ownerKey = `${test ? 'last-library-test' : 'last-library'}:owner`;
const claim = () => { try { localStorage.setItem(ownerKey, me); } catch { /* storage is off */ } };
window.addEventListener('storage', e => { if (e.key === ownerKey && e.newValue && e.newValue !== me && !asleep) { save(); asleep = true; letGo(); show('<h2>Open somewhere else</h2><p>The library is open in another tab, so this one has stopped to keep your save safe.</p><div class="acts"><button class="big" data-act="wake">Use this one</button></div>'); } });
dlg.addEventListener('cancel', e => { if (asleep) e.preventDefault(); });

// ---------- pressing ----------
const write = $('write'); let holding = false, nextAuto = 0;
function onePress() {
  if (busy || asleep || s.phase !== 'writing') { if (s.phase === 'shelving') { view.tab = 'shelves'; draw(); } return; }
  press(s, onEvent);
  if (s.settings.sound) scratch();
  write.classList.remove('tap'); void write.offsetWidth; write.classList.add('tap');
}
function letGo() { holding = false; }
write.addEventListener('pointerdown', e => { if (e.button) return; onePress(); holding = true; nextAuto = performance.now() + 320; });
for (const ev of ['pointerup', 'pointercancel', 'blur'] as const) window.addEventListener(ev, letGo);
write.addEventListener('contextmenu', e => e.preventDefault());
write.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onePress(); } });
document.addEventListener('keydown', e => { if (e.key === ' ' && e.target === document.body && view.tab === 'desk') { e.preventDefault(); onePress(); } });

// ---------- time ----------
let last = Date.now(), drawn = 0, savedAt = 0;
function catchUp() {
  const now = Date.now(), gap = (now - last) / 1000; last = now;
  if (gap <= 0 || asleep) return;
  if (gap < 5) { advance(s, Math.min(gap, 5) * view.speed, onEvent); if (!dlg.open) s.stats.playTime += gap; return; }
  const a = goAway(s, gap, onEvent);
  if (a && gap > 300 && !busy && !dlg.open) letterFromAway(a);
}
function loop(t: number) {
  const before = last;
  if (!busy) catchUp(); else last = Date.now();
  if (holding && t >= nextAuto) { nextAuto = t + 200; onePress(); }
  if (!busy && view.tab === 'desk') page.update(s, Math.min(0.1, (last - before) / 1000), s.settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!busy && t - drawn > 100) { drawn = t; draw(); }
  if (Date.now() - savedAt > 10000 && !busy) { savedAt = Date.now(); save(); }
  requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => { letGo(); if (document.visibilityState === 'hidden') save(); });
window.addEventListener('pagehide', save);

// ---------- start ----------
claim();
try {
  const l = file.load();
  if (l.state) { s = l.state; last = s.stats.lastSeen || Date.now(); if (last > Date.now()) last = Date.now(); if (s.phase === 'shelving') view.tab = 'shelves'; }
  if (l.note) toast('About your save', l.note);
} catch (e) { asleep = true; show(`<h2>This page is out of date</h2><p>${esc((e as Error).message)}</p><div class="acts"><button class="big" data-act="wake">Refresh</button></div>`); }
void navigator.storage?.persist?.();
draw(); requestAnimationFrame(loop);
if (test) Object.assign(window, { library: { get s() { return s; }, set s(v: GameState) { s = v; }, view, draw } });
