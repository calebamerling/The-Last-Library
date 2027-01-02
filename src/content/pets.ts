// The creatures that come out of the ashes. IDs are permanent. `p` is how strong the creature is: 0.5 when it hatches, 1 when it's grown.
import type { Piece } from '../core/types';

export const TIERS = ['Common', 'Uncommon', 'Rare', 'Impossible'] as const;
export type PetId = 'mouse' | 'crab' | 'moth' | 'octopus' | 'worm' | 'snail' | 'fox' | 'owl' | 'toad' | 'phoenix';
export interface Pet {
  id: PetId; title: string; tier: number; hue: string;
  flame: string; turn: number;               // the colour the fire goes when this one is close
  riddle: string; how: string;               // `how` is the plain answer, shown after a while
  food: string;                              // what it levels up from
  say: string; rule: (p: number) => string; pieces: (p: number) => Piece[];
  twist: { text: string; pieces: Piece[] };  // what it learns once it's Rare
  loves: string[];                           // stories it gets the most out of
}
const pc = (x: number) => `${Math.round(x * 100)}%`;
export const PETS: Pet[] = [
  { id: 'mouse', title: 'Match-mouse', tier: 0, hue: '#3f5d58', flame: 'yellow', turn: 17, riddle: 'It only comes to people who burn in a hurry.', how: 'Light a fire within 5 minutes, with 4 books written.', food: 'Every helper hired, by you or by it.',
    say: 'Worries about everyone it hires.', rule: p => `Hires helpers for you, and talks the price down ${pc(0.12 * p)}.`, pieces: p => [{ kind: 'prices', factor: 1 - 0.12 * p }],
    twist: { text: 'A few helpers follow it out of every fire.', pieces: [{ kind: 'survivors', share: 0.06 }] }, loves: ['two_clerks', 'miser', 'census', 'staff_of_one'] },
  { id: 'crab', title: 'Paper crab', tier: 0, hue: '#2f6076', flame: 'teal', turn: 140, riddle: 'It likes a long shelf to hide behind.', how: 'Light a fire with 12 books written.', food: 'Every book it carries out of a fire. Books that have already been through one count double.',
    say: 'Folded from a page nobody claims to be missing.', rule: p => { const n = crabCarry(p); return `Carries ${n === 1 ? 'a book' : `${n} books`} out of every fire, and some of the ash.`; }, pieces: () => [],
    twist: { text: 'It saves the half-written book’s last words too, so a fire in mid-book leaves more ash.', pieces: [{ kind: 'lastWords', gain: 0.2 }] }, loves: ['inheritance', 'hungry_atlas', 'second_copy', 'unfinished'] },
  { id: 'moth', title: 'Hat moth', tier: 0, hue: '#31405f', flame: 'violet', turn: 235, riddle: 'It’s shy of anything that moves. Most of all, candles.', how: 'Place the candle once, never move it, and light a fire with 4 books written.', food: 'Every book finished while your candle isn’t on Books. Double if the candle hasn’t moved all library.',
    say: 'The hat was there first.', rule: p => `Carries a small light of its own. Where your candle isn’t, books get done ${pc(0.35 * p)} faster.`, pieces: () => [],
    twist: { text: 'Your candle burns brighter for the company.', pieces: [{ kind: 'bright', gain: 0.3 }] }, loves: ['faithful_moth', 'restless_light', 'dark_chapter', 'umbrella'] },
  { id: 'octopus', title: 'Ink octopus', tier: 1, hue: '#8a5a3c', flame: 'blue', turn: 190, riddle: 'It wants to meet somebody whose hands are never still.', how: 'Write by hand 150 times in one library, then light the fire.', food: 'Every time you press Write. Its own count, and so do presses by whoever’s at the Writing desk.',
    say: 'Uses whichever arms you aren’t using.', rule: p => `Writes beside you, ${(4 * p).toFixed(1)} times a second, and everyone’s ${pc(0.1 * p)} faster for the ink.`, pieces: p => [{ kind: 'all', gain: 0.1 * p }],
    twist: { text: 'Every press helps whatever the candle’s on.', pieces: [{ kind: 'pressPush', seconds: 0.04 }] }, loves: ['insistent_hand', 'letter_never_sent', 'night_shift', 'tide_table'] },
  { id: 'worm', title: 'Bookworm', tier: 1, hue: '#6a4a63', flame: 'green', turn: 88, riddle: 'One enormous meal is better than several small ones.', how: 'Finish a book at least 3 times the usual length, then light the fire. The candle on Pages makes books longer.', food: 'Every book it eats. Thicker books, and ones from deeper in a library, fill it up more.',
    say: 'Has a degree. Ate it.', rule: p => `Eats every fifth book. The one after leaves ×${(2 + p).toFixed(1)} the ash.`, pieces: () => [],
    twist: { text: 'It trims the dull bits, so books are a little shorter to write.', pieces: [{ kind: 'length', factor: 0.85 }] }, loves: ['would_not_close', 'hungry_atlas', 'last_proof', 'unfinished'] },
  { id: 'snail', title: 'Candle snail', tier: 1, hue: '#3c4a6b', flame: 'pale green', turn: 60, riddle: 'It set off towards you a long time ago. Wait for it.', how: 'Keep one library going for 5 hours of work, then light the fire. Time away counts, more slowly.', food: 'How long the library has stood when you light the fire. One long wait beats several short ones.',
    say: 'Nearly here.', rule: p => `Everyone gets faster the longer the library stands: ${pc(0.12 * p * Math.log2(13))} after an hour.`, pieces: p => [{ kind: 'patience', gain: 0.12 * p }],
    twist: { text: 'So does the candle.', pieces: [{ kind: 'candleGrow', gain: 0.04 }] }, loves: ['clockmaker', 'locked_door', 'silence', 'ordinary_fire'] },
  { id: 'fox', title: 'Smoke fox', tier: 1, hue: '#4a4458', flame: 'pink', turn: 310, riddle: 'It follows the smoke, if there’s still some in the air.', how: 'Light a second fire within 10 minutes of the last one, with 4 books written.', food: 'Every book finished in the rush.',
    say: 'Hard to hold. Harder to photograph.', rule: p => `For the first 3 minutes of a library, everyone’s ${pc(0.8 * p)} faster.`, pieces: p => [{ kind: 'sprint', seconds: 180, gain: 0.8 * p, after: 1 }],
    twist: { text: 'Every book you finish during the rush makes it last a little longer.', pieces: [{ kind: 'sprintExtends', seconds: 12 }] }, loves: ['short_goodbye', 'rehearsal', 'bonfire', 'borrowed_name'] },
  { id: 'owl', title: 'Page owl', tier: 2, hue: '#33503f', flame: 'silver', turn: 205, riddle: 'Leave it the building for a whole night. When you come back, don’t turn the light on.', how: 'Be away for 6 hours or more, then put the candle out before you light the fire.', food: 'Every hour you’re away.',
    say: 'Has been up all night and would rather not discuss it.', rule: p => `Works nights. Everyone’s ${pc(0.35 * p)} faster while you’re away.`, pieces: p => [{ kind: 'awayBoost', gain: 0.35 * p, here: 1 }],
    twist: { text: 'It likes quiet: everyone’s faster when you haven’t pressed anything for 20 seconds.', pieces: [{ kind: 'stillness', gain: 0.15, delay: 20 }] }, loves: ['night_shift', 'silence', 'locked_door', 'no_hands'] },
  { id: 'toad', title: 'Stamp toad', tier: 2, hue: '#5d5a34', flame: 'red', turn: 338, riddle: 'It only trusts a shelf where two books have been introduced.', how: 'Light a fire with a special pair bound on the shelf and 10 books written.', food: 'Every book it stamps. More, the more the town has been built up.',
    say: 'Everything is overdue.', rule: p => `Stamps every book. They leave ${pc(0.15 * p)} more ash, and the town pays ${pc(0.3 * p)} more for them.`, pieces: p => [{ kind: 'ash', gain: 0.15 * p }],
    twist: { text: 'It keeps a card for every story you own, and everyone’s a little faster for each.', pieces: [{ kind: 'collector', gain: 0.006 }] }, loves: ['second_copy', 'polite_curse', 'mirror', 'understudy'] },
  { id: 'phoenix', title: 'Phoenix', tier: 3, hue: '#5b3550', flame: 'white', turn: 12, riddle: 'It comes to an empty shelf, when four others are watching.', how: 'Hatch 4 other creatures, then light a fire with no stories on your shelf and 5 books written.', food: 'Every fire you light with 5 books written, and a great deal from every train trip.',
    say: 'Dies well. Has had the practice.', rule: p => `Saves ${pc(0.2 * p)} extra ash from every fire you light. At the fifth it blazes, and gives you all of it and more.`, pieces: () => [],
    twist: { text: 'Nothing near it is ever quite dark, so the candle’s brighter too.', pieces: [{ kind: 'bright', gain: 0.3 }] }, loves: ['bonfire', 'ordinary_fire', 'rehearsal', 'inheritance'] },
];
export const crabCarry = (p: number) => (p >= 1.3 ? 4 : p >= 1 ? 3 : p >= 0.75 ? 2 : 1);
export const PET = Object.fromEntries(PETS.map(p => [p.id, p])) as Record<string, Pet>;
