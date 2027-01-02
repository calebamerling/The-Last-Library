// What everything does: hover, press and hold, or tap "?" and then anything. Also the "How things work" page.
import { JOBS } from '../content/people';
import { affordable, bookTarget, canHire, nextMilestone, price, rates, realRates, thickShare, thickness, worth } from '../core/engine';
import { secondsToBook } from '../core/goals';
import { fmt, fmtTime, type Num } from '../core/num';
import { genresOpen, slowest, togetherNow } from '../core/genres';
import { petsMet, petsOpen } from '../core/pets';
import { rulesOf } from '../core/rules';
import { burnNeed, fireAsh, keepNeed } from '../core/shelves';
import { BALANCE as B, HELPERS } from '../core/state';
import { HELPER_IDS, type GameState, type HelperId, type Stage } from '../core/types';
import { MANAGER } from '../content/managers';
import { PLANTS } from '../content/garden';
import { belowOpen } from '../core/below';
import { crossed, gardenOpen, outside } from '../core/garden';
import { managerFill, managerGain, managerLevel, managersOpen } from '../core/managers';
import { genreTip } from './genres';
import { GENRE } from '../content/genres';
import { esc } from './morph';

export interface Tip { title: string; text: string[]; now?: [string, string][] }
const NAME: Record<Stage, string> = { letters: 'Letters', words: 'Words', pages: 'Pages', books: 'Books' };
const times = (x: number) => `×${x >= 100 ? fmt(x) : x.toFixed(2).replace(/\.?0+$/, '')}`;

// ---------- the candle, in numbers ----------
export interface Gauge { light: number; book: number; rate: Num; press: Num; ash: Num }
/** How this library runs with the candle on `at`, without moving it. */
export function gauge(s: GameState, at: Stage | null): Gauge {
  const d = s.desk, was = d.candle, wand = d.wander;
  d.candle = at; if (at && wand === at) d.wander = null;
  try {
    const q = realRates(s), r = rulesOf(s), b = d.book, k = thickness(s), lit = !r.manual && (d.candle === 'pages' || d.wander === 'pages'), share = thickShare(r);
    const gap = bookTarget(s).minus(b.done).max(0).div(b.need).toNumber(), end = lit ? k + gap * share / (1 - share) : k;
    return { light: at ? q.light[at] : 1, book: secondsToBook(s), rate: at ? q[at] : q.words, press: q.press, ash: worth(s, b, end) };
  } finally { d.candle = was; d.wander = wand; }
}
const perSecond = (st: Stage, v: Num) => `${fmt(v, st === 'pages' ? 2 : 1)}/s`;
/** What the candle is doing for the row it's on, short enough to sit under the number. */
export const litLine = (s: GameState, st: Stage, short = false) => `<em class="by">${times(rates(s).light[st])} by candlelight${short ? '' : { letters: `, presses ×${B.litPress}`, words: ', vocabulary grows', pages: ', books get thicker', books: '' }[st]}</em>`;
/** The one number that changes most when the candle lands here. */
export function candleChange(s: GameState, before: Gauge, st: Stage): string {
  const g = gauge(s, st);
  if (st === 'books') return rulesOf(s).manual ? '' : `${fmtTime(before.book)} → ${fmtTime(g.book)}`;
  return `${perSecond(st, before.rate)} → ${perSecond(st, g.rate)}`;
}
/** With and without, for one row. */
export function without(s: GameState, st: Stage): Gauge {
  const d = s.desk, a = d.candle, w = d.wander; if (a === st) d.candle = null; if (w === st) d.wander = null;
  try { return { ...gauge(s, d.candle), rate: realRates(s)[st], press: rates(s).press }; } finally { d.candle = a; d.wander = w; }
}
function candleTip(s: GameState, st: Stage): Tip {
  const r = rulesOf(s), on = s.desk.candle === st || s.desk.wander === st, a = without(s, st), b = gauge(s, st), now: [string, string][] = [], fast = `${b.light.toFixed(1).replace('.0', '')} times`;
  const row = (what: string, x: string, y: string) => now.push([what, x === y ? `${x}, either way` : `${x} → ${y}`]);
  if (st !== 'books') row(NAME[st], perSecond(st, a.rate), perSecond(st, b.rate));
  if (st === 'letters') row('Each press', `${fmt(a.press, 1)} letters`, `${fmt(b.press, 1)} letters`);
  if (!r.manual) row('Next book', fmtTime(a.book), fmtTime(b.book));
  if (st === 'pages' && !r.manual) row('This book leaves', `${fmt(a.ash)} ash`, `${fmt(b.ash)} ash`);
  return { title: `The candle on ${NAME[st]}`, text: [
    { letters: `Letters come ${fast} as fast, and each press counts for ${B.litPress}. Good when you’re writing by hand.`, words: `Words come ${fast} as fast, so you can hire sooner. Vocabulary also grows here, and nowhere else.`, pages: `Most of the extra work makes the book thicker. Thick books take longer and leave more ash.`, books: `The book you’re on is finished ${fast} as fast.` }[st],
    on ? r.fixed ? 'It’s here now, and a rule on your shelf keeps it here.' : 'It’s here now.' : r.fixed ? s.desk.placed ? 'A rule on your shelf keeps the candle where you first put it.' : 'A rule on your shelf means it stays where you first put it, so choose well.' : r.noCandle ? 'There’s no candle in this library. A rule on your shelf took it.' : 'Moving it here is free.'], now: now.length ? [['', 'Without → with the candle'], ...now] : undefined };
}
function helperTip(s: GameState, id: HelperId): Tip {
  const h = HELPERS[id], n = s.desk.helpers[id], q = rates(s), to = nextMilestone(n), p = price(s, id), r = rulesOf(s), does = { quill: 'Writes letters by itself. Five letters make a word.', typesetter: 'Sets whole words, without needing letters.', scribe: 'Copies whole pages, without needing words.', binder: 'Finishes books directly.' }[id];
  const now: [string, string][] = [['You have', fmt(n)], ['Next one costs', `${fmt(p)} words`]];
  if (!canHire(s, id) && q.words.gt(0) && s.desk.words.lt(p)) now.push(['You can pay in', fmtTime(p.minus(s.desk.words).div(q.words).toNumber())]); else if (canHire(s, id)) now.push(['You can pay for', `${affordable(s, id)}${affordable(s, id) >= 100 ? ' or more' : ''}`]);
  if (r.who[id] !== 1) now.push(['Your rules make them', times(r.who[id])]);
  return { title: h.title, text: [does, `Every tenth ${h.title.toLowerCase()} makes all of them ${Math.round((B.everyTen + r.tens - 1) * 100)}% better. That’s the small bar: ${to - n} to go.`], now };
}
const STAGE: Record<Stage, string> = {
  letters: 'Every press writes some, and quills write more. Five letters make a word.',
  words: 'Words are your money: helpers are paid in them. Sixty words also make a page, and spending them never slows the book.',
  pages: 'Pages fill the book you’re on. Each book needs more of them than the last.',
  books: 'A finished book leaves ash, and each one is worth about half as much again as the last. Nothing is paid out until you burn the library.',
};

// ---------- everything with a name ----------
interface Term { id: string; group: string; title: string; open: (s: GameState) => boolean; text: string[]; now?: (s: GameState) => [string, string][] }
const R = (k: string) => (s: GameState) => !!s.stats.reveal[k];
export const TERMS: Term[] = [
  { id: 'letters', group: 'The desk', title: 'Letters', open: R('words'), text: [STAGE.letters] },
  { id: 'words', group: 'The desk', title: 'Words', open: R('words'), text: [STAGE.words], now: s => [['You can spend', fmt(s.desk.words)], ['Coming in', perSecond('words', rates(s).words)]] },
  { id: 'pages', group: 'The desk', title: 'Pages', open: R('candle'), text: [STAGE.pages] },
  { id: 'books', group: 'The desk', title: 'Books', open: s => s.desk.books > 0 || s.shelves.burns > 0, text: [STAGE.books], now: s => (rulesOf(s).manual || s.phase !== 'writing' ? [] : [['This book leaves', `${fmt(worth(s))} ash`], ['Finished in', fmtTime(secondsToBook(s))]]) },
  { id: 'write', group: 'The desk', title: 'Write', open: () => true, text: ['Each press writes letters by hand. Hold it down to keep writing. Presses get stronger as your quills do.'], now: s => [['Each press', `${fmt(rates(s).press, 1)} letters`]] },
  { id: 'candle', group: 'The desk', title: 'The candle', open: R('candle'), text: ['It makes one row faster at a time, and moving it is free. It about triples a row from the first library to the last, and there are ways to make it brighter.', 'Words, while you’re saving up to hire. Books, to finish one more before you burn. Pages, for a few thick books worth more ash. Letters, if you’re writing by hand.'] },
  { id: 'vocab', group: 'The desk', title: 'Vocabulary', open: s => s.desk.vocab > 0.5 || s.shelves.burns > 0, text: ['Everybody in the library works this much faster, at everything.', 'It only grows while the candle is on Words, quickly at first and then more slowly. It keeps its value when you move the candle, and starts again after a fire.'],
    now: s => [['Now', times((1 + s.desk.vocab) ** B.vocabPower)], ['After 5 more minutes on Words', times((6 + s.desk.vocab) ** B.vocabPower)]] },
  { id: 'thick', group: 'The desk', title: 'Thick books', open: R('candle'), text: ['With the candle on Pages, a book grows longer while it’s being written. A book four times as thick takes four times the work, and leaves about 1.7 times the ash.'], now: s => [['This book', `${times(thickness(s))} the usual length`]] },
  { id: 'bulk', group: 'The desk', title: 'How many to hire', open: s => s.desk.helpers.quill >= 10 || s.shelves.burns > 0, text: ['How many helpers one tap hires. “Most” spends as many words as it can.'] },
  { id: 'next', group: 'The desk', title: 'Next up', open: R('next'), text: ['Something close in each size: minutes, today, this week and long term. Tap one to go there. The pin keeps it on the list.'] },
  { id: 'rush', group: 'The desk', title: 'The rush', open: s => rulesOf(s).sprintFor > 0, text: ['Everybody is faster at the start of a library, because something you own says so. When it’s over, they go back to their usual pace.'], now: s => [['Speed in the rush', times(1 + rulesOf(s).sprint)]] },
  { id: 'still', group: 'The desk', title: 'Keeping still', open: s => rulesOf(s).still > 0, text: ['Everybody is faster while you aren’t pressing Write. One press starts the wait again.'], now: s => [['Speed when still', times(1 + rulesOf(s).still)]] },
  { id: 'recruit', group: 'The desk', title: 'Recruits', open: s => rulesOf(s).recruit > 0, text: ['Writing by hand brings in free helpers, of the kind you already have. Each one takes a few more presses than the last.'] },
  { id: 'lamp', group: 'The desk', title: 'The oil lamp', open: s => rulesOf(s).lamp > 0, text: ['Everybody is faster while it’s lit, and it burns oil the whole time. Light it when you’re here to use it. Oil collects while you’re away.'], now: s => [['Speed while lit', times(1 + rulesOf(s).lamp)], ['Oil left', fmtTime(s.shelves.oil)]] },
  { id: 'close', group: 'The desk', title: 'Closing the book', open: s => rulesOf(s).manual > 0, text: ['With this rule a book never ends by itself. The longer you leave it, the more ash it holds. Close it when you’ve had enough.'] },
  { id: 'burn', group: 'The fire', title: 'Burning the library', open: R('burn'), text: ['Everything on the desk goes: books, words and helpers. You get ash, which buys upgrades for good, and a big enough library lets you save a story too.', 'It’s how the game moves forward. When the next book is a long way off, it’s usually time.'],
    now: s => (s.phase !== 'writing' ? [] : [['Ash, if you burned now', fmt(fireAsh(s).floor())], ['Books needed to burn', `${burnNeed(s)}`], ...(s.shelves.burns ? [['Books needed to save a new story', `${keepNeed(s)}`] as [string, string]] : [])]) },
  { id: 'ash', group: 'The fire', title: 'Ash', open: R('shelves'), text: ['What’s left of the books you burned. Spend it on the Shelves page. What you buy stays bought through every fire, and you can take it all back for free between libraries.'], now: s => [['You have', fmt(s.shelves.ash)]] },
  { id: 'shelf', group: 'The fire', title: 'The shelf', open: R('shelves'), text: ['A story on the shelf changes the rules of the library you’re in. You can only rearrange it between a fire and the next library.'] },
  { id: 'genres', group: 'The fire', title: 'Kinds of story', open: genresOpen, text: ['Before each library you choose what kind of stories it writes, and every book in it will be that kind. Each kind has its own rule while it’s chosen.', 'Books level up their kind for good, and ones from deeper in a library count for more. At levels 5, 10, 25 and 50, a bigger part of its rule starts working in every library, whatever you’re writing.'] },
  { id: 'together', group: 'The fire', title: 'All six together', open: genresOpen, text: ['These depend on your lowest kind, so it’s worth visiting each of them. What you unlock is yours for good.'], now: s => [['The lowest is at level', `${slowest(s)}`], ['Unlocked', `${togetherNow(s)} of 4`]] },
  { id: 'keys', group: 'The desk', title: 'Keys', open: () => typeof matchMedia === 'function' && matchMedia('(min-width: 1200px)').matches, text: ['Space writes. Q, W, E and R hire for the four rows, from the top. The numbers go to the rooms, in the order they’re in along the top. Escape closes whatever’s open.'] },
  { id: 'managers', group: 'The desk', title: 'Managers', open: managersOpen, text: ['Once you’ve hired enough of one kind of helper, somebody comes to run them. They hire for you while you’re here, and make their row faster. You can tell any of them to stop.', 'With somebody at the Overseer’s desk, they keep hiring while you’re away and learn faster.', 'Everybody hired is practice for their manager. At levels 5, 10, 20 and 40 they get better at the job, and tell you more about themselves.'] },
  { id: 'garden', group: 'Further on', title: 'The garden', open: gardenOpen, text: ['Pets that aren’t on the desk live here, and look after themselves. They learn a little, sit on your eggs, and about once an hour each of them brings you something.', 'It all goes on while you’re away.'], now: s => [['Living there', String(outside(s).length)]] },
  { id: 'homes', group: 'Further on', title: 'Homes for pets', open: gardenOpen, text: ['Each home suits certain pets, and they move in by themselves. There they learn and dig nearly twice as fast, and faster still as you improve it. Buttons pay for it all.', 'Two who get on especially well are faster again, and after a day together they’ll have made something you keep.'] },
  { id: 'plantbook', group: 'Further on', title: 'The flower border', open: gardenOpen, text: ['Any word you’ve saved from a fire comes up by itself, and you keep the word. Pets dig up the rest: each new plant comes from two you’ve already got, and there’s a riddle about it while they look.', 'Every plant stays, and every one helps.'], now: s => [['Dug up', `${crossed(s)} of ${PLANTS.filter(p => p.of).length}`]] },
  { id: 'ink', group: 'Further on', title: 'Ink', open: gardenOpen, text: ['Some pets bring ink. When you’re writing the kind of story it matches, it pours by itself: everyone’s three times as fast, and you learn that kind twice as quickly. If you haven’t chosen a kind, the fullest bottle pours, for twice as fast.', 'A drop lasts a minute. What’s left waits through a fire.'] },
  { id: 'edition', group: 'The fire', title: 'Editions', open: R('shelves'), text: ['The dots show how many times you’ve saved a story, up to five. Each edition after the first makes its rule stronger.'] },
  { id: 'pile', group: 'The fire', title: 'The Scorched Pile', open: R('shelves'), text: ['Endings you’ve found but haven’t carried out yet. They wait here as long as it takes: burn a big enough library and choose one.'], now: s => [['Books needed', `${keepNeed(s)}`]] },
  { id: 'binding', group: 'The fire', title: 'Binding two stories', open: R('binding'), text: ['Two stories can share one place on the shelf. Most pairs are each a little weaker for it. Some belong together and do something new.'] },
  { id: 'charred', group: 'The fire', title: 'Burnt pages', open: s => Object.keys(s.charred.words).length > 0, text: ['Stories with words missing. Fires leave charred words behind, and each one fits a gap somewhere. Put every word back and the story’s rule is yours for good.', 'Pin a page and the next fire that leaves words will have one it needs. A new word takes about four hours to char, and up to six will wait for you.'] },
  { id: 'readers', group: 'The fire', title: 'Readers at the door', open: s => !!s.readers.visit || s.readers.helped > 0, text: ['They describe a story they half remember. Lend them the right one and it comes back a tenth stronger for good, or with ash. They’ll wait, and a wrong guess costs nothing but time.'] },
  { id: 'lamplight', group: 'Outside', title: 'Lamplight', open: R('town'), text: ['Every book you finish pays its own number in lamplight: book 9 pays 9. It builds and improves the town, and it survives fires.'], now: s => [['You have', fmt(Math.floor(s.town.light))]] },
  { id: 'town', group: 'Outside', title: 'The town', open: R('town'), text: ['Each building makes one part of your library stronger. What stands beside it, and which stories are on your shelf, can lift or spoil its mood.'] },
  { id: 'pets', group: 'Outside', title: 'Ash creatures', open: petsOpen, text: ['They come out of fires you light yourself. Whoever’s on your desk helps, and grows from its own favourite thing. There’s one place to begin with, a second once you’ve met 3, and a third at 6. When the flame changes colour, a new one is close.'], now: s => [['Found', `${petsMet(s).length} of 10`]] },
  { id: 'rarity', group: 'Outside', title: 'Rarity', open: s => petsMet(s).length > 0, text: ['Common, Uncommon, Rare, Impossible. Rarer creatures are harder to find, and any creature can climb by levelling up. At Rare it learns a second trick.'] },
  { id: 'memories', group: 'People', title: 'Memories', open: R('characters'), text: ['What’s left when the library forgets. They teach people to be better at their jobs, and buy changes that no fire or forgetting can undo.'], now: s => [['You have', fmt(s.characters.memories)]] },
  { id: 'jobs', group: 'People', title: 'Jobs', open: R('characters'), text: ['Each desk does one thing for you without being asked.', ...JOBS.map(j => `${j.sign ?? j.title}: ${j.does[0].toLowerCase()}${j.does.slice(1)}`)] },
  { id: 'feelings', group: 'People', title: 'Desks next to each other', open: R('characters'), text: ['People at neighbouring desks can like or dislike each other, and it changes how well they both work.'] },
  { id: 'deep', group: 'People', title: 'Banked embers', open: R('characters'), text: ['Something to do with spare ash. Each one makes everybody faster and every book worth more, until the library forgets.'] },
  { id: 'below', group: 'Further on', title: 'The Deep Stacks', open: belowOpen, text: ['Floors under the library, and there’s no bottom. Each has a strange rule and a number of books to finish. Choose to go down and your next library is written there, with the same shelf, people and powers as ever.', 'Clear it and the rule lifts at once. What a floor gives you is yours for good, through fires, forgetting and trains. There’s no hurry, and nothing to lose by coming back up.'], now: s => [['Floors cleared', `${s.below.done}`]] },
  { id: 'whispers', group: 'Further on', title: 'Whispers', open: R('wing'), text: ['What you gain when the library is unwritten. They buy the strongest changes in the building, for good.'] },
  { id: 'curses', group: 'Further on', title: 'Cursed books', open: R('wing'), text: ['Open one between libraries to make the next one harder in one way and better in another. Finish enough books with it open and you keep its reward for good.'] },
  { id: 'authority', group: 'Further on', title: 'Authority', open: R('author'), text: ['What a finished decree pays. Harsher decrees pay more.'] },
];
const TERM = Object.fromEntries(TERMS.map(t => [t.id, t]));
const ROOM: Record<string, string> = { below: 'Under the library. One floor at a time, each with a rule of its own.', town: 'The street outside. Spend lamplight on buildings that make the library stronger.', garden: 'Behind the library. Where your pets live when they aren’t on the desk.', desk: 'Where the library is written: hire, move the candle, and burn.', shelves: 'Your saved stories and their rules, and what ash can buy.', pets: 'The creatures you’ve found in the ashes, and hints about the ones you haven’t.', characters: 'People who do jobs for you, and what memories can buy.', wing: 'Cursed books, and what whispers can buy.', author: 'Write the rules of the next library yourself.' };

/** Which part of the screen is explained by what. The first match, from the inside out, wins. */
const WHERE: [string, (el: Element) => string][] = [
  ['.sock', e => `candle:${e.getAttribute('data-act')!.split(':')[1]}`], ['.hire[data-act]', e => `helper:${e.getAttribute('data-act')!.split(':')[1]}`], ['.row .what', e => `row:${e.parentElement!.getAttribute('data-k')}`],
  ['.chip[data-k=vocab]', () => 'vocab'], ['.chip[data-k=rush]', () => 'rush'], ['.chip[data-k=still]', () => 'still'], ['.chip[data-k=recruit]', () => 'recruit'], ['.chip[data-k=lamp]', () => 'lamp'], ['.chip[data-k=close]', () => 'close'],
  ['#write', () => 'write'], ['.burn', () => 'burn'], ['.p-foot', () => 'thick'], ['.bulk', () => 'bulk'], ['#next h2', () => 'next'], ['#spines .spines', () => 'books'], ['.ed', () => 'edition'], ['.tier', () => 'rarity'], ['.purse span', () => 'lamplight'], ['.caller-strip', () => 'readers'],
  ['#tabs button', e => `room:${e.getAttribute('data-k')}`], ['[data-tip]', e => e.getAttribute('data-tip')!],
];
const ANY = WHERE.map(w => w[0]).join(',');
export function tipAt(target: EventTarget | null): { el: Element; key: string } | null {
  const el = target instanceof Element ? target.closest(ANY) : null; if (!el) return null;
  const w = WHERE.find(([sel]) => el.matches(sel))!; return { el, key: w[1](el) };
}
export function tipFor(s: GameState, key: string): Tip | null {
  const [kind, id] = key.split(':');
  if (kind === 'candle' && id) return candleTip(s, id as Stage);
  if (kind === 'helper') return HELPER_IDS.includes(id as HelperId) ? helperTip(s, id as HelperId) : null;
  if (kind === 'row') { const st = id as Stage, t = TERM[st] as Term | undefined, r = rates(s), lit = s.desk.candle === st || s.desk.wander === st; if (!t) return null; return { title: t.title, text: t.text, now: [...(t.now?.(s) ?? (st === 'books' ? [] : [['Coming in', perSecond(st, r[st])] as [string, string]])), ...(lit ? [['From the candle', times(r.light[st])] as [string, string]] : []), ...(s.desk.vocab > 0.5 ? [['From vocabulary', times((1 + s.desk.vocab) ** B.vocabPower)] as [string, string]] : [])] }; }
  if (kind === 'manager') { const m = MANAGER[id as HelperId]; if (!m) return null; const x = s.staff[m.id], l = managerLevel(s, m.id); return x.met ? { title: m.name, text: [`Runs the ${m.runs}. ${x.on ? `They’re hiring.` : 'They’re not hiring just now.'} Tap for more.`], now: [['Level', `${l}`], ['To the next', `${Math.floor(managerFill(s, m.id) * 100)}%`], [`${m.runs[0].toUpperCase()}${m.runs.slice(1)}`, `+${Math.round(managerGain(l) * 100)}%`]] } : { title: 'An empty job', text: [`Hire enough ${m.runs} and somebody will come to run them.`], now: [['Hired', `${Math.floor(x.hires)} of ${m.need}`]] }; }
  if (kind === 'genre') return GENRE[id] ? genreTip(s, id) : null;
  if (kind === 'room') return ROOM[id] ? { title: id === 'characters' ? 'Characters' : id[0].toUpperCase() + id.slice(1), text: [ROOM[id]] } : null;
  const t = TERM[kind] as Term | undefined; return t ? { title: t.title, text: t.text, now: t.now?.(s) } : null;
}
export const tipHtml = (t: Tip) => `<b>${esc(t.title)}</b>${t.text.map(x => `<p>${esc(x)}</p>`).join('')}${t.now?.length ? `<dl>${t.now.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}`;
/** The page in the menu: everything you've met so far, and nothing you haven't. */
export function guide(s: GameState): string {
  const open = TERMS.filter(t => t.open(s)), groups = [...new Set(open.map(t => t.group))];
  return `<h2>How things work</h2><p class="sub">Everything you’ve come across so far. More is added as you find it.</p>${groups.map(g => `<h3>${esc(g)}</h3>${open.filter(t => t.group === g).map(t => `<details data-k="${t.id}"><summary>${esc(t.title)}</summary>${tipHtml({ title: '', text: t.text, now: t.now?.(s) }).replace('<b></b>', '')}</details>`).join('')}`).join('')}<div class="acts"><button class="link" data-act="menu">Back to the menu</button><button class="big" data-act="cancel">Done</button></div>`;
}

// ---------- showing them ----------
export class Tips {
  private box = document.createElement('div'); private at: Element | null = null; private key = ''; private wait = 0; private from = { x: 0, y: 0 }; private swallow = 0; private byTouch = false;
  asking = false;
  constructor(private get: () => GameState, private draw: (f: () => string) => string, private changed: () => void) {
    this.box.id = 'tip'; this.box.setAttribute('role', 'tooltip'); this.box.setAttribute('popover', 'manual'); document.body.append(this.box);
    const on = (n: string, f: (e: any) => void, o: AddEventListenerOptions = {}) => document.addEventListener(n, f, o);
    on('pointerover', (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.buttons) return; const t = tipAt(e.target); if (t?.el === this.at && t) return; this.hide(); if (t) this.wait = window.setTimeout(() => { if (t.el.matches(':hover')) this.show(t.el, t.key); }, this.asking ? 0 : t.key === 'write' ? 1200 : 320); });
    on('pointerdown', (e: PointerEvent) => {
      if (this.asking && (e.target as Element).closest?.('#write')) e.stopImmediatePropagation();
      this.hide(); if (e.pointerType === 'mouse' || this.asking) return;
      const t = tipAt(e.target); if (!t || t.key === 'write') return; this.from = { x: e.clientX, y: e.clientY };
      this.wait = window.setTimeout(() => { this.byTouch = true; this.show(t.el, t.key); this.swallow = performance.now() + 60000; }, 420);
    }, { capture: true });
    on('pointermove', (e: PointerEvent) => { if (e.pointerType !== 'mouse' && this.wait && Math.hypot(e.clientX - this.from.x, e.clientY - this.from.y) > 10) this.stop(); });
    on('pointerup', (e: PointerEvent) => { if (e.pointerType !== 'mouse') { this.stop(); if (this.swallow) this.swallow = performance.now() + 400; } }); on('pointercancel', () => { this.stop(); this.swallow = 0; });
    on('contextmenu', (e: Event) => { if (this.byTouch && this.at) e.preventDefault(); });
    // A press that was held, or made while asking, explains a thing and doesn't do it.
    on('click', (e: MouseEvent) => {
      const el = e.target as Element;
      if (this.asking && !el.closest('#ask')) { const t = tipAt(el); e.preventDefault(); e.stopImmediatePropagation(); if (t) this.show(t.el, t.key); else this.ask(false); return; }
      if (this.swallow && performance.now() < this.swallow) { this.swallow = 0; e.preventDefault(); e.stopImmediatePropagation(); return; }
      this.swallow = 0;
      const t = tipAt(el); if (t && !el.closest('button, a, summary') && this.at !== t.el) this.show(t.el, t.key);
    }, { capture: true });
    on('focusin', (e: FocusEvent) => { const el = e.target as Element; if (el.matches?.(':focus-visible')) { const t = tipAt(el); if (t) this.show(t.el, t.key); } }); on('focusout', (e: FocusEvent) => { if (this.at?.contains(e.target as Node)) this.hide(); });
    on('keydown', (e: KeyboardEvent) => { if (e.key === 'Escape') { this.hide(); if (this.asking) this.ask(false); } }, { capture: true });
    window.addEventListener('scroll', () => { if (!this.at) return; const r = this.at.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) this.hide(); else this.place(); }, { passive: true, capture: true });
  }
  ask(on: boolean) { this.asking = on; document.body.classList.toggle('asking', on); this.hide(); this.changed(); }
  private stop() { clearTimeout(this.wait); this.wait = 0; }
  hide() { this.stop(); if (!this.at) return; this.at = null; this.byTouch = false; this.box.classList.remove('on'); try { this.box.hidePopover?.(); } catch { /* it was never open */ } }
  private show(el: Element, key: string) {
    this.stop(); this.at = el; this.key = key; if (!this.fill()) { this.at = null; return; }
    try { this.box.hidePopover?.(); } catch { /* not open yet */ } try { this.box.showPopover?.(); } catch { /* an old browser shows it as an ordinary box */ }
    this.box.classList.add('on'); this.place();
  }
  private fill(): boolean { const html = this.draw(() => { const t = tipFor(this.get(), this.key); return t ? tipHtml(t) : ''; }); if (html && this.box.innerHTML !== html) this.box.innerHTML = html; return !!html; }
  private place() {
    const r = this.at!.getBoundingClientRect(), w = this.box.offsetWidth, h = this.box.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), above = r.top - h - 10 >= 8, y = above ? r.top - h - 10 : Math.min(innerHeight - h - 8, r.bottom + 10);
    this.box.style.left = `${x}px`; this.box.style.top = `${Math.max(8, y)}px`;
  }
  /** Keep the numbers live while it's open. */
  tick() { if (!this.at) return; if (!this.at.isConnected || !this.at.getClientRects().length) this.hide(); else if (!this.fill()) this.hide(); }
}
