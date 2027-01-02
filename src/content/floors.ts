// The Deep Stacks: the floors under the library. Each is one library with something strange about it.
import type { Piece } from '../core/types';
import { CURSES } from './curses';

/** `ease` is the share of the usual books a floor asks for when this is its rule. */
export interface Strange { id: string; title: string; say: string; rule: string; pieces: Piece[]; ease: number }
// IDs are permanent, and so is the order of FIRST: saves only remember how many floors are done.
export const STRANGE: Strange[] = [
  { id: 'dark', title: 'The Unlit Room', say: 'The books down here read you.', rule: 'No candle will burn.', pieces: [{ kind: 'noCandle' }], ease: 1 },
  { id: 'hush', title: 'The Hush', say: 'There’s a sign. It’s whispering.', rule: 'The button does nothing, for you or anyone else.', pieces: [{ kind: 'noPress' }], ease: 1 },
  { id: 'steep', title: 'The Steep Stairs', say: 'They’re made for somebody with longer legs, and only one thought.', rule: 'Your pets won’t come down.', pieces: [{ kind: 'noPets' }], ease: 1 },
  { id: 'alone', title: 'The Narrow Floor', say: 'One corridor. One kind of hat on the pegs.', rule: 'You can only hire one kind of helper.', pieces: [{ kind: 'oneKind', share: 1e-9 }], ease: 1 },
  { id: 'dear', title: 'The Tollgate', say: 'A small window. A smaller man. A very large book of prices.', rule: 'Helpers cost a million times as much.', pieces: [{ kind: 'prices', factor: 1e6 }], ease: 0.95 },
  { id: 'shelf', title: 'The Short Shelf', say: 'Somebody has sawn it, and kept the other half.', rule: 'Only the first place on your shelf counts.', pieces: [{ kind: 'oneShelf' }], ease: 0.9 },
  { id: 'damp', title: 'The Damp', say: 'The wallpaper is reading over your shoulder, and it’s thirsty.', rule: 'It soaks up a twentieth of your unspent words every second.', pieces: [{ kind: 'rot', perSecond: 0.05 }], ease: 1 },
  { id: 'empty', title: 'The Waiting Room', say: 'Forty chairs. A ticket machine. You’re number one, and so is everybody.', rule: 'None of your people will come down.', pieces: [{ kind: 'noStaff' }], ease: 1 },
  { id: 'early', title: 'Early Closing', say: 'The bell goes, and the building means it.', rule: 'After ten minutes, everyone works a thousand times slower.', pieces: [{ kind: 'sprint', seconds: 600, gain: 0, after: 0.001 }], ease: 0.9 },
  { id: 'long', title: 'The Long Gallery', say: 'You can see the far end. It’s waving.', rule: 'Books are a thousand times as long.', pieces: [{ kind: 'length', factor: 1000 }], ease: 0.95 },
  { id: 'few', title: 'The Small Staffroom', say: 'There are sixty cups. There have always been sixty cups.', rule: 'No more than 60 helpers fit.', pieces: [{ kind: 'cap', most: 60 }], ease: 0.85 },
  { id: 'top', title: 'The Upside-Down Floor', say: 'The ceiling is carpeted, and very worn.', rule: 'Scribes and binders do almost nothing.', pieces: [{ kind: 'who', who: 'scribe', factor: 0.01 }, { kind: 'who', who: 'binder', factor: 0.01 }], ease: 1 },
];
export const STRANGE_BY: Record<string, Strange> = Object.fromEntries(STRANGE.map(x => [x.id, x]));
/** Every fifth floor has one of the cursed books on it, and it isn't chained. */
interface Loose { curse: string; rules: string[]; say: string }
const LOOSE: Loose[] = [
  { curse: 'hymnal', rules: ['hush', 'dark'], say: 'It’s off its chain. It has learned a hymn, and would like you to stop humming it.' },
  { curse: 'primer', rules: ['damp', 'steep'], say: 'It’s off its chain. It has finished A and is looking at you, which begins with Y.' },
  { curse: 'one_street', rules: ['shelf', 'dear'], say: 'It’s off its chain. Every door on the landing is your own front door.' },
  { curse: 'diary', rules: ['empty', 'steep'], say: 'It’s off its chain. It has read what you wrote about it.' },
  { curse: 'hourglass', rules: ['early', 'dark'], say: 'It’s off its chain. There’s sand on every stair, and it’s running uphill.' },
  { curse: 'debts', rules: ['dear', 'few'], say: 'It’s off its chain. It knows what you owe, and who told you that you didn’t.' },
];
/** The first floors are in this order. After that two rules share a floor, a different two each time round. */
const FIRST = ['dark', 'hush', 'steep', 'alone', '', 'dear', 'empty', 'damp', 'shelf', '', 'early', 'long', 'few', 'top', ''];
const AGREE = (a: string, b: string) => a !== b && ![a, b].every(x => ['dear', 'few', 'alone', 'top'].includes(x)); // these together could leave nobody able to start

// ---------- what each floor leaves you ----------
export interface Gift { id: string; text: string; pieces: Piece[] }
const GIFTS: Gift[] = [
  { id: 'all', text: 'Everyone works 25% faster, for good.', pieces: [{ kind: 'all', gain: 0.25 }] },
  { id: 'ash', text: 'Every book leaves 25% more ash, for good.', pieces: [{ kind: 'ash', gain: 0.25 }] },
  { id: 'bright', text: 'The candle adds 50% more to its stage, for good.', pieces: [{ kind: 'bright', gain: 0.5 }] },
  { id: 'prices', text: 'Helpers cost a fifth less, for good.', pieces: [{ kind: 'prices', factor: 0.8 }] },
];
const BIG: Record<number, Gift> = {
  5: { id: 'pet', text: 'A fourth pet can sit on your desk.', pieces: [] },
  10: { id: 'stories', text: 'Three new stories can be found.', pieces: [] },
  15: { id: 'place', text: 'Your shelf gets another place.', pieces: [] },
};
const DEEPER: Gift = { id: 'amplify', text: 'Every story on your shelf is a tenth stronger, for good.', pieces: [{ kind: 'amplify', gain: 0.1 }] };
export const PET_FLOOR = 5, STORY_FLOOR = 10, PLACE_FLOOR = 15;

export interface Floor { n: number; title: string; say: string; rules: Strange[]; pieces: Piece[]; ease: number; loose: string | null; gift: Gift }
/** The fewest books a floor can ask for, and the share of your best library here that it asks for if that's more. Past `flat` it's your own best that sets the pace, so there's never a wall. */
export const DEPTH = { from: 20, step: 1.05, share: 0.6, more: 0.06, level: 8, after: 0.01, flat: 30, leave: 0.75, wait: 0.97, least: 10 };
export const goalFor = (f: Floor, most: number) => { const n = f.n - 1, far = Math.min(n, DEPTH.flat), k = DEPTH.share + DEPTH.more * Math.min(n, DEPTH.level - 1) + DEPTH.after * Math.max(0, far + 1 - DEPTH.level); return Math.round(Math.max(DEPTH.from * DEPTH.step ** far + n - far, most * k) * f.ease); };
const made = new Map<number, Floor>();
export function floorAt(n: number): Floor {
  const hit = made.get(n); if (hit) return hit;
  const boss = n % 5 === 0, round = Math.floor((n - 1) / 15);
  let ids: string[], title: string, say: string, loose: string | null = null;
  if (boss) { const b = LOOSE[(n / 5 - 1) % LOOSE.length]; ids = b.rules; loose = b.curse; title = CURSES.find(c => c.id === b.curse)!.title; say = b.say; }
  else {
    const i = n - 1 - Math.floor((n - 1) / 5), list = FIRST.filter(Boolean), a = n < 15 ? FIRST[n - 1] : list[(i * 5) % list.length];
    ids = [a]; if (round) for (let k = 1; k <= list.length; k++) { const b = list[(i * 5 + round * 2 + k) % list.length]; if (AGREE(a, b)) { ids.push(b); break; } }
    title = STRANGE_BY[a].title; say = STRANGE_BY[a].say;
  }
  const rules = ids.map(x => STRANGE_BY[x]), ease = rules.reduce((n, r) => n * r.ease, 1);
  const gift = boss ? BIG[n] ?? DEEPER : GIFTS[(n - 1 - Math.floor((n - 1) / 5)) % GIFTS.length];
  const f: Floor = { n, title, say, rules, pieces: rules.flatMap(r => r.pieces), ease, loose, gift };
  made.set(n, f); return f;
}
