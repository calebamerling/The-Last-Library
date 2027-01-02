// The burnt pages under the shelf: three to work on, and every story you've put back together.
import { PAGES, pageRule, pageTitle, wholeText } from '../content/pages';
import { WORD, WORDS } from '../content/words';
import { STOCK, allPages, canInk, charredBy, copies, fillable, gapsLeft, inkCost, inkOn, knownWords, nextWord, openPages, pagesDone, pinned, spareWords, wordName } from '../core/charred';
import { fmtTime } from '../core/num';
import type { GameState } from '../core/types';
import { leafCut, scrap, tome } from './charredart';
import { esc } from './morph';

const some = (n: number) => `${n} ${n === 1 ? 'word' : 'words'}`;
/** The story with its gaps. A word you have glows where it fits; the rest carry a number for their clue below. */
function torn(s: GameState, key: string, text: string, left: string[]): string {
  const seen = new Set<string>();
  return text.split(/(\{\w+\}[^\s{]*)/).map(part => {
    const [, w, end] = part.match(/^\{(\w+)\}(.*)$/) ?? [];
    if (!w) return esc(part);
    return `<span class="whole1">${gap(w)}${esc(end)}</span>`; // so a full stop never starts a line
  }).join('');
  function gap(w: string): string {
    if (!left.includes(w)) return `<span class="putback">${wordName(w)}</span>`;
    if (copies(s, w) && !seen.has(w)) { seen.add(w); return `<button class="miss" data-act="gap:${w}:${key}" aria-label="Put “${wordName(w)}” here">${wordName(w)}</button>`; }
    return `<span class="miss">${copies(s, w) ? '…' : left.filter(x => !copies(s, x)).indexOf(w) + 1}</span>`;
  }
}
function leaf(s: GameState, key: string, text: string, all: number, on: boolean): string {
  const left = gapsLeft(s, key), lack = left.filter(w => !copies(s, w));
  return `<article class="leaf3 ${on ? 'on' : ''}" data-k="${key}"><span class="back3" style="--cut:${leafCut(key)}"></span><h4>${esc(pageTitle(key))}</h4><p class="earns">When it’s whole: ${esc(pageRule(key))}</p><p class="torn">${torn(s, key, text, left)}</p>
  ${lack.length ? `<ol class="lacks">${lack.map((w, i) => `<li data-k="${w}"><b>${i + 1}</b><span>${w in s.charred.words ? `${WORD[w].text}. You’ve none left.` : `${esc(WORD[w].clue[0].toUpperCase() + WORD[w].clue.slice(1))}.`}</span></li>`).join('')}</ol>` : ''}
  <div class="foot3"><span>${all - left.length} of ${all} back</span>${on ? '<b>Pinned</b>' : `<button class="chip act" data-act="pinpage:${key}">Pin this page</button>`}</div></article>`;
}
function charring(s: GameState): string {
  const n = charredBy(s), t = nextWord(s);
  return `${n ? `${some(n)} ${n === 1 ? 'is' : 'are'} ready for your next fires.` : 'No words are ready for the next fire yet.'}${n < STOCK ? ` Another will have charred in ${fmtTime(Math.max(60, t))}.` : ''}${n ? ' Burn 5 books for one, 10 for two, 16 for three.' : ''}`;
}
export function pagesSection(s: GameState, v: { open: string | null }): string {
  const known = knownWords(s); if (!known.length && !pagesDone(s).length) return '';
  const open = openPages(s), pin = pinned(s), done = pagesDone(s).reverse(), fits = open.reduce((n, p) => n + fillable(s, p.key).length, 0), every = allPages(s), have = WORDS.filter(w => copies(s, w.id));
  return `<section class="charred" data-k="charred"><h3 data-tip="charred">Burnt pages</h3><p class="sub">${every ? 'Every page is whole. Spare words can go over a story again in fresh ink, and its rule gets stronger.' : 'Put the missing words back and the story’s rule is yours for good. Each word fills one gap. The next words you find will suit the pinned page.'}</p>
  ${open.length ? `<div class="leaves3">${open.map(p => leaf(s, p.key, p.text, p.gaps.length, p === pin)).join('')}</div>` : ''}
  <div class="charring">${every ? '' : `<button class="big" data-act="fillall" ${fits ? '' : 'aria-disabled="true"'}>${fits ? 'Fill in every word that fits' : 'No words fit yet'}</button>`}<p class="sub">${charring(s)}</p></div>
  ${have.length ? `<div class="scraps tray">${have.map(w => `<span data-k="${w.id}">${scrap(w.id, copies(s, w.id))}</span>`).join('')}</div>` : ''}
  <p class="sub tally">${done.length} of ${PAGES.length} pages restored. ${known.length} of ${WORDS.length} words found${every ? `, and ${some(spareWords(s))} to spare` : ''}.</p>
  ${done.length ? `<div class="cards whole3">${done.map(({ key }) => { const [a, b] = key.split(' '), ink = inkOn(s, key), shown = v.open === key; return `<article class="card" data-k="${key}">${tome(a, b)}<header><h4>${esc(pageTitle(key))}</h4></header><p>${esc(pageRule(key, ink))}</p>${shown ? `<blockquote>${esc(wholeText(key))}</blockquote>` : ''}<footer><button class="link" data-act="read:${key}">${shown ? 'Close it' : 'Read it'}</button>${every ? `<button class="chip act" data-act="inkpage:${key}" ${canInk(s, key) ? '' : 'aria-disabled="true"'}>Ink it again: ${some(inkCost(s, key))}</button>` : ''}</footer>${ink ? `<small>Inked ${ink === 1 ? 'once' : `${ink} times`}</small>` : ''}</article>`; }).join('')}</div>` : ''}</section>`;
}
