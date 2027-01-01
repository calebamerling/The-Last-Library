// Looks for runaway combinations: many shelves, same starting point, how much ash each makes in two hours.
import { readFileSync } from 'node:fs';
import { ENDING } from '../content/endings';
import { importCode } from '../core/save';
import { bindingOpen, ownedIds, slotCount } from '../core/shelves';
import { clone, evaluate, randomShelf, rng, type Shelf } from './bot';
for (const day of process.argv.slice(2)) {
  const s = importCode(readFileSync(`public/jumps/${day}.txt`, 'utf8')), rand = rng(3), own = ownedIds(s), n = slotCount(s);
  s.phase = 'shelving'; s.characters.fireAt = 0;
  const all: { v: number; shelf: Shelf }[] = [];
  for (let i = 0; i < 220; i++) { const shelf = randomShelf(own, n, bindingOpen(s), rand); all.push({ shelf, v: evaluate(clone(s), shelf, 240, 7200) }); }
  all.sort((a, b) => a.v - b.v);
  const mid = all[all.length >> 1].v, name = (x: Shelf) => x.map(y => y ? [y.a, y.b].filter(Boolean).map(i => ENDING[i!].title).join(' + ') : '-').join(' | ');
  console.log(`${day}: ash, as powers of ten. middle ${mid.toFixed(1)}, 90th ${all[198].v.toFixed(1)}, best ${all[219].v.toFixed(1)}\n  best: ${name(all[219].shelf)}\n  second: ${name(all[218].shelf)}`);
}
