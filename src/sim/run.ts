import { simulate, summary, type Player } from './month';
import { BALANCE, HELPERS } from '../core/state';
import type { Skill } from './bot';
// npm run sim -- [days] [-v] [casual|active] [careless|sensible|hunter]
// TUNE='{"B":{"needGrowth":3},"H":{"quill":{"out":0.4}}}' tries other numbers without editing anything.
const tune = JSON.parse(process.env.TUNE ?? '{}');
Object.assign(BALANCE, tune.B);
for (const [k, v] of Object.entries(tune.H ?? {})) Object.assign(HELPERS[k as keyof typeof HELPERS], v);
const args = process.argv.slice(2), days = Number(args.find(a => /^\d+$/.test(a)) ?? 4), verbose = args.includes('-v');
const pick = <T extends string>(all: T[]) => { const p = all.filter(a => args.includes(a)); return p.length ? p : all; };
for (const p of pick<Player>(['casual', 'active'])) for (const k of pick<Skill>(['careless', 'sensible', 'hunter'])) {
  const t = Date.now(), r = simulate(p, k, days, Number(process.env.SEED ?? 7));
  console.log(`\n${p} / ${k}  (${((Date.now() - t) / 1000).toFixed(1)}s)\n    ${summary(r)}`);
  for (const g of r.gaps) console.log(`    DEAD ${g.length.toFixed(0)}m from ${g.from.toFixed(0)}m, day ${g.day.toFixed(1)}`);
  if (verbose) for (const e of r.entries.filter(e => e.big)) console.log(`      d${e.day.toFixed(2)} ${e.play.toFixed(1)}m ${e.what}`);
}
