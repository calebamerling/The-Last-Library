import { GENRE, GENRES, LAST_GENRE, TOGETHER, WAVE, pct, type Genre } from '../content/genres';
import { PET } from '../content/pets';
import { formsIn, haunted, inWave, spellbound, twistIn } from '../core/engine';
import { BLEND, STAYS, canBlend, fondOf, genreFill, genreLevel, genreStrength, genresOpen, lastOpen, leftOpen, slowest, staysAt, togetherNow } from '../core/genres';
import { fmtTime } from '../core/num';
import { onDesk } from '../core/pets';
import { rulesOf } from '../core/rules';
import type { GameState } from '../core/types';
import { genreScene } from './genreart';
import { esc } from './morph';

const bar = (p: number) => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;
/** What the genre you chose is doing at this moment. */
function doing(s: GameState, id: string): string {
  const d = s.desk, r = rulesOf(s), c = d.clock % WAVE.every;
  if (id === 'ghost') { const h = haunted(d.still); return h >= 1 ? 'fully haunted' : h ? `${Math.round(h * 100)}% haunted` : 'waiting for quiet'; }
  if (id === 'sea') return inWave(d.clock) ? `the wave’s in for ${fmtTime(WAVE.every - c)}` : `next wave in ${fmtTime(WAVE.from - c)}`;
  if (id === 'office') { const n = formsIn(s); return n ? `${n} ${n === 1 ? 'form' : 'forms'}, ${pct(r.forms * Math.log2(1 + n / 20))} faster` : 'no forms yet'; }
  if (id === 'love') return d.candle || d.wander ? 'sharing the candle' : 'waiting for a candle';
  if (id === 'mystery') { const n = twistIn(s); return n ? `a twist in ${n} ${n === 1 ? 'book' : 'books'}` : 'there’s a twist in this one'; }
  if (id === 'tall') return d.spell > 0 ? `the spell holds for ${fmtTime(Math.ceil(d.spell))}` : spellbound(s, r) ? 'somebody’s keeping it going' : 'press Write to cast it';
  return 'all of them at once';
}
export function genreChip(s: GameState): string[] {
  const x = s.genres; if (!genresOpen(s) || !x.pick) return [];
  const hot = (id: string) => (id === 'sea' && inWave(s.desk.clock)) || (id === 'ghost' && haunted(s.desk.still) > 0) || (id === 'mystery' && !twistIn(s)) || (id === 'tall' && s.desk.spell > 0);
  return [x.pick, x.second].filter(g => GENRE[g]).map(g => `<span data-k="genre-${g}" data-tip="genre:${g}" class="chip gchip ${hot(g) ? 'hot' : ''}" style="--hue:${GENRE[g].hue}"><i></i>${esc(GENRE[g].title)}: ${doing(s, g)}</span>`);
}
export function genreTip(s: GameState, id: string) {
  const g = GENRE[id], l = genreLevel(s, id), share = s.genres.second === id ? BLEND : 1, stay = staysAt(l), next = STAYS.find(([n]) => n > l);
  return { title: g.title, text: [g.rule(genreStrength(l) * share), 'Each book you finish teaches you its kind, for good. Levels make the rule stronger.'],
    now: [['Level', `${l}`], ['Works in every library', stay ? pct(stay) : 'from level 5'], ...(next && stay ? [[`At level ${next[0]}`, pct(next[1])] as [string, string]] : [])] as [string, string][] };
}
function card(s: GameState, g: Genre): string {
  const x = s.genres, free = s.phase === 'shelving', l = genreLevel(s, g.id), on = x.pick === g.id, second = x.second === g.id, open = leftOpen(s) === g.id, stay = staysAt(l), fan = fondOf(s, g.id) ? PET[(onDesk(s) as string[]).find(p => g.pet.includes(p))!] : null;
  const state = on ? (second || x.second ? 'Mostly this' : free ? 'Chosen' : 'Writing these') : second ? 'Blended in' : open ? 'Left open on the side' : stay ? `${pct(stay)} in every library` : '';
  return `<button class="genre ${on ? 'on' : ''} ${second ? 'second' : ''}" data-k="${g.id}" data-act="genre:${g.id}" aria-pressed="${on || second}" ${free ? '' : 'aria-disabled="true"'} style="--hue:${g.hue}">${genreScene(g.id)}<span class="gt"><b>${esc(g.title)}</b><em>${l}</em></span>${bar(genreFill(s, g.id))}<span class="gr">${esc(g.rule(genreStrength(l) * (second ? BLEND : 1)))}</span>${state || fan ? `<small>${[state, fan ? `The ${fan.title.toLowerCase()} loves these` : ''].filter(Boolean).join('. ')}</small>` : ''}</button>`;
}
export function genreSection(s: GameState): string {
  if (!genresOpen(s)) return '';
  const free = s.phase === 'shelving', low = slowest(s), have = togetherNow(s), all = [...GENRES, ...(lastOpen(s) ? [LAST_GENRE] : [])];
  const say = free ? (canBlend(s) ? 'Choose one, and another to blend in. Every book in the next library will be one or the other.' : s.genres.pick ? 'Every book in the next library will be this kind. Tap another to change it.' : 'Choose what the next library writes. Every kind has its own rule.') : 'You can change this after the next fire.';
  return `<section class="genres" data-k="genres"><h3 data-tip="genres">What kind of stories?</h3><p class="sub">${say}</p><div class="gcards">${all.map(g => card(s, g)).join('')}</div>
  <ol class="together" data-tip="together">${TOGETHER.map((t, i) => `<li data-k="${i}" class="${i < have ? 'got' : i === have ? 'next' : ''}"><b>All six at ${t.level}</b><span>${i < have ? `${esc(t.title)}. ${esc(t.text)}` : i === have ? (i === 3 ? 'Something’s been waiting for this.' : esc(t.text)) : 'Not yet'}</span>${i === have ? `${bar(GENRES.reduce((n, g) => n + Math.min(t.level, genreLevel(s, g.id)), 0) / (6 * t.level))}<small>The lowest is at ${low}</small>` : ''}</li>`).join('')}</ol></section>`;
}
