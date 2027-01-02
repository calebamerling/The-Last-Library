// Screens for charred titles and for readers.
import { ENDING } from '../content/endings';
import { STORIES } from '../content/stories';
import { WRONG } from '../content/readers';
import { TITLE_COUNT, TRUE_TITLES, WORD, WORDS, depth, isTrue, titleTale, titleText, titleVoices } from '../content/words';
import { ownedWords, titleNow } from '../core/charred';
import { canLend, hinting, isTitle, readerFor } from '../core/readers';
import { fmtTime } from '../core/num';
import type { GameState } from '../core/types';
import { cover } from './art';
import { doorway, scrap, sigil, tome } from './charredart';
import { esc } from './morph';

/** On the desk: who's at the door, and what this library is called. */
export function doorStrip(s: GameState): string {
  const r = s.readers, v = r.visit, t = titleNow(s);
  let out = '';
  if (v) {
    const who = readerFor(v.want, v.who), wait = !isTitle(v.want) && !canLend(s);
    out += `<button class="caller-strip ${wait ? 'waiting' : ''}" data-k="v${r.helped}" data-act="door">${doorway(who, v.want, 'mini')}<span><b>${wait ? 'Reading by the stove' : 'Somebody’s at the door'}</b><small>${esc(who.who)}${wait ? '. Ask again after the next book.' : ''}</small></span></button>`;
  } else if (r.loan) {
    const [a, b] = r.loan.want.split(' ');
    out += `<div class="caller-strip lent" data-k="l">${b ? tome(a, b, 'mini') : cover(a, 1)}<span><b>“${esc(b ? titleText(a, b) : ENDING[a]?.title ?? '')}” is out</b><small>Due back in ${fmtTime(Math.max(1, r.loan.back - s.stats.totalTime))}</small></span></div>`;
  }
  if (t) out += `<button class="nameplate" data-k="n" data-act="go:shelves">${sigil(t[0])}<span><small>This library is called</small><b>${esc(titleText(...t))}</b></span>${sigil(t[1])}</button>`;
  return out;
}
export function readerDialog(s: GameState, choice: string | null, wrongNow: boolean): string {
  const v = s.readers.visit;
  if (!v) return '';
  const r = readerFor(v.want, v.who), title = isTitle(v.want), can = canLend(s);
  const own = ownedWords(s);
  const middle = title
    ? `<p class="sub">Make this title from your charred words, and open a library under it. They’ll wait as long as it takes.</p><div class="scraps small">${own.map(id => scrap(id)).join('')}</div>`
    : `${wrongNow ? `<p class="remark">${esc(WRONG[(v.wrong.length - 1) % WRONG.length])}</p>` : ''}<p class="sub">${can ? 'Which story do they mean? Tap one to read it.' : 'They’ve sat down to read something else. Ask again when another book is finished.'}</p>
      <div class="lend">${v.shown.map(id => { const no = v.wrong.includes(id); return `<button data-k="${id}" data-act="lendpick:${id}" aria-pressed="${choice === id}" ${no || !can ? 'aria-disabled="true"' : ''} class="${no ? 'no' : ''}">${cover(id, s.shelves.owned[id]?.edition ?? 1)}<small>${esc(ENDING[id]?.title ?? '')}</small></button>`; }).join('')}</div>
      ${choice && can && STORIES[choice] ? `<blockquote class="peek" data-k="p${choice}">${esc(STORIES[choice].body)} ${esc(STORIES[choice].end)}</blockquote>` : ''}`;
  return `<div class="arrival" data-k="v${s.readers.helped}">${doorway(r, v.want, 'grand')}<h2>${esc(r.who)}</h2></div>
  <blockquote class="ask">“${esc(r.ask)}”</blockquote>${hinting(s) ? `<blockquote class="ask hint">“${esc(r.hint)}”</blockquote>` : ''}${middle}
  <div class="acts"><button class="link" data-act="sendaway">Not today, sorry</button><button class="link" data-act="cancel">Let them wait</button>${title ? `<button class="big" data-act="towords">Go to the words</button>` : `<button class="big" data-act="lend" ${choice && can ? '' : 'aria-disabled="true"'}>Lend it</button>`}</div>`;
}
/** What a charred word pulled out of the fire looks like in the ashes. */
export const foundWords = (s: GameState, ids: string[]) => ids.length ? `<div class="from-ash"><p class="sub">${ids.length === 1 ? 'One word' : `${['', '', 'Two', 'Three'][ids.length]} words`} wouldn’t burn.</p><div class="scraps">${ids.map((id, i) => `<span class="rescued" style="--i:${i}">${scrap(id, depth(s.charred.words[id] ?? 1))}</span>`).join('')}</div>${Object.values(s.charred.words).reduce((a, b) => a + b, 0) <= 3 ? '<p class="sub">Any two make a title, and a title is a rule. You’ll find them under your shelf.</p>' : ''}</div>` : '';

export function titleSection(s: GameState): string {
  const c = s.charred, own = ownedWords(s), free = s.phase === 'shelving', [a, b] = c.title, t = titleNow(s);
  if (!own.length) return '';
  const made = Object.keys(c.made), real = made.filter(k => k in TRUE_TITLES), v = t && WORD[a] && WORD[b] ? titleVoices(a, b, c.words) : [];
  const place = (id: string | undefined, n: string) => id ? `<button class="socket" data-k="${n}${id}" data-act="word:${id}" ${free ? '' : 'aria-disabled="true"'} aria-label="Take out ${esc(WORD[id]?.text ?? id)}">${scrap(id)}</button>` : `<span class="socket empty" data-k="${n}">${n === 'a' ? 'First word' : 'Second word'}</span>`;
  const known = t && `${a} ${b}` in c.made;
  return `<section class="charred" data-k="charred"><h3 data-tip="charred">Charred words</h3><p class="sub">${free ? 'Two words make a title, and a title is a rule. The first word speaks loudest.' : 'This title holds until you burn the library.'}</p>
  <div class="press-bed ${t ? 'set' : ''} ${t && isTrue(a, b) && known ? 'golden' : ''}"><div class="plinth">${t ? tome(a, b, 'hero') : '<span class="tome none"><i>No title yet</i></span>'}</div>
    <div class="setting"><div class="sockets">${place(a, 'a')}${free && t ? '<button class="swap" data-act="swapwords" aria-label="Swap the two words"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 11h19l-5-5M26 21H7l5 5"/></svg></button>' : '<i class="gap"></i>'}${place(b, 'b')}</div>
    ${v.length ? `<ol class="voices">${v.map((x, i) => `<li data-k="${i}" class="${i && !isTrue(a, b) ? 'soft' : ''}"><b>${esc(WORD[c.title[i]].text)}</b><span>${esc(x.rule)}</span></li>`).join('')}</ol><blockquote>${esc(known || !isTrue(a, b) ? titleTale(a, b) : 'The two words lean together, as if they’d been printed that way.')}</blockquote>${isTrue(a, b) ? `<p class="always">${known ? 'This was always a book. Both words speak at full voice.' : 'Something about this one rings. Open a library under it.'}</p>` : ''}` : `<p class="sub">${own.length < 2 ? 'You need one more word.' : free ? 'Tap a word below to set it here.' : 'You can set one after the next fire.'}</p>`}</div></div>
  <div class="scraps tray">${own.map(id => `<button data-k="${id}" data-act="word:${id}" aria-pressed="${c.title.includes(id)}" ${free ? '' : 'aria-disabled="true"'}>${scrap(id, depth(c.words[id]))}</button>`).join('')}</div>
  <p class="sub tally">${own.length} of ${WORDS.length} words. ${made.length} of ${TITLE_COUNT} titles made.${real.length ? ` ${real.length} of ${Object.keys(TRUE_TITLES).length} were always books.` : made.length > 2 ? ' A few titles were always books. Readers may know which.' : ''}</p>
  ${real.length ? `<div class="cards">${real.map(k => { const [x, y] = k.split(' '); return `<article class="card truth" data-k="${k}">${tome(x, y)}<header><h4>${esc(titleText(x, y))}</h4></header><blockquote>${esc(TRUE_TITLES[k])}</blockquote></article>`; }).join('')}</div>` : ''}</section>`;
}
