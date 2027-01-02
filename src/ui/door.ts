// Screens for readers, and for words found in the ashes.
import { ENDING } from '../content/endings';
import { STORIES } from '../content/stories';
import { WRONG } from '../content/readers';
import { pageTitle } from '../content/pages';
import { titleText } from '../content/words';
import { fillable, knownWords, pinned, wordName } from '../core/charred';
import { canLend, hinting, isTitle, readerFor } from '../core/readers';
import { fmtTime } from '../core/num';
import type { GameState } from '../core/types';
import { cover } from './art';
import { doorway, scrap, tome } from './charredart';
import { esc } from './morph';

/** On the desk: who's at the door, and what this library is called. */
export function doorStrip(s: GameState): string {
  const r = s.readers, v = r.visit;
  let out = '';
  if (v) {
    const who = readerFor(v.want, v.who), wait = !isTitle(v.want) && !canLend(s);
    out += `<button class="caller-strip ${wait ? 'waiting' : ''}" data-k="v${r.helped}" data-act="door">${doorway(who, v.want, 'mini')}<span><b>${wait ? 'Reading by the stove' : 'Somebody’s at the door'}</b><small>${esc(who.who)}${wait ? '. Ask again after the next book.' : ''}</small></span></button>`;
  } else if (r.loan) {
    const [a, b] = r.loan.want.split(' ');
    out += `<div class="caller-strip lent" data-k="l">${b ? tome(a, b, 'mini') : cover(a, 1)}<span><b>“${esc(b ? titleText(a, b) : ENDING[a]?.title ?? '')}” is out</b><small>Due back in ${fmtTime(Math.max(1, r.loan.back - s.stats.totalTime))}</small></span></div>`;
  }
  return out;
}
export function readerDialog(s: GameState, choice: string | null, wrongNow: boolean): string {
  const v = s.readers.visit;
  if (!v) return '';
  const r = readerFor(v.want, v.who), title = isTitle(v.want), can = canLend(s);
  const middle = title
    ? `<p class="sub">It’s one of your burnt pages. Put its words back, and the first copy is theirs. They’ll wait as long as it takes.</p>`
    : `${wrongNow ? `<p class="remark">${esc(WRONG[(v.wrong.length - 1) % WRONG.length])}</p>` : ''}<p class="sub">${can ? 'Which story do they mean? Tap one to read it.' : 'They’ve sat down to read something else. Ask again when another book is finished.'}</p>
      <div class="lend">${v.shown.map(id => { const no = v.wrong.includes(id); return `<button data-k="${id}" data-act="lendpick:${id}" aria-pressed="${choice === id}" ${no || !can ? 'aria-disabled="true"' : ''} class="${no ? 'no' : ''}">${cover(id, s.shelves.owned[id]?.edition ?? 1)}<small>${esc(ENDING[id]?.title ?? '')}</small></button>`; }).join('')}</div>
      ${choice && can && STORIES[choice] ? `<blockquote class="peek" data-k="p${choice}">${esc(STORIES[choice].body)} ${esc(STORIES[choice].end)}</blockquote>` : ''}`;
  return `<div class="arrival" data-k="v${s.readers.helped}">${doorway(r, v.want, 'grand')}<h2>${esc(r.who)}</h2></div>
  <blockquote class="ask">“${esc(r.ask)}”</blockquote>${hinting(s) ? `<blockquote class="ask hint">“${esc(r.hint)}”</blockquote>` : ''}${middle}
  <div class="acts"><button class="link" data-act="sendaway">Not today, sorry</button><button class="link" data-act="cancel">Let them wait</button>${title ? `<button class="big" data-act="towords">Go to the burnt pages</button>` : `<button class="big" data-act="lend" ${choice && can ? '' : 'aria-disabled="true"'}>Lend it</button>`}</div>`;
}
/** What a charred word pulled out of the fire looks like in the ashes. */
export const foundWords = (s: GameState, ids: string[]) => { const p = pinned(s), fits = p?.gaps.find(w => ids.includes(w)); return ids.length ? `<div class="from-ash"><p class="sub">${ids.length === 1 ? 'One word' : `${['', '', 'Two', 'Three'][ids.length]} words`} wouldn’t burn.</p><div class="scraps">${ids.map((id, i) => `<span class="rescued" style="--i:${i}">${scrap(id)}</span>`).join('')}</div>${s.charred.last.length === 3 && knownWords(s).length <= 3 ? '<p class="sub">They’ve fallen out of a story. The burnt pages are under your shelf.</p>' : fits && fillable(s, p!.key).includes(fits) ? `<p class="sub">There’s a gap for “${wordName(fits)}” in ${esc(pageTitle(p!.key))}.</p>` : ''}</div>` : ''; };
