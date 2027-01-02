import '@fontsource/im-fell-english/400.css';
import '@fontsource/im-fell-english/400-italic.css';
import '@fontsource/alegreya-sans/400.css';
import '@fontsource/alegreya-sans/700.css';
import './style.css';
import './room.css';
import { CURSE } from '../content/curses';
import { AFTER, LAST_PAGE } from '../content/lastpage';
import { PERSON, type Job } from '../content/people';
import { SET } from '../content/sets';
import { CLUES } from '../content/clues';
import { ENDING } from '../content/endings';
import { PAIR } from '../content/pairs';
import { STORIES } from '../content/stories';
import { advance, affordable, closeBook, goAway, hire, moveCandle, press, toggleLamp, type AwayReport } from '../core/engine';
import { beginLibrary, burn, buyNode, halfBurn, canBurn, keepable, placeEnding, refundTree, takeEnding, shelvePair } from '../core/shelves';
import { fmt, fmtTime, hideNumbers } from '../core/num';
import { assign, reopen, train, FIRE_STEP, setFire } from '../core/people';
import { buyAuthor, buyDeep, buyLater, decreeProblem, endStory, forget, lastReady, toggleClause, toggleCurse, unwrite } from '../core/resets';
import { SaveError, SaveFile, exportCode, importCode } from '../core/save';
import { rulesOf, storyStrength } from '../core/rules';
import { newGame } from '../core/state';
import type { GameEvent, GameState, HelperId, Stage } from '../core/types';
import { cover, portrait } from './art';
import { tome } from './charredart';
import { doorStrip, foundWords, readerDialog } from './door';
import { pageRule, pageTitle } from '../content/pages';
import { titleText } from '../content/words';
import { fillAll, fillGap, inkPage, pinPage } from '../core/charred';
import { lend, readerFor, sendAway } from '../core/readers';
import { burnPage } from './fire';
import * as fx from './fx';
import { ICON } from './icons';
import { esc, paint } from './morph';
import { PageView } from './page';
import { authorTab, charactersTab, forgetDialog, unwriteDialog, wingTab } from './rooms';
import { Scene, textures } from './scene';
import { PET, TIERS } from '../content/pets';
import { NIGHT_POST } from '../content/fusions';
import { bringOut, sendHome, feed, feedBook, fuse, leaning, onDesk, part } from '../core/pets';
import { afterFire, petsTab, wokeUp } from './pets';
import { GENRE, TOGETHER, pct } from '../content/genres';
import { chooseGenre, genresOpen, staysAt } from '../core/genres';
import { PLANT } from '../content/garden';
import { MANAGER } from '../content/managers';
import { dig, gardenTick, movePlant, pickPlant, plant, pourInk, pressGarden, tuckPlant } from '../core/garden';
import { partsOf, staffTick, toggleManager } from '../core/managers';
import { gardenTab, pressDialog } from './garden';
import { plantArt } from './gardenart';
import { sidePanel } from './sidepanel';
import { managerCard, managerFace } from './managers';
import { genreScene } from './genreart';
import { Tips, candleChange, guide, without } from './tips';
import { pet } from './petart';
import { PLATFORM, townTab } from './town';
import { KNACK, POST, RUNAWAYS } from '../content/rail';
import { HOUSES } from '../content/town';
import { canHalf, dismiss, sit, tempt, type Seat } from '../core/powers';
import { depart, departReady, offer, place, placeTitle } from '../core/rail';
import { powerArt, skyline, train as trainArt } from './railart';
import { arrival, ticketDialog } from './train';
import { sky } from './townart';
import { build, edition, moveBuilding, raise } from '../core/town';
import { bell, chime, clink, creak, flip, knock, scratch, thump, whoosh } from './sound';
import { bulkBar, burnBar, burnDialog, closeRibbon, extras, nextPanel, rows, shelvesTab, spines, type View } from './views';
import './place.css';
import { hasPlace, placeTab } from './places';
import { callerNow, crewNow, firesNow, paneNow, soot, spotsNow, wallsNow } from './deskroom';
import { BLAZE, flame } from './deskart';

const q = new URLSearchParams(location.search), test = q.has('test');
const file = new SaveFile(localStorage, test ? 'last-library-test' : 'last-library');
const view: View = { tab: 'desk', bulk: 1, picked: null, open: null, person: null, plot: null, bed: null, moving: null, seating: null, test, speed: 1, room: false, peek: null, look: null };
let s: GameState = newGame(Date.now()), busy = false, asleep = false, choice: string | null = null;

// ---------- frame ----------
document.getElementById('app')!.innerHTML = `
<header class="top"><nav id="tabs" aria-label="Rooms"></nav><button id="ask" class="icon" data-act="ask" aria-label="What does this do?" aria-pressed="false">${ICON.ask}</button><button id="menu" class="icon" data-act="menu" aria-label="Menu">${ICON.menu}</button></header>
<main>
  <section id="desk">
    <div id="roomart" aria-hidden="true"><div id="walls"></div><div id="window"></div><div id="caller"></div><div id="soot"></div><div id="fires"></div><div id="crew"></div><div id="gloom"></div>
      <div id="inferno">${BLAZE.map(([x, y, k], i) => `<span style="left:${x}px;top:${y}px;--k:${k};--d:${((i * 0.37) % 1.9).toFixed(2)}s">${flame(i)}</span>`).join('')}</div></div>
    <div id="spots"></div>
    <div class="stage"><div id="spines"></div><div id="page" class="page"></div>
      <div class="press"><button id="write" type="button">Write a letter</button><div id="burnbar"></div><div id="ribbon"></div></div></div>
    <div class="side"><div id="door"></div><div id="chips" class="chips"></div><div id="rows"></div><div id="bulk"></div></div>
    <div id="rail"><div id="peeks"></div></div>
  </section>
  <nav id="jump" aria-label="On this page" hidden></nav>
  <section id="room" hidden></section>
  <aside id="next" aria-label="Next up"></aside>
</main>
<div id="toasts" role="status" aria-live="polite"></div>
<dialog id="dlg"></dialog>${test ? '<div id="test"></div>' : ''}`;
textures(); const scene = new Scene();
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const page = new PageView($('page')), dlg = $<HTMLDialogElement>('dlg');

// ---------- telling the player things ----------
const play = (f: () => void) => { if (s.settings.sound && document.visibilityState === 'visible') f(); };
const calmNow = () => s.settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
let flipAt = 0; page.onFlip = () => { if (performance.now() - flipAt > 1500 && view.tab === 'desk') { flipAt = performance.now(); play(flip); } };
function toast(title: string, text: string, cls = '', art = '') {
  const el = document.createElement('div');
  el.className = `toast ${cls}`; el.innerHTML = `${art}<b>${esc(title)}</b><span>${esc(text)}</span>`;
  const box = $('toasts'); box.append(el);
  while (box.children.length > 3) box.firstChild!.remove();
  setTimeout(() => el.classList.add('out'), 6500); setTimeout(() => el.remove(), 7200);
}
let flaring = 0;
function onEvent(e: GameEvent) {
  if (e.type === 'ending') toast(ENDING[e.id].title, `The ending came: ${STORIES[e.id].end}`, 'ending', cover(e.id)), play(chime);
  if (e.type === 'autoburn' && !away && e.ash.gt(0)) { const b = $('burnbar').getBoundingClientRect(); if (b.width && b.top < innerHeight) { fx.rise(b.left + b.width / 2, b.top - 14, `+${fmt(e.ash)} ash`, '#ffc27a'); fx.sparks(b.left + b.width / 2, b.top - 40, 26, '#ff8a34', 1.4); } $('desk').classList.add('flare'); clearTimeout(flaring); flaring = window.setTimeout(() => $('desk').classList.remove('flare'), 900); }
  if (e.type === 'pair') toast(PAIR[e.id].title, `These two belong together. ${PAIR[e.id].rule}`, 'pair', cover(PAIR[e.id].of[0])), play(chime);
  if (e.type === 'clue') toast('A scrap that wouldn’t burn', CLUES.find(c => c.id === e.id)!.title, 'clue');
  if (e.type === 'scene') { const p = PERSON[e.id]; toast(p.name, p.scenes[e.scene - 1], 'scene', portrait(e.id)); play(bell); }
  if (e.type === 'curse') toast(`${CURSE[e.id].title}, beaten`, CURSE[e.id].reward, 'curse', cover(e.id, 1, 'hex')), play(bell);
  if (e.type === 'set') toast(`${SET[e.id].title}, complete`, SET[e.id].reward, 'pair');
  if (e.type === 'decree') toast(`Library ${e.library} is written`, `${fmt(e.authority)} Authority.`, 'pair');
  if (e.type === 'page') { const [a, b] = e.id.split(' '); toast(`“${pageTitle(e.id)}” is whole again`, pageRule(e.id), 'pair tomed', tome(a, b, 'mini')); play(bell); }
  if (e.type === 'knock') { play(knock); news.push(`${readerFor(e.want, s.readers.visit?.who).who} knocked, and is waiting at the door.`); }
  if (e.type === 'returned') { const r = readerFor(e.want, e.who), [a, b] = e.want.split(' '), name = b ? titleText(a, b) : ENDING[a].title; news.push(`“${name}” came back with a note in the margin: “${r.note}”`);
    toast(`“${name}” is back`, `In the margin: “${r.note}”${e.ash.gt(0) ? ` They left ${fmt(e.ash)} ash in an envelope.` : ' It’s a tenth stronger.'}`, b ? 'ending tomed' : 'ending', b ? tome(a, b, 'mini') : cover(a)); play(chime); }
  if (e.type === 'reveal' && e.id === 'town') { toast('There’s a street outside', `People have started reading your books by lamplight. ${matchMedia('(hover: hover)').matches ? 'Town is at the top left now.' : 'Swipe right from the desk, or tap Town, to go and look.'}`, 'clue'); play(creak); news.push('Somebody has propped the front door open. There’s a street out there.'); }
  if (e.type === 'runaway') { const line = KNACK[HOUSES[e.id]?.likes ?? 'inn'].rule; news.push(`${RUNAWAYS[e.id]} climbed out of a book and asked for a job.`); if (!away) { toast(RUNAWAYS[e.id], `They’ve climbed out of “${ENDING[e.id]?.title}” and would like a job. ${line}`, 'pair', cover(e.id)); play(creak); } }
  if (e.type === 'nextdoor' && !away) toast('Next door burned', `They’ve sent ${fmt(e.ash)} ash round in a bucket.`, 'tiny'), play(whoosh);
  if (e.type === 'post') { const text = POST[e.place]?.[e.index] ?? ''; news.push(`A letter from ${placeTitle(e.place).replace('The ', 'the ')}: “${text}”`); if (!away) { toast(`A letter from ${placeTitle(e.place).replace('The ', 'the ')}`, `${text} There’s ${fmt(e.light)} lamplight folded inside.`, 'letter'); play(knock); } }
  if (e.type === 'hatch') { const p = PET[e.id]; news.push(`The egg hatched. It’s a ${p.title.toLowerCase()}.`); if (!away) { toast(`It’s a ${p.title.toLowerCase()}`, `${p.say} ${p.rule(0.5)}`, 'petnews', pet(e.id, 1)); play(chime); } }
  if (e.type === 'grown') { const p = PET[e.id]; news.push(`The ${p.title.toLowerCase()} ${e.stage > 2 ? 'is fully grown' : 'has grown'}.`); if (!away) { toast(`The ${p.title.toLowerCase()} has grown`, e.stage > 2 ? 'Fully grown, and strong. Between libraries, it could eat a story and learn from it.' : 'It’s bigger and better at everything.', 'petnews', pet(e.id, e.stage)); play(chime); } }
  if (e.type === 'petclimb') { const p = PET[e.id]; toast(`The ${p.title.toLowerCase()} is ${TIERS[e.tier]} now`, e.tier === 2 ? p.twist.text : 'It’s stronger, and knows it.', 'petnews', pet(e.id)); play(bell); }
  if (e.type === 'petlevel') { if (!away && e.level % 10 && (onDesk(s) as string[]).includes(e.id)) { leveled = e.level; levelWho = e.id; } if (away) news = [...news.filter(x => !x.startsWith(`The ${PET[e.id].title.toLowerCase()} reached`)), `The ${PET[e.id].title.toLowerCase()} reached level ${e.level}.`]; }
  if (e.type === 'nightpost') news.push(`The night post came: “${NIGHT_POST[e.index]}” There was ${fmt(e.ash)} ash and ${fmt(e.light)} lamplight in the envelope.`);
  if (e.type === 'genre') { const g = GENRE[e.id]; if (e.stays) { news.push(`${g.title} reached level ${e.level}.`); if (!away) { toast(`${g.title}: level ${e.level}`, `You know them so well that ${pct(staysAt(e.level))} of their rule now works in every library.`, 'genrenews', genreScene(e.id)); play(chime); } } else if (!away) learnt = { id: e.id, level: e.level }; }
  if (e.type === 'manager') { const m = MANAGER[e.id]; if (e.part) { news.push(`${m.name} ${e.part === 1 ? `wants to run the ${m.runs}` : `reached level ${e.level}`}.`); toast(e.part === 1 ? m.name : `${m.name}: ${m.tale[e.part - 1][0]}`, e.part === 1 ? `${m.ask} From now on, they’ll hire ${m.runs} for you.` : `They’re level ${e.level}, and there’s more to their story. Tap their picture under the desk.`, 'mgrnews', managerFace(e.id)); play(e.part === 1 ? knock : chime); } }
  if (e.type === 'reveal' && e.id === 'garden') { toast('Something’s growing out the back', 'The burnt words took root. There’s a garden behind the library now.', 'plantnews', plantArt('fire')); news.push('There’s something growing behind the library, where the ash gets tipped.'); play(chime); }
  if (e.type === 'grew') news.push(`The ${PLANT[e.id].title.toLowerCase()} is fully grown.`);
  if (e.type === 'crossed') { const p = PLANT[e.id]; news.push(`Something new came up in the garden: ${p.title.toLowerCase()}.`); if (!away) { toast(p.title, `${p.say}${e.row ? ' It’s pushed the weeds back, too. There’s another row of beds.' : ' It’s in the plant book now, and you can plant it.'}`, 'plantnews', plantArt(e.id)); play(bell); } }
  if (e.type === 'together') { const t = TOGETHER[e.index]; news.push(`All six kinds of story are at level ${t.level}. ${t.text}`); toast(t.title, `All six kinds are at level ${t.level}. ${t.text}`, 'pair'); play(bell); }
  if (e.type === 'book') landed++;
}
let away = false;
/** News that arrives while you're out goes in one letter, not a pile of messages. */
const whileOut = (seconds: number) => { news = []; away = true; try { return goAway(s, seconds, onEvent); } finally { away = false; } };
let news: string[] = [];
function letterFromAway(a: AwayReport) {
  const lines = a.banked ? ['The library was still ash, so nobody could start. They will make up the time as soon as you begin.']
    : [a.books ? `${fmt(a.books)} ${a.books === 1 ? 'book was' : 'books were'} finished and ${fmt(a.words)} words written.` : `${fmt(a.words)} words were written.`,
      ...(a.ash.gte(1) ? [a.burnt ? `Your people burned libraries while you were gone, for ${fmt(a.ash)} ash in all.` : `There are ${fmt(a.ash)} more ash in it, if it came to that.`] : []), ...(a.oil > 1 ? [`The lamp gained ${fmtTime(a.oil)} of oil.`] : []),
      ...a.endings.map(e => `“${ENDING[e].title}” found its ending.`), ...news.slice(-4)]; news = [];
  show(`<h2>While you were away</h2><p class="sub">${fmtTime(a.real)}</p>${lines.map(l => `<p>${esc(l)}</p>`).join('')}<div class="acts"><button class="big" data-act="cancel">Back to the desk</button></div>`, 'note');
}
function show(html: string, cls = '') { dlg.className = cls; dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const closeDlg = () => { if (dlg.open) dlg.close(); };
/** What you pressed down on. Something that moves or is redrawn before you let go still counts, and sliding off it still doesn’t. */
let down: { on: EventTarget | null; act: string; x: number; y: number } | null = null;
document.addEventListener('pointerdown', e => { down = { on: e.target, act: (e.target as Element).closest?.('[data-act]')?.getAttribute('data-act') ?? '', x: e.clientX, y: e.clientY }; }, true);
const slid = (e: MouseEvent, d: { x: number; y: number }) => Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12;
const nowAt = (act: string) => [...document.querySelectorAll<HTMLElement>('[data-act]')].find(b => b.getAttribute('data-act') === act && b.offsetParent) ?? null;
// if it was drawn again in between, a browser sends no click at all (after a touch, it looks again by itself)
document.addEventListener('pointerup', e => { const d = down; if (!d?.act || e.pointerType === 'touch' || (d.on as Node).isConnected || slid(e, d)) return; down = null; nowAt(d.act)?.click(); }, true);
function pressed(e: MouseEvent): Element | null {
  const here = (e.target as Element).closest?.('[data-act]') ?? null, d = down; down = null;
  return !e.detail || !d?.act || here?.getAttribute('data-act') === d.act || slid(e, d) ? here : nowAt(d.act);
}
dlg.addEventListener('click', e => { if (e.target === dlg && (!down || down.on === dlg)) closeDlg(); });

// ---------- drawing ----------
const mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
let learnt: { id: string; level: number } | null = null;
let litUp = '', leveled = 0, levelWho = '', landed = 0, flewAt = 0, lastStory = '';
/** A finished book closes, leaves the desk and slots into the shelf above it. */
function flyBook(story: string) {
  const to = $('spines').querySelector('.spines i:last-child')?.getBoundingClientRect(), now = performance.now();
  if (!to || now - flewAt < 900 || busy) return;
  flewAt = now; const land = mid(to), calm = calmNow();
  if (!calm && !dlg.open) {
    const a = $('page').getBoundingClientRect(), w = Math.min(190, a.width * 0.5), h = w / 0.7, el = document.createElement('div'); el.className = 'flybook'; el.innerHTML = cover(story, 3); el.style.cssText = `width:${w}px;height:${h}px;left:${a.left + (a.width - w) / 2}px;top:${a.top + (a.height - h) / 2}px`; document.body.append(el);
    const dx = land.x - a.left - a.width / 2, dy = land.y - a.top - a.height / 2, k = to.height / h;
    el.animate([{ transform: 'perspective(900px) scale(1.15) rotateX(28deg)', opacity: 0 }, { transform: 'perspective(900px) translateY(-14px) scale(1) rotateX(0deg)', opacity: 1, offset: 0.3, easing: 'cubic-bezier(.6,0,.7,.4)' }, { transform: `perspective(900px) translate(${dx}px, ${dy - 26}px) scale(${k}) rotateY(72deg)`, opacity: 1, offset: 0.9 }, { transform: `perspective(900px) translate(${dx}px, ${dy}px) scale(${k}) rotateY(80deg)`, opacity: 0 }], { duration: 620, fill: 'forwards' }).onfinish = () => { el.remove(); fx.dust(land.x, to.bottom, 14); };
  }
  setTimeout(() => play(thump), calm ? 0 : 560);
}
/** What a tap feels like: each kind of action answers in its own way. */
function feel(act: string, at: DOMRect, was: { helpers: number; slots: string; sock?: DOMRect }) {
  const p = mid(at);
  if (act === 'hire') {
    const now = helpersNow(), gain = now - was.helpers; if (gain <= 0) return;
    play(clink); const tens = Math.floor(now / 10) > Math.floor(was.helpers / 10), x = at.right - 26;
    fx.sparks(x, p.y, tens ? 26 : 9, '#ffcf70', tens ? 1.3 : 0.8); fx.rise(x, at.top + 4, `+${fmt(gain)}`); if (tens) { fx.ring(p.x, p.y, '#ffd98a', at.width * 0.55); play(chime); }
  } else if (act === 'candle') { play(whoosh); if (litUp) fx.rise(at.right + 6, at.top + 2, litUp); litUp = ''; if (was.sock) { const a = mid(was.sock); if (Math.abs(a.y - p.y) > 9) fx.carry(a.x, a.y - 14, p.x, p.y - 14); } fx.sparks(p.x, p.y - 16, 8, '#ffb54d', 0.6); }
  else if (['node', 'later', 'author', 'deep'].includes(act)) { play(whoosh); const col = act === 'later' && view.tab === 'wing' ? '#d3a2ff' : '#ff9d45'; fx.sparks(p.x, p.y, 30, col, 1.3); fx.ring(p.x, p.y, col, at.width * 0.6); }
  else if (['pick', 'slot', 'take'].includes(act)) { if (JSON.stringify(s.shelves.slots) !== was.slots) { play(thump); const t = act === 'pick' ? [...document.querySelectorAll('.slot:not(.empty)')].pop()?.getBoundingClientRect() ?? at : at; fx.dust(mid(t).x, t.bottom, t.width / 3); } else play(clink); }
  else if (act === 'pairup') { play(thump); play(chime); fx.sparks(p.x, p.y, 26, '#ffcf70', 1.1); fx.ring(p.x, p.y, '#ffd98a', at.width * 0.55); }
  else if (act === 'unpair') play(thump);
  else if (act === 'train' || act === 'meet') { play(chime); fx.sparks(p.x, p.y, 18, '#bfe3a8'); }
  else if (act === 'curse') { play(bell); fx.sparks(p.x, p.y, 26, '#c084f5'); fx.ring(p.x, p.y, '#c084f5', 120); }
  else if (act === 'gap') { play(thump); fx.sparks(p.x, p.y, 18, '#ff9d45', 0.9); }
  else if (act === 'fillall' || act === 'inkpage') { play(chime); fx.sparks(p.x, p.y, 28, '#ffcf70', 1.1); fx.ring(p.x, p.y, '#ffd98a', at.width * 0.5); }
  else if (act === 'pinpage') play(clink);
  else if (act === 'build' || act === 'raise') { play(act === 'build' ? thump : chime); const t = document.querySelector('.plot.sel')?.getBoundingClientRect(); if (t) { fx.sparks(mid(t).x, t.top + t.height * 0.5, 30, '#ffd070', 1.3); fx.dust(mid(t).x, t.bottom, t.width / 2); fx.ring(mid(t).x, mid(t).y, '#ffd98a', t.width * 0.7); } }
  else if (act === 'gplant' || act === 'gdig') { play(flip); fx.dust(p.x, at.bottom, at.width / 2); }
  else if (act === 'gpick' || act === 'tuck' || act === 'pour') { play(chime); const col = act === 'pour' ? GENRE[s.garden.on]?.hue ?? '#6fb7c4' : '#6fb7c4'; fx.sparks(p.x, p.y, 26, col, 1.1); fx.ring(p.x, p.y, col, 1); }
  else if (act === 'genre') { play(flip); fx.sparks(p.x, at.top + 44, 20, GENRE[document.activeElement?.getAttribute('data-k') ?? '']?.hue ?? '#ffcf70', 1); fx.dust(p.x, at.bottom, at.width / 3); }
  else if (act === 'plot' || act === 'platform' || act === 'ticket' || act === 'chair') play(clink);
  else if (act === 'sit') play(thump);
  else if (act === 'bring' || act === 'feed' || act === 'part') { play(act === 'feed' ? flip : chime); const t = [...document.querySelectorAll('.petcard.here .pen')].find(x => x.closest('.petcard')?.getAttribute('data-k')?.includes(s.pets.more[s.pets.more.length - 1] || s.pets.out))?.getBoundingClientRect(); if (t) { fx.sparks(mid(t).x, mid(t).y, 22, '#ffb54d', 1.1); fx.dust(mid(t).x, t.bottom, t.width / 3); } }
  else if (act === 'lunch') { play(flip); const t = (document.querySelector('.perch[data-k*=worm]') ?? document.querySelector('.perch'))?.getBoundingClientRect(); if (t) { fx.carry(p.x, p.y, mid(t).x, mid(t).y); setTimeout(() => fx.dust(mid(t).x, t.bottom, 20), 380); } }
  else if (act === 'tempt') { play(flip); fx.dust(p.x, at.bottom, 30); }
  else if (act === 'door') play(creak);
  else if (act === 'seat' || act === 'clause' || act === 'keep') play(clink);
  else if (act === 'begin' || act === 'go' || act === 'read') play(flip);
  else if (act === 'close') { play(thump); fx.sparks(p.x, p.y, 16); }
}
const helpersNow = () => Object.values(s.desk.helpers).reduce((a, b) => a + b, 0);
/** The room is lit from wherever the candle stands. */
function lightRoom() {
  const k = view.tab === 'desk' || docked() ? document.querySelector('.sock.on .candle') ?? $('page') : null, r = k?.getBoundingClientRect();
  if (view.room) lampRoom();
  scene.calm = fx.fx.calm = s.settings.calm; scene.set(view.tab, s.phase === 'shelving', place(s).id); scene.light(...(r ? [r.left + r.width / 2, r.top + r.height * 0.3] : [innerWidth / 2, innerHeight * 0.24]) as [number, number]);
}
/** Room for the desk and another room side by side. */
const wide = matchMedia('(min-width: 1200px)');
/** On a computer the desk is a room. It's drawn on a board 1440 wide, and the board grows or shrinks to fit the window. */
const BOARD = { w: 1440, h: 784 };
let fitted = '', roomy = false;
function fitRoom() {
  const top = document.querySelector<HTMLElement>('.top')!.offsetHeight, w = document.documentElement.clientWidth, h = Math.max(420, innerHeight - top - (test ? $('test').offsetHeight : 0)), tag = `${w} ${h}`; if (tag === fitted) return; fitted = tag;
  const k = Math.min(w / BOARD.w, h / BOARD.h);
  const d = $('desk').style; d.setProperty('--k', k.toFixed(4)); d.setProperty('--x', `${((w - BOARD.w * k) / 2).toFixed(1)}px`); d.setProperty('--y', `${((h - BOARD.h * k) * 0.45).toFixed(1)}px`); document.querySelector('main')!.style.setProperty('--tall', `${h}px`); page.refit();
}
window.addEventListener('resize', () => { fitted = ''; if (view.room || inPlace()) { fitRoom(); draw(); } });
/** What the room shows besides its things: smoke after a fire, the dark, and a fire that may not be lit yet. */
function lampRoom() {
  const d = $('desk').classList; $('soot').style.opacity = String(soot(s));
  d.toggle('inky', s.phase === 'writing' && !!rulesOf(s).dark && !s.desk.candle && !s.desk.wander); d.toggle('nofire', !s.stats.reveal.burn); d.toggle('calm', s.settings.calm); d.toggle('manual', !!closeRibbon(s));
}
/** If the room can’t keep up for six seconds in a row, people stop swaying. */
let frames = 0, since = 0, slow = 0;
function pace(t: number) {
  if (!(view.room || inPlace()) || busy || dlg.open || t - since > 4000) { frames = slow = 0; since = t; return; }
  frames++; if (t - since < 2000) return; slow = frames / (t - since) < 0.04 ? slow + 1 : 0; frames = 0; since = t; if (slow > 2) document.body.classList.add('slowed');
}
function drawRoom() { paint($('walls'), wallsNow(s)); paint($('window'), paneNow(s)); paint($('caller'), callerNow(s)); paint($('fires'), firesNow(s)); paint($('crew'), crewNow(s)); paint($('spots'), spotsNow(s)); paint($('ribbon'), closeRibbon(s)); }
/** Which way each room is from the desk, so the view can slide there. */
const WAY: Record<string, [number, number]> = { town: [-1, 0], desk: [0, 0], shelves: [1, 0], garden: [1, 1], pets: [1, -1], characters: [2, 0], wing: [0, 2], author: [0, -2] };
function slide(from: string, to: string, el: HTMLElement) {
  const a = WAY[from], b = WAY[to]; if (!a || !b || calmNow()) return;
  const x = Math.sign(b[0] - a[0]) * 90, y = Math.sign(b[1] - a[1]) * 60; el.animate([{ translate: `${x}px ${y}px`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
}
/** The desk comes with you into every room but the street, as long as there's something being written. */
const inPlace = () => wide.matches && hasPlace(view.tab);
const docked = () => wide.matches && s.phase === 'writing' && view.tab !== 'desk' && (view.tab !== 'town' || inPlace()) && !!s.stats.reveal.quill;
/** The other rooms have a board of their own, over the slim desk along the bottom. */
function fitPlace() {
  const b = s.phase === 'shelving' ? 84 : 0, d = (docked() ? $('desk').offsetHeight : 0) + b, top = document.querySelector<HTMLElement>('.top')!.offsetHeight, w = document.documentElement.clientWidth, h = Math.max(360, innerHeight - top - d - (test ? $('test').offsetHeight : 0)), k = Math.min(w / 1440, h / 760), m = document.querySelector('main')!.style;
  m.setProperty('--ph', `${h + b}px`); m.setProperty('--ag', `${b}px`); m.setProperty('--wn', String(w)); m.setProperty('--hn', String(h)); m.setProperty('--z', Math.min(1.3, Math.max(1, 0.8 / k)).toFixed(3)); m.setProperty('--pk', k.toFixed(4)); m.setProperty('--px', `${((w - 1440 * k) / 2).toFixed(1)}px`); m.setProperty('--py', `${((h - 760 * k) * 0.55).toFixed(1)}px`);
}
/** Long rooms get a bar that jumps to each part. */
let jumpAt = 0;
function jumpBar() {
  const bar = $('jump'), heads = wide.matches && !inPlace() && view.tab !== 'desk' && view.tab !== 'town' ? [...$('room').querySelectorAll<HTMLElement>('section > h3')].filter(h => h.offsetParent) : [];
  bar.hidden = heads.length < 3; if (bar.hidden) return;
  if (performance.now() > jumpAt) { const tops = heads.map(h => h.getBoundingClientRect().top), past = tops.filter(t => t < 53 + bar.offsetHeight + 60), now = past.length ? tops.indexOf(Math.max(...past)) : 0; /* side by side, the first one wins */ bar.dataset.at = String(Math.max(0, innerHeight + scrollY > document.documentElement.scrollHeight - 4 ? heads.findIndex(h => h.getBoundingClientRect().top > 0) : now)); }
  paint(bar, heads.map((h, i) => `<button data-k="${i}" data-act="jumpto:${i}" ${bar.dataset.at === String(i) ? 'aria-current="true"' : ''}>${esc((h.firstChild?.textContent ?? '').trim().replace(/[?.]$/, ''))}</button>`).join(''));
}
let lastTab = '', street: HTMLElement | null = null;
/** Stepping outside: start at the library door, and let the street fold or unfold if it has changed. */
function walkOut() {
  const el = document.querySelector<HTMLElement>('.street');
  if (el && el !== street) { street = el; el.scrollLeft = el.scrollWidth - el.clientWidth - Math.max(0, 400 - el.clientWidth / 2); const slide = () => $('room').style.setProperty('--sx', `${Math.round(el.scrollLeft)}px`); el.addEventListener('scroll', slide, { passive: true }); slide(); }
  const now = edition(s); if (s.town.seen === now) return;
  const seen = s.town.seen; s.town.seen = now; if (!seen && !s.shelves.slots.some(Boolean)) return;
  const cls = s.phase === 'shelving' ? 'fold' : 'unfold', r = $('room'); r.classList.remove('fold', 'unfold'); void r.offsetWidth; r.classList.add(cls);
  for (let i = 0; i < 4; i++) setTimeout(() => play(flip), 150 + i * 190); setTimeout(() => r.classList.remove(cls), 2600);
}
/** With the desk kept to one side there’s no room for a visitor, so a knock never moves the buttons. The news still says they’re there. */
const placeDoor = (dock: boolean) => { const at = dock ? $('rail') : document.querySelector('.side')!; if ($('door').parentElement !== at) at.prepend($('door')); };
function draw() {
  const R = s.stats.reveal;
  const tabs = [...(R.town ? [['town', 'Town']] : []), ['desk', 'Desk'], ...(R.shelves ? [['shelves', 'Shelves']] : []), ...(R.garden ? [['garden', 'Garden']] : []), ...(R.pets ? [['pets', 'Pets']] : []), ...(R.characters ? [['characters', 'Characters']] : []), ...(R.wing ? [['wing', 'Forbidden Wing']] : []), ...(R.author ? [['author', 'The Author']] : [])];
  paint($('tabs'), tabs.length > 1 ? tabs.map(([id, n]) => `<button data-k="${id}" data-act="go:${id}" ${view.tab === id ? 'aria-current="page"' : ''}>${n}</button>`).join('') : '');
  const blind = s.phase === 'writing' && rulesOf(s).blind;
  hideNumbers(blind); document.body.classList.toggle('blind', blind);
  document.body.dataset.room = view.tab; document.body.dataset.place = place(s).id;
  const desk = view.tab === 'desk', dock = docked(), room = view.room = desk && wide.matches;
  document.body.classList.toggle('docked', dock); placeDoor(dock); if (document.body.classList.toggle('inroom', room) !== roomy) { roomy = room; fitted = ''; } if ((dock || room) !== ($('next').parentElement === $('desk'))) (dock || room ? $('desk') : document.querySelector('main')!).append($('next')); if (room) fitRoom(); else view.peek = null; const placed = inPlace(); document.body.classList.toggle('inplace', placed); if (!placed) view.look = null; $('desk').hidden = !desk && !dock;
  if (lastTab !== view.tab) { const was = lastTab; lastTab = view.tab; if (was) slide(was, view.tab, $(desk ? 'desk' : 'room')); $('room').hidden = desk; window.scrollTo(0, 0); $('room').classList.remove('fold', 'unfold'); $('tabs').querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); const r = $(desk ? 'desk' : 'room'); r.classList.remove('enter'); void r.offsetWidth; if (!room) r.classList.add('enter'); setTimeout(() => r.classList.remove('enter'), 900); }
  document.body.classList.toggle('opening', !R.quill);
  document.body.classList.toggle('dark', !s.desk.candle && !!R.candle && !s.desk.wander);
  if (desk || dock) {
    paint($('door'), doorStrip(s)); paint($('rows'), rows(s, view)); paint($('chips'), extras(s, view)); paint($('bulk'), bulkBar(s, view)); paint($('burnbar'), burnBar(s)); paint($('spines'), spines(s, view)); paint($('peeks'), view.peek ? sidePanel(s, view.peek) : ''); if (room) drawRoom();
    if (desk && landed && s.desk.books) flyBook(lastStory || s.desk.book.story); landed = 0; lastStory = s.desk.book.story;
    if (leveled) { const t = $('spines').querySelector(`.perch[data-k*="${levelWho}"]`)?.getBoundingClientRect(); if (t?.width && !busy) { fx.rise(mid(t).x - 24, t.top - 4, `Level ${leveled}`); fx.sparks(mid(t).x, mid(t).y, 12, '#ffcf70', 0.8); } leveled = 0; }
    if (learnt) { const t = $('chips').querySelector('.gchip')?.getBoundingClientRect(); if (t?.width && !busy) { fx.rise(t.left + 12, t.top, `Level ${learnt.level}`); fx.sparks(t.left + 20, mid(t).y, 12, '#ffcf70', 0.8); } learnt = null; }
    $('write').textContent = R.words ? 'Write' : 'Write a letter';
  }
  if (placed) { landed = 0; fitPlace(); paint($('room'), placeTab(s, view)); }
  else if (!desk) landed = 0, paint($('room'), (view.tab === 'town' ? townTab : view.tab === 'shelves' ? shelvesTab : view.tab === 'pets' ? petsTab : view.tab === 'garden' ? gardenTab : view.tab === 'characters' ? charactersTab : view.tab === 'wing' ? wingTab : authorTab)(s, view));
  if (view.tab === 'town') walkOut();
  paint($('next'), nextPanel(s, view)); jumpBar();
  hideNumbers(false); lightRoom(); tips.tick();
  const dye = GENRE[s.genres.pick]?.hue ?? ''; if (document.body.dataset.genre !== s.genres.pick) { document.body.dataset.genre = s.genres.pick; document.body.style.setProperty('--genre', dye || 'transparent'); }
  if (genresOpen(s) && !R.genres && !busy && !dlg.open) { R.genres = true; toast('Stories come in kinds', s.phase === 'shelving' ? 'Choose which kind the next library will write. Each one has its own rule.' : 'After your next fire, you can choose which kind the library writes. Each one has its own rule.', 'genrenews', genreScene('sea')); }
  if (R.candle && !R.tips && !busy && !dlg.open) { R.tips = true; toast('Not sure what something does?', matchMedia('(hover: hover)').matches ? 'Rest the mouse on it. The ? at the top works too, and the menu has a page on how things work.' : 'Press and hold it, or tap the ? at the top and then the thing. The menu has a page on how things work.', 'clue'); }
  if (test) paint($('test'), `<b>Test save</b>${[1, 10, 60, 600].map(x => `<button data-act="speed:${x}" aria-pressed="${view.speed === x}">×${x}</button>`).join('')}<button data-act="skip:1">+1h away</button><button data-act="skip:8">+8h away</button>${['day2', 'day4', 'day10', 'day20', 'day27', 'day30'].map(d => `<button data-act="jump:${d}">${d.replace('day', 'Day ')}</button>`).join('')}<button data-act="fresh">Start over</button>`);
}

// ---------- explaining things ----------
const tips = new Tips(() => s, f => { hideNumbers(s.phase === 'writing' && rulesOf(s).blind); try { return f(); } finally { hideNumbers(false); } }, () => $('ask').setAttribute('aria-pressed', String(tips.asking)));

// ---------- what taps do ----------
const acts: Record<string, (a: string, b: string) => void> = {
  hire: id => { const n = view.bulk === 'max' ? Math.max(1, affordable(s, id as HelperId)) : view.bulk; hire(s, id as HelperId, n, onEvent); },
  bulk: b => { view.bulk = b === 'max' ? 'max' : (Number(b) as 1 | 10); },
  candle: st => {
    const stage = st as Stage, r = rulesOf(s), d = s.desk, before = without(s, stage);
    if (r.second) { if (!d.placed || (!r.fixed && d.candle !== stage && d.wander)) moveCandle(s, stage); else moveCandle(s, d.wander === stage ? null : stage, 'wander'); }
    else moveCandle(s, d.candle === stage ? null : stage);
    litUp = !r.blind && (d.candle === stage || d.wander === stage) ? candleChange(s, before, stage) : '';
  },
  ask: () => tips.ask(!tips.asking), guide: () => show(guide(s), 'guide'),
  close: () => { closeBook(s, onEvent); }, lamp: () => { toggleLamp(s); },
  look: (key, id) => { const k = id ? `${key}:${id}` : key; view.look = !k || view.look === k ? null : k; view.seating = null; view.plot = null; },
hearth: () => acts.burn('', ''),
  peek: which => { view.peek = view.peek === which ? null : which; },
  go: (tab, look) => { view.peek = null; view.look = look || null; if (tab === 'door') { view.tab = 'desk'; acts.door('', ''); } else if (tab === 'burn') { view.tab = 'desk'; acts.burn('', ''); } else if (tab === 'desk' || s.stats.reveal[tab]) { view.tab = tab; view.person = null; view.plot = null; view.seating = null; } },
  platform: () => { view.look = null; view.plot = view.plot === PLATFORM ? null : PLATFORM; },
  board: () => { if (!departReady(s)) return; choice = null; offer(s); save(); show(ticketDialog(s, null), 'station-q'); },
  ticket: id => { choice = id; paint(dlg, ticketDialog(s, choice)); },
  depart: () => { void ride(); },
  chair: seat => { view.seating = view.seating === seat ? null : seat; },
  sit: (seat, id) => { if (sit(s, seat as Seat, id)) { view.seating = null; save(); } },
  dismiss: id => { if (dismiss(s, id)) save(); }, tempt: () => { tempt(s); },
  lunch: () => { feedBook(s, onEvent); },
  fuse: (a, b) => { if (fuse(s, a, b)) { view.seating = null; save(); show(wokeUp(s, a), 'note'); play(chime); const r = dlg.querySelector('.woke')?.getBoundingClientRect(); if (r) { fx.sparks(mid(r).x, mid(r).y, 34, '#ffcf70', 1.5); fx.ring(mid(r).x, mid(r).y, '#ffd98a', r.width * 0.5); } } }, part: id => { if (part(s, id)) { view.seating = null; save(); } },
  home: id => { if (sendHome(s, id)) save(); },
  bring: id => { if (bringOut(s, id)) { save(); window.scrollTo({ top: 0, behavior: calmNow() ? 'auto' : 'smooth' }); } }, feed: (id, story) => { if (feed(s, id, story)) { view.seating = null; save(); } },
  half: () => { if (!canHalf(s)) return; const o = keepable(s).filter(x => x.ok); choice = o.length === 1 ? o[0].id : null; halving = true; show(burnDialog(s, choice, true), 'burning-q'); },
  halfgo: () => halfFire(),
  pin: (size, id) => { if (s.goals.pins[size] === id) delete s.goals.pins[size]; else s.goals.pins[size] = id; },
  read: id => { view.open = view.open === id ? null : id; },
  pick: id => { view.picked = view.picked === id ? null : id; if (view.picked) { const i = s.shelves.slots.findIndex(x => !x); if (i >= 0 && placeEnding(s, id, i)) view.picked = null; } },
  slot: i => { if (view.picked && placeEnding(s, view.picked, Number(i))) view.picked = null; },
  take: id => { takeEnding(s, id); },
  pairup: id => { if (shelvePair(s, id)) { view.picked = null; save(); } }, unpair: id => { for (const x of PAIR[id]?.of ?? []) takeEnding(s, x); save(); },
  node: id => { if (buyNode(s, id)) save(); }, refund: () => { refundTree(s); },
  manager: id => { show(managerCard(s, id as HelperId), 'mgrdlg'); s.staff[id as HelperId].read = partsOf(s, id as HelperId); },
  managing: id => { if (toggleManager(s, id as HelperId)) { paint(dlg, managerCard(s, id as HelperId)); save(); } },
  bed: a => { const i = Number(a); if (view.moving !== null) { const from = view.moving; view.moving = null; if (from !== i && movePlant(s, from, i)) { view.bed = i; save(); } return; } view.bed = view.bed === i ? null : i; },
  moving: a => { view.moving = a === 'x' ? null : Number(a); if (a !== 'x') $('room').querySelector('.beds')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
  gplant: (a, id) => { if (plant(s, Number(a), id)) { view.bed = null; save(); } }, gdig: a => { if (dig(s, Number(a))) save(); },
  gpick: a => { const n = pickPlant(s, Number(a)); if (n) { const t = $('room').querySelector(`.bed[data-k="${Number(a)}"]`)?.getBoundingClientRect(); if (t) fx.rise(t.left + 10, t.top + 20, `${n} ${n === 1 ? 'drop' : 'drops'}`); save(); } },
  tobed: a => { view.tab = 'garden'; view.bed = Number(a); view.moving = null; },
  jumpto: a => { const h = [...$('room').querySelectorAll<HTMLElement>('section > h3')].filter(x => x.offsetParent)[Number(a)]; if (!h) return; $('jump').dataset.at = a; jumpAt = performance.now() + 900; const short = () => h.getBoundingClientRect().top - 53 - $('jump').offsetHeight - 20; window.scrollTo({ top: short() + scrollY, behavior: calmNow() ? 'auto' : 'smooth' });
    window.addEventListener('scrollend', () => { if (h.isConnected && Math.abs(short()) < 80) window.scrollBy(0, short()); }, { once: true }); /* numbers above it may have changed height on the way */ },
  tuck: (a, b) => { if (tuckPlant(s, Number(a), b || undefined)) save(); },
  pour: id => { if (pourInk(s, id)) save(); }, gpress: () => show(pressDialog()), gpressyes: () => { if (pressGarden(s)) { view.bed = view.moving = null; play(bell); save(); } closeDlg(); },
  genre: id => { if (chooseGenre(s, id)) save(); },
  gap: (word, key) => { if (fillGap(s, key, word, onEvent)) save(); }, fillall: () => { if (fillAll(s, onEvent)) save(); }, pinpage: key => { if (pinPage(s, key)) save(); }, inkpage: key => { if (inkPage(s, key)) save(); },
  door: () => { if (!s.readers.visit) return; choice = null; show(readerDialog(s, null, false), 'reader'); },
  lendpick: id => { choice = choice === id ? null : id; paint(dlg, readerDialog(s, choice, false)); if (choice) dlg.querySelector('.peek')?.scrollIntoView({ block: 'nearest', behavior: calmNow() ? 'auto' : 'smooth' }); },
  lend: () => {
    const v = s.readers.visit, id = choice; if (!v || !id) return;
    const r = readerFor(v.want, v.who), got = lend(s, id); choice = null; save();
    if (got === 'wrong') { paint(dlg, readerDialog(s, null, true)); dlg.scrollTop = 0; play(thump); }
    if (got === 'right') { show(`<div class="gift">${cover(id, s.shelves.owned[id].edition, 'hero')}</div><h2>“That’s it. That’s the one.”</h2><p>${esc(r.who)} puts “${esc(ENDING[id].title)}” inside a coat and goes back out into the weather.</p><p class="sub">It’ll be back in about ${fmtTime(s.readers.loan!.back - s.stats.totalTime)}. Borrowed books don’t always come back the same.</p><div class="acts"><button class="big" data-act="cancel">Close the door</button></div>`, 'note'); play(chime); }
  },
  sendaway: () => { sendAway(s); closeDlg(); save(); }, towords: () => { closeDlg(); view.tab = 'shelves'; view.look = 'pages'; view.person = null; draw(); document.querySelector('.charred')?.scrollIntoView({ block: 'start' }); },
  plot: i => { view.look = null;
    const n = Number(i), from = view.plot;
    if (from !== null && from !== n && moveBuilding(s, from, n)) { view.plot = n; save(); play(thump); }
    else view.plot = from === n ? null : n;
  },
  build: id => { if (view.plot !== null && build(s, id, view.plot)) { save(); window.scrollTo({ top: 0, behavior: calmNow() ? 'auto' : 'smooth' }); } }, raise: id => { if (raise(s, id)) save(); },
  deep: () => { buyDeep(s); }, later: id => { if (buyLater(s, id)) save(); }, author: id => { if (buyAuthor(s, id)) save(); },
  person: id => { view.person = view.person === id ? null : id; if (view.person) $('room').scrollIntoView({ block: 'start' }); }, train: id => { train(s, id); },
  seat: (job, id) => { if (id) assign(s, id, job as Job); else assign(s, s.characters.jobs[job], null); view.person = null; save(); },
  fireat: n => { setFire(s, Number(n)); save(); }, fireby: b => { if (b in FIRE_STEP) { s.characters.fireBy = b as keyof typeof FIRE_STEP; save(); } }, firehold: () => { const c = s.characters; c.fireHold = !c.fireHold; if (!c.fireAt) c.fireAt = 12; save(); },
  plan: st => { const c = s.characters, t = st as Stage; c.plan = c.plan.includes(t) ? c.plan.filter(x => x !== t) : [...c.plan, t]; c.nextLight = 0; },
  curse: id => { toggleCurse(s, id); }, clause: id => { toggleClause(s, id); },
  forgetask: () => { choice = null; show(forgetDialog(s, null), 'burning-q'); }, meet: id => { choice = id; paint(dlg, forgetDialog(s, choice)); },
  forget: () => void wash('forget', () => { const g = forget(s, choice, onEvent); choice = null; return g === null ? null : { tab: 'characters', say: `<h2>The library forgets</h2><p>For a moment nobody can remember what the building is for. Then someone finds the kettle.</p><p class="sub">You gain ${g} memories.</p>` }; }),
  unwriteask: () => show(unwriteDialog(s)),
  unwrite: () => void wash('unwrite', () => { const g = unwrite(s, onEvent); return g === null ? null : { tab: 'wing', say: `<h2>Unwritten</h2><p>The letters climb back up into the pen. Behind where they were, there is a corridor, and it’s longer than the building.</p><p class="sub">You gain ${g} whispers.</p>` }; }),
  lastask: () => { if (lastReady(s)) lastPage(); }, lastkey: () => typeLast(),
  ending: () => { endStory(s, onEvent); view.tab = 'author'; save(); show(`<h2>The Author</h2><p>${esc(AFTER)}</p><p class="sub">Write a decree, and the next library will obey it.</p><div class="acts"><button class="big" data-act="cancel">Begin</button></div>`, 'note'); },
  begin: () => { const no = s.author.ended && decreeProblem(s, s.author.decree); if (no) { view.tab = 'author'; toast('That decree can’t stand', no); return; } beginLibrary(s, onEvent); view.picked = null; view.tab = 'desk'; save(); },
  burn: () => { if (!canBurn(s)) return; halving = false; const o = keepable(s).filter(x => x.ok); choice = o.length === 1 ? o[0].id : null; show(burnDialog(s, choice), 'burning-q'); },
  keep: id => { choice = id; paint(dlg, burnDialog(s, choice, halving)); },
  ignite: stop => { void ignite(stop === 'stop'); }, cancel: closeDlg,
  menu: () => menu(), sound: () => { s.settings.sound = !s.settings.sound; menu(); if (s.settings.sound) scratch(); }, calm: () => { s.settings.calm = !s.settings.calm; menu(); },
  copy: () => { const t = $<HTMLTextAreaElement>('code'); t.value = exportCode(s); t.select(); navigator.clipboard?.writeText(t.value).then(() => note('Copied. Keep it somewhere safe.'), () => note('Select the text above and copy it.')); },
  savefile: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportCode(s)], { type: 'text/plain' })); a.download = `last-library-${new Date().toISOString().slice(0, 10)}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); note('Saved to your downloads.'); },
  check: () => tryImport(($('code') as HTMLTextAreaElement).value), load: () => { if (!incoming) return; file.backup(Date.now()); s = incoming; incoming = null; s.stats.lastSeen = Date.now(); busy = false; view.tab = s.phase === 'shelving' ? 'shelves' : 'desk'; closeDlg(); save(); toast('Save loaded', 'Your previous game was kept as a backup.'); },
  wipe: () => show('<h2>Start from a blank page?</h2><p>This erases your whole library. Copy a save first if there’s any chance you’ll want it back.</p><div class="acts"><button class="link" data-act="menu">Go back</button><button class="big fire-go" data-act="fresh">Erase everything</button></div>'),
  fresh: () => { file.wipe(); s = newGame(Date.now()); view.tab = 'desk'; closeDlg(); save(); },
  wake: () => { claim(); location.reload(); },
  speed: x => { view.speed = Number(x); }, skip: h => { const a = whileOut(Number(h) * 3600); if (a) letterFromAway(a); },
  jump: d => { void fetch(`./jumps/${d}.txt`).then(r => r.text()).then(t => { s = importCode(t); s.stats.lastSeen = Date.now(); view.tab = s.phase === 'shelving' ? 'shelves' : 'desk'; save(); }); },
};
document.addEventListener('click', e => {
  const b = pressed(e);
  if (!b && view.peek && !(e.target as Element).closest?.('#peeks, #write, dialog')) { view.peek = null; draw(); }
  if (!b || b.getAttribute('aria-disabled') === 'true' || busy) return;
  const [name, a = '', ...rest] = b.getAttribute('data-act')!.split(':');
  const at = b.getBoundingClientRect(), was = { helpers: helpersNow(), slots: JSON.stringify(s.shelves.slots), sock: document.querySelector('.sock.on .candle')?.getBoundingClientRect() };
  acts[name]?.(a, rest.join(':')); draw(); feel(name, name === 'candle' ? b.querySelector('.candle')?.getBoundingClientRect() ?? at : at, was);
});

function shelfRect(): DOMRect | null { const a = $('spines').querySelectorAll('.spines i'); if (!a.length) return null; const x = a[0].getBoundingClientRect(), y = a[a.length - 1].getBoundingClientRect(); return new DOMRect(x.left, y.top, y.right - x.left, y.height); }
async function ignite(stop = false) {
  const opts = keepable(s).filter(o => o.ok);
  if (opts.length && !choice) return;
  closeDlg(); busy = true; view.tab = 'desk'; letGo(); draw();
  const first = s.shelves.burns === 0, calm = s.settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!view.room) $('page').scrollIntoView({ block: 'center' });
  const odd = leaning(s); document.body.style.setProperty('--firehue', `${odd?.ready ? PET[odd.id].turn : 0}deg`); document.body.classList.toggle('oddfire', !!odd?.ready);
  await burnPage(page, { seconds: calm ? 1.6 : first ? 6.5 : s.shelves.burns < 6 ? 5 : 4, calm, sound: s.settings.sound, spines: shelfRect() });
  document.body.classList.remove('oddfire');
  const r = burn(s, choice, onEvent);
  busy = false; choice = null; view.picked = null;
  if (!r) return;
  const on = !stop && reopen(s, onEvent) ? PERSON[s.characters.jobs.shelves!].name : ''; // somebody at Shelves has the next one open before the smoke clears
  view.tab = on ? 'desk' : 'shelves'; save(); draw();
  const k = r.kept;
  show(`<h2>${k ? 'One story stayed whole' : 'Everything went'}</h2>${k ? `${cover(k, s.shelves.owned[k].edition, 'hero')}<blockquote class="saved"><b>${esc(ENDING[k].title)}</b>${esc(STORIES[k].end)}</blockquote><p>${esc(ENDING[k].rule(storyStrength(s, k)))}</p>` : ''}<p class="sub haul"><strong id="haul">${fmt(r.ash)}</strong> ash from ${r.books} ${r.books === 1 ? 'book' : 'books'}.</p>${afterFire(s, r.pet)}${foundWords(s, r.words)}${on ? `<p class="sub">${esc(on)} has put your shelf back, and the next library’s open.</p>` : ''}<div class="acts"><button class="big" data-act="cancel">${on ? 'Back to the desk' : 'Go to the shelves'}</button></div>`, 'note after');
  const h = document.getElementById('haul'); if (!h || calm) return;
  const t0 = performance.now(), up = (t: number) => { const q = Math.min(1, (t - t0) / 1000); h.textContent = fmt(r.ash.times(1 - (1 - q) ** 3).floor()); if (q < 1 && h.isConnected) requestAnimationFrame(up); else if (h.isConnected) { const c = mid(h.getBoundingClientRect()); fx.sparks(c.x, c.y, 24); play(clink); } }; requestAnimationFrame(up);
}

let halving = false;
/** Twin Fire: a quick blaze along half the shelf, and back to work. */
function halfFire() {
  const at = shelfRect() ?? $('page').getBoundingClientRect(), r = halfBurn(s, choice, onEvent);
  if (!r) { if (!canHalf(s)) { closeDlg(); halving = false; } return; }
  const k = r.kept; closeDlg(); choice = null; halving = false; save(); draw();
  play(whoosh); const n = calmNow() ? 1 : 7; for (let i = 0; i < n; i++) setTimeout(() => fx.sparks(at.left + at.width * 0.5 * ((i + 0.5) / n), at.bottom - at.height * 0.3, 26, i % 2 ? '#ffb54d' : '#ff6a22', 1.5), i * 90);
  toast('Half of it’s still standing', `${fmt(r.ash)} ash${k ? `, and “${ENDING[k].title}” ${s.shelves.owned[k].edition > 1 ? 'is an edition stronger' : 'is saved'}` : ''}.`, 'pair', k ? cover(k, s.shelves.owned[k].edition) : powerArt('twin_fire'));
}
/** The night train: out past the end of the street, and a good way after that. */
async function ride() {
  const pick = choice, calm = calmNow(), from = place(s).id;
  if (!departReady(s) || (offer(s).length && !(pick && offer(s).includes(pick)))) return;
  closeDlg(); busy = true; letGo();
  const el = document.createElement('div'); el.className = `ride ${calm ? 'calm' : ''}`;
  const band = (p: string, near: boolean) => skyline(p === 'street' ? 'hill' : p, near);
  depart(s, pick, onEvent); choice = null; view.plot = null; view.picked = null; view.seating = null; save();
  const to = place(s).id;
  el.innerHTML = `<div class="rsky">${sky('clear')}</div><div class="band far">${band(from, false)}${band(to, false)}</div><div class="band near">${band(from, true)}${band(to, true)}</div><div class="rail"></div><div class="loco">${trainArt()}${Array.from('once upon a time').map((c, i) => `<i style="animation-delay:${(i * 0.17).toFixed(2)}s">${c}</i>`).join('')}</div><p>${esc(place(s).title)}</p>`;
  document.body.append(el); play(bell); if (!calm) for (let i = 0; i < 14; i++) setTimeout(() => play(i % 2 ? thump : clink), 500 + i * 300);
  await new Promise(r => setTimeout(r, calm ? 1500 : 5600));
  busy = false; view.tab = 'town'; street = null; window.scrollTo(0, 0); draw(); el.classList.add('gone'); setTimeout(() => el.remove(), 900);
  show(`${arrival(s, pick)}<div class="acts"><button class="big" data-act="cancel">Step off the train</button></div>`, 'note arrive');
}

/** Forget and Unwrite: the page goes white (or black), and something else is there afterwards. */
async function wash(kind: string, change: () => { tab: string; say: string } | null) {
  closeDlg(); busy = true; letGo();
  const el = document.createElement('div'); el.className = `wash ${kind}`; document.body.append(el);
  play(kind === 'forget' ? whoosh : bell); for (let i = 0; i < 60; i++) { const g = document.createElement('i'); g.textContent = 'the library forgets its words'[i % 29]; g.style.cssText = `left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;animation-delay:${(i % 12) * 0.08}s`; el.append(g); }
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
  <button class="chip act wide" data-act="guide">How things work</button>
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
  write.classList.remove('tap'); void write.offsetWidth; write.classList.add('tap'); navigator.vibrate?.(6);
  if (view.tab !== 'desk') return;
  const b = write.getBoundingClientRect(), t = page.tip(), word = ENDING[s.desk.book.story]?.title.replace(/\W/g, '').toLowerCase() || 'ink';
  for (let i = 0; i < (s.desk.candle === 'letters' ? 3 : 1); i++) fx.letter(b.left + b.width * (0.3 + Math.random() * 0.4), b.top + 6, t.x, t.y, word[(s.desk.presses + i) % word.length]);
}
function letGo() { holding = false; }
write.addEventListener('pointerdown', e => { if (e.button) return; onePress(); holding = true; nextAuto = performance.now() + 320; });
for (const ev of ['pointerup', 'pointercancel', 'blur'] as const) window.addEventListener(ev, letGo);
write.addEventListener('contextmenu', e => e.preventDefault());
write.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onePress(); } });
document.addEventListener('keydown', e => { if (e.key === ' ' && e.target === document.body && !dlg.open && (view.tab === 'desk' || docked())) { e.preventDefault(); onePress(); } });

// Keys for a computer: numbers for rooms, Q W E R to hire, space to write, Escape to shut what's open.
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (view.peek || view.look || (view.plot !== null && inPlace())) && !dlg.open) { view.peek = view.look = null; view.plot = null; draw(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || busy || dlg.open || (e.target as Element).closest?.('input, textarea, select')) return;
  const room = /^[1-9]$/.test(e.key) ? $('tabs').querySelectorAll<HTMLElement>('button')[Number(e.key) - 1] : null, row = 'qwer'.indexOf(e.key.toLowerCase());
  const b = room ?? (row >= 0 && (view.tab === 'desk' || docked()) ? document.querySelector<HTMLElement>(`.hire[data-act="hire:${['quill', 'typesetter', 'scribe', 'binder'][row]}"]`) : null);
  if (b) { e.preventDefault(); b.click(); }
});

// ---------- walking between the desk and the street ----------
let touch0: { x: number; y: number; t: number; end: boolean } | null = null;
document.addEventListener('touchstart', e => { const t = e.touches[0]; touch0 = e.touches.length === 1 && t.clientX > 28 && t.clientX < innerWidth - 28 && !dlg.open && !busy ? { x: t.clientX, y: t.clientY, t: performance.now(), end: !!street && street.scrollLeft >= street.scrollWidth - street.clientWidth - 215 } : null; }, { passive: true });
document.addEventListener('touchend', e => {
  const a = touch0, t = e.changedTouches[0]; touch0 = null;
  if (!a || !t || performance.now() - a.t > 700 || Math.abs(t.clientY - a.y) > 50 || (e.target as Element).closest?.('#tabs, #test')) return;
  const dx = t.clientX - a.x;
  if (view.tab === 'desk' && dx > 80 && s.stats.reveal.town) { acts.go('town', ''); draw(); }
  else if (view.tab === 'town' && dx < -80 && a.end) { acts.go('desk', ''); draw(); }
}, { passive: true });

// ---------- time ----------
let last = Date.now(), drawn = 0, savedAt = 0;
function catchUp() {
  const now = Date.now(), gap = (now - last) / 1000; last = now;
  if (gap <= 0 || asleep) return;
  if (gap < 5) { advance(s, Math.min(gap, 5) * view.speed, onEvent); gardenTick(s, gap * view.speed, onEvent); staffTick(s, gap * view.speed, hire, affordable, onEvent); if (!dlg.open) s.stats.playTime += gap; return; }
  const a = whileOut(gap);
  if (a && gap > 300 && !busy && !dlg.open) letterFromAway(a);
}
function loop(t: number) {
  const before = last;
  if (!busy) catchUp(); else last = Date.now();
  if (holding && t >= nextAuto) { nextAuto = t + 200; onePress(); }
  if (!busy && view.tab === 'desk' && !$('desk').hidden) page.update(s, Math.min(0.1, (last - before) / 1000), s.settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!view.room && !inPlace()) scene.frame(t); pace(t);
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
