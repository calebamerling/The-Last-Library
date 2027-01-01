// How much ash each charred word is worth, as a multiple of the same library without a title.
import { readFileSync } from 'node:fs';
import { WORDS, TRUE_TITLES, titleText } from '../content/words';
import { importCode } from '../core/save';
import { touch } from '../core/rules';
import { newDesk } from '../core/state';
import { clone, evaluate } from './bot';
for (const day of process.argv.slice(2)) {
  const s = importCode(readFileSync(`public/jumps/${day}.txt`, 'utf8')); s.phase = 'shelving'; s.desk = newDesk('ordinary_fire'); s.characters.fireAt = 0;
  for (const w of WORDS) s.charred.words[w.id] = 11; // as strong as they get
  const run = (t: string[]) => { const c = clone(s); c.charred.title = t; touch(c); return evaluate(c, s.shelves.slots, 240, 7200); }, base = run([]);
  const all = [...WORDS.map((w, i) => [w.id, WORDS[(i + 5) % 24].id]), ...WORDS.map((w, i) => [w.id, WORDS[(i + 13) % 24].id]), ...Object.keys(TRUE_TITLES).map(k => k.split(' '))].map(t => ({ t, v: 10 ** (run(t) - base) })).sort((a, b) => b.v - a.v);
  console.log(`${day}: best ${all.slice(0, 5).map(x => `${titleText(x.t[0], x.t[1])} x${x.v.toFixed(1)}`).join(', ')} | middle x${all[all.length >> 1].v.toFixed(2)} | worst ${all.slice(-3).map(x => `${titleText(x.t[0], x.t[1])} x${x.v.toFixed(2)}`).join(', ')}`);
}
