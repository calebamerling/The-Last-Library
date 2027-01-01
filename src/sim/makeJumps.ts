// Writes sample saves for the test panel: what a casual player has on a given morning.
import { mkdirSync, writeFileSync } from 'node:fs';
import { clone } from './bot';
import { simulate } from './month';
import { exportCode } from '../core/save';
const { snaps, state } = simulate('casual', 'sensible', 31, 7, clone);
mkdirSync('public/jumps', { recursive: true });
for (const d of [2, 4, 10, 20, 27]) writeFileSync(`public/jumps/day${d}.txt`, exportCode(snaps[`day${d}`]));
writeFileSync('public/jumps/day30.txt', exportCode(state));
