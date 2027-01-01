// Writes sample saves for the test panel, taken from a real simulated game.
import { mkdirSync, writeFileSync } from 'node:fs';
import { exportCode } from '../core/save';
import { clone } from './bot';
import { simulate } from './month';
mkdirSync('public/jumps', { recursive: true });
const r = simulate('casual', 'sensible', 4, 7, clone);
for (const [k, s] of Object.entries(r.snaps)) writeFileSync(`public/jumps/${k}.txt`, exportCode(s));
