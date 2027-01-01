// Strangers at the door. Nothing here can be missed: whoever knocks waits until you answer.
import { ENDING } from '../content/endings';
import { DREAMERS, READERS, type Reader } from '../content/readers';
import { TRUE_TITLES, WORD, titleKey } from '../content/words';
import { ownedWords, roll, titleNow } from './charred';
import { worth, type Emit } from './engine';
import { ZERO } from './num';
import { touch } from './rules';
import type { GameState, Visit } from './types';

/** Seconds of library time between callers, and how long a book is out. */
export const READER_GAP = 1500, LOAN = 1200;
export const readersOpen = (s: GameState) => s.shelves.burns >= 4 && Object.keys(s.shelves.owned).length >= 4;
export const isTitle = (want: string) => want.includes(' ');
/** Who is asking, and how they put it. */
export function readerFor(want: string, who = 0): Reader {
  if (!isTitle(want)) return READERS[want];
  const [a, b] = want.split(' '), d = DREAMERS[who % DREAMERS.length];
  return { ...d, ask: `It isn’t written yet. The title begins with ${WORD[a]?.clue ?? 'a word I’ve lost'}, and it ends with ${WORD[b]?.clue ?? 'another'}.`,
    hint: `The first word is “${WORD[a]?.text ?? '?'}”. The other one’s on the tip of my tongue.` };
}
function newVisit(s: GameState): Visit | null {
  const r = s.readers, salt = 50 + r.helped, own = Object.keys(s.shelves.owned).filter(id => ENDING[id] && READERS[id]);
  const stories = own.filter(id => !(id in r.notes)), words = ownedWords(s);
  if (words.length >= 4 && (!stories.length || r.helped % 3 === 2)) {
    const all = words.flatMap(a => words.filter(b => b !== a).map(b => titleKey(a, b))), fresh = all.filter(k => !(k in s.charred.made));
    const real = fresh.filter(k => k in TRUE_TITLES), pool = real.length ? real : fresh.length ? fresh : all;
    return { want: pool[roll(s, salt, pool.length)], shown: [], wrong: [], wait: s.shelves.burns + 2, who: r.helped };
  }
  if (!stories.length) return null;
  const want = stories[roll(s, salt, stories.length)], rest = own.filter(id => id !== want), shown = [want];
  while (shown.length < 6 && rest.length) shown.push(rest.splice(roll(s, salt + shown.length, rest.length), 1)[0]);
  shown.sort((a, b) => a.localeCompare(b)); // so the right one has no usual place
  return { want, shown, wrong: [], wait: 0, who: r.helped };
}
export function readersTick(s: GameState, emit: Emit) {
  const r = s.readers, now = s.stats.totalTime;
  if (r.loan && now >= r.loan.back) {
    const { want, who } = r.loan, title = isTitle(want);
    r.loan = null; r.next = now + READER_GAP; r.helped++;
    let ash = ZERO;
    if (title) { ash = worth(s).times(3); s.desk.ash = s.desk.ash.plus(ash); }
    else if (!(want in r.notes)) { r.notes[want] = Object.keys(r.notes).length; touch(s); }
    emit({ type: 'returned', want, who, ash });
  }
  const v = r.visit;
  if (v && !isTitle(v.want) && !(READERS[v.want] && s.shelves.owned[v.want])) r.visit = null; // from a version this one can't read
  if (!r.visit && !r.loan && now >= r.next && readersOpen(s)) { r.visit = newVisit(s); if (r.visit) emit({ type: 'knock', want: r.visit.want }); }
}
/** They remember more if you've been trying: after a wrong guess, or two fires for a title. */
export const hinting = (s: GameState) => { const v = s.readers.visit; return !!v && (isTitle(v.want) ? s.shelves.burns >= v.wait : v.wrong.length > 0); };
/** After a wrong guess they read by the stove until you finish another book. */
export const canLend = (s: GameState) => !!s.readers.visit && !isTitle(s.readers.visit.want) && s.stats.booksEver >= s.readers.visit.wait;
export function lend(s: GameState, id: string): 'right' | 'wrong' | null {
  const v = s.readers.visit;
  if (!v || !canLend(s) || !v.shown.includes(id) || v.wrong.includes(id)) return null;
  if (id !== v.want) { v.wrong.push(id); v.wait = s.stats.booksEver + 1; return 'wrong'; }
  leaveWith(s);
  return 'right';
}
function leaveWith(s: GameState) {
  const r = s.readers;
  r.loan = { want: r.visit!.want, back: s.stats.totalTime + LOAN, who: r.visit!.who }; r.visit = null;
}
/** Somebody who wanted a title gets it the moment a library opens under that name. */
export function titleServed(s: GameState) {
  const t = titleNow(s), v = s.readers.visit;
  if (t && v && v.want === titleKey(...t)) leaveWith(s);
}
/** No hard feelings: someone else will come another time. */
export function sendAway(s: GameState): boolean {
  const r = s.readers;
  if (!r.visit) return false;
  r.visit = null; r.next = s.stats.totalTime + READER_GAP; r.helped++;
  return true;
}
