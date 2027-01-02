import type { Piece } from '../core/types';
import { fmtTime } from '../core/num';

export interface Ending {
  id: string;
  title: string;
  /** 2 appears after the first Forget, 3 after the first Unwrite, 4 after the tenth floor down. */
  tier?: 2 | 3 | 4;
  /** Plain hint, shown once the story has been seen three times. */
  hint: string;
  how: string;
  pieces: Piece[];
  /** What the rule says at strength `s`. */
  rule: (s: number) => string;
}
const pc = (v: number) => `${Math.round(v * 100)}%`;
const x = (v: number) => `×${v.toFixed(v < 10 ? 1 : 0)}`;

// IDs are permanent. Never rename or reuse one.
export const ENDINGS: Ending[] = [
  { id: 'ordinary_fire', title: 'The Ordinary Fire', hint: 'Every library has one.', how: 'Burn a library for the first time.',
    pieces: [{ kind: 'survivors', share: 0.3 }],
    rule: s => `${pc(Math.min(0.9, 0.3 * s))} of each kind of helper walks out of the fire with you.` },
  { id: 'insistent_hand', title: 'The Insistent Hand', hint: 'It wants to be pressed. And pressed.', how: 'Press the button 500 times in one library.',
    pieces: [{ kind: 'pressPush', seconds: 0.5 }],
    rule: s => `Every press also pushes the candlelit stage ahead by ${(0.5 * s).toFixed(2)} seconds of work.` },
  { id: 'no_hands', title: 'The House With No Hands', hint: 'Let a whole book happen without you.', how: 'Finish a book without pressing the button during it.',
    pieces: [{ kind: 'stillness', gain: 1.2, delay: 20 }],
    rule: s => `Leave the button alone for 20 seconds and helpers work ${x(1 + 1.2 * s)} as fast. One press breaks the spell.` },
  { id: 'faithful_moth', title: 'The Faithful Moth', hint: 'Choose one light and stay with it.', how: 'Finish 3 books without moving the candle once you have placed it.',
    pieces: [{ kind: 'candleFixed' }, { kind: 'candleGrow', gain: 0.45 }],
    rule: s => `Once placed, the candle can't be moved. It burns brighter every minute (${x(1 + 0.45 * s * 10 ** 0.4)} after ten).` },
  { id: 'restless_light', title: 'The Restless Light', hint: 'Show one book every corner of the desk.', how: 'Finish a book that has been lit at all four stages.',
    pieces: [{ kind: 'candleDim', factor: 0.67 }, { kind: 'afterglow', seconds: 90, gain: 2 }],
    rule: s => `The candle is a third dimmer, but helpers at each stage it leaves keep working ${x(1 + 2 * s)} as fast for 90 seconds.` },
  { id: 'dark_chapter', title: 'The Dark Chapter', hint: 'Some books are written with the candle out.', how: 'Snuff the candle and write a whole book in the dark.',
    pieces: [{ kind: 'darkness', gain: 1.5, lit: 0.5 }],
    rule: s => `Helpers at unlit stages work ${x(1 + 1.5 * s)} as fast. The candle gives only half its light.` },
  { id: 'unfinished', title: 'Unfinished', hint: 'Burn it when it is nearly done. Nearly.', how: 'Burn the library with a book at least 90% written.',
    pieces: [{ kind: 'bookSurvives', gain: 0.6 }],
    rule: s => `The open book survives the fire and opens the next library. It is worth ${pc(0.6 * s)} more for each fire it has survived.` },
  { id: 'short_goodbye', title: 'The Short Goodbye', hint: 'Leave before the ink is dry.', how: 'Burn a library within 5 minutes of starting it.',
    pieces: [{ kind: 'sprint', seconds: 300, gain: 3, after: 0.5 }],
    rule: s => `For the first 5 minutes everyone works ${x(1 + 3 * s)} as fast. After that, at half speed.` },
  { id: 'would_not_close', title: 'The Book That Would Not Close', hint: 'Light the pages from the first line to the last.', how: 'Finish a book about 4 times its usual thickness.',
    pieces: [{ kind: 'manualClose', gain: 0.5 }],
    rule: s => `Books never close by themselves. You close them, and every doubling in length (up to ten) pays ${pc(0.5 * s)} extra.` },
  { id: 'miser', title: "The Miser's Dictionary", hint: 'Want nothing. Keep everything.', how: 'Hold 10 times the price of your cheapest helper in unspent words (with 20 helpers hired).',
    pieces: [{ kind: 'hoard', gain: 0.6 }],
    rule: s => `Unspent words speed everyone up. Ten times the cheapest price: ${x(1 + 0.6 * s * Math.log10(11))}.` },
  { id: 'staff_of_one', title: 'A Staff of One', hint: 'One kind of help is plenty.', how: 'Finish 3 books in a library where you have hired only one kind of helper.',
    pieces: [{ kind: 'oneKind', share: 0.5 }],
    rule: s => `You can hire only one kind of helper, but each also does ${pc(0.5 * s)} of every other job.` },
  { id: 'locked_door', title: 'The Locked Door', hint: 'Go away. Come back.', how: 'Return after at least an hour away.',
    pieces: [{ kind: 'lamp', perHour: 60, gain: 3 }],
    rule: s => `Each hour away fills a lamp with ${fmtTime(60 * s)} of oil. While it burns, everyone works ${x(1 + 3 * s)} as fast.` },
  // ---- after the first Forget
  { id: 'night_shift', tier: 2, title: 'The Night Shift', hint: 'They do their best work when you are asleep.', how: 'Have 10 books finished in one absence.',
    pieces: [{ kind: 'awayBoost', gain: 1, here: 0.7 }],
    rule: s => `While you are away the library works ${x(1 + s)} as fast. While you are here, at 70%.` },
  { id: 'two_clerks', tier: 2, title: 'The Two Clerks', hint: 'Neither will allow the other to get ahead.', how: 'Have exactly as many of one helper as another, 25 or more of each.',
    pieces: [{ kind: 'balance', gain: 2 }],
    rule: s => `The more evenly you hire, the faster everyone works. Perfectly even: ${x(1 + 2 * s)}.` },
  { id: 'letter_never_sent', tier: 2, title: 'The Letter Never Sent', hint: 'Get a long way without a single quill.', how: 'Finish 8 books in a library without hiring a quill.',
    pieces: [{ kind: 'who', who: 'quill', factor: 0 }, { kind: 'who', who: 'scribe', factor: 3 }, { kind: 'who', who: 'binder', factor: 3 }],
    rule: s => `Quills refuse to write. Scribes and binders work ${x(1 + 2 * s)} as fast.` },
  { id: 'census', tier: 2, title: 'The Census of Ghosts', hint: 'Fill the building.', how: 'Have 200 helpers at once.',
    pieces: [{ kind: 'crowd', gain: 0.2 }],
    rule: s => `Everyone works ${pc(0.2 * s)} faster for every 50 helpers in the building.` },
  { id: 'clockmaker', tier: 2, title: "The Clockmaker's Day Off", hint: 'Keep one library going for a long while.', how: 'Keep one library going for 3 hours of work.',
    pieces: [{ kind: 'patience', gain: 0.3 }],
    rule: s => `The longer a library stands, the faster it works: ${x(1 + 0.3 * s * Math.log2(13))} after an hour.` },
  { id: 'bonfire', tier: 2, title: 'Letters to a Bonfire', hint: 'Each fire bigger than the last.', how: 'Burn 3 libraries in a row, each leaving more ash than the one before.',
    pieces: [{ kind: 'ashSpeed', gain: 0.25 }],
    rule: s => `The more ash this library would leave, the faster it works. At a million ash: ${x(1 + 0.25 * s * 6)}.` },
  { id: 'borrowed_name', tier: 2, title: 'The Borrowed Name', hint: 'Nobody’s desk should be empty.', how: 'Finish 5 books with at least 3 people at work.',
    pieces: [{ kind: 'staffBoost', gain: 0.3 }],
    rule: s => `Every person at work makes all the helpers ${pc(0.3 * s)} faster.` },
  { id: 'second_copy', tier: 2, title: 'The Second Copy', hint: 'Print one of them again, and again.', how: 'Own a third edition of any story.',
    pieces: [{ kind: 'ash', gain: 1.2 }, { kind: 'length', factor: 1.6 }],
    rule: s => `Books are 60% longer, and every one leaves ${x(1 + 1.2 * s)} the ash.` },
  // ---- after the first Unwrite
  { id: 'polite_curse', tier: 3, title: 'A Polite Curse', hint: 'Write with something forbidden open on the desk.', how: 'Finish 10 books with a cursed book open.',
    pieces: [{ kind: 'curseFeed', gain: 0.6 }],
    rule: s => `Everyone works ${pc(0.6 * s)} faster for each cursed book that is open.` },
  { id: 'hungry_atlas', tier: 3, title: 'The Hungry Atlas', hint: 'Let one book swallow a thousand.', how: 'Write a book 5,000 times its usual length.',
    pieces: [{ kind: 'thicker', share: 0.15 }],
    rule: s => `By candlelight on Pages, books can grow to ${x(1 / (1 - Math.min(0.93, 0.75 + 0.15 * s)))} their length instead of ×4.` },
  { id: 'silence', tier: 3, title: 'An Hour of Silence', hint: 'A whole library, and you never touch the button.', how: 'Finish 15 books in a library without pressing the button once.',
    pieces: [{ kind: 'all', gain: 1.8 }, { kind: 'noPress' }],
    rule: s => `The button does nothing. Everyone works ${x(1 + 1.8 * s)} as fast.` },
  { id: 'understudy', tier: 3, title: 'The Understudy', hint: 'Go on with an empty shelf.', how: 'Finish 12 books with nothing on the shelf.',
    pieces: [{ kind: 'emptySlots', gain: 1 }],
    rule: s => `Everyone works ${x(1 + s)} as fast for each empty place on the shelf.` },
  { id: 'tide_table', tier: 3, title: 'The Tide Table', hint: 'In and out, in and out.', how: 'Move the candle 40 times in one library.',
    pieces: [{ kind: 'tide', gain: 2 }],
    rule: s => `Each minute a tide lifts a different stage, which then works ${x(1 + 2 * s)} as fast.` },
  { id: 'inheritance', tier: 3, title: 'The Inheritance', hint: 'Send a crowd out of the fire.', how: 'Have 60 helpers walk out of one fire.',
    pieces: [{ kind: 'prices', factor: 0.3 }],
    rule: s => `Helpers cost ${pc(0.3 ** s)} of their price.` },
  { id: 'umbrella', tier: 3, title: 'The Umbrella Department', hint: 'Somebody has to look after all of these.', how: 'Own 24 endings.',
    pieces: [{ kind: 'collector', gain: 0.06 }],
    rule: s => `Everyone works ${pc(0.06 * s)} faster for every ending you own.` },
  { id: 'rehearsal', tier: 3, title: 'The Dress Rehearsal', hint: 'Burn it almost before it starts.', how: 'Burn a library of at least 4 books within 90 seconds.',
    pieces: [{ kind: 'headstart', books: 3 }],
    rule: s => `Each library opens with ${Math.round(3 * s)} books already on its shelf.` },
  { id: 'mirror', tier: 3, title: 'The Mirror Index', hint: 'Two perfect couples, side by side.', how: 'Write 5 books with two special pairs on the shelf.',
    pieces: [{ kind: 'amplify', gain: 0.25 }],
    rule: s => `Every other story on the shelf is ${pc(0.25 * s)} stronger.` },
  { id: 'last_proof', tier: 3, title: 'The Last Proof', hint: 'A hundred of everyone.', how: 'Have 100 of each kind of helper.',
    pieces: [{ kind: 'tens', gain: 0.06 }],
    rule: s => `Every tenth helper of a kind makes them ${pc(0.35 + 0.06 * s)} better instead of 35%.` },
  // ---- from under the library
  { id: 'stairwell', tier: 4, title: 'The Stair That Went On', hint: 'It starts one floor further down.', how: 'Clear another floor of the Deep Stacks.',
    pieces: [{ kind: 'depth', gain: 0.1 }],
    rule: s => `Everyone works ${pc(0.1 * s)} faster for every floor you’ve cleared under the library.` },
  { id: 'lost_property', tier: 4, title: 'Lost Property', hint: 'Go down with a gap on the shelf, and something may fill it.', how: 'Clear a floor of the Deep Stacks with an empty place on your shelf.',
    pieces: [{ kind: 'all', gain: 0.8 }, { kind: 'prices', factor: 0.1 }],
    rule: s => `Helpers cost ${pc(0.1 ** s)} of their price, and everyone works ${x(1 + 0.8 * s)} as fast.` },
  { id: 'smaller_library', tier: 4, title: 'The Smaller Library', hint: 'Take something forbidden down the stairs with you.', how: 'Clear a floor of the Deep Stacks with a cursed book open.',
    pieces: [{ kind: 'length', factor: 0.3 }, { kind: 'bright', gain: 1 }],
    rule: s => `Books are a third of the length, and the candle adds ${pc(s)} more to its stage.` },
];
export const ENDING: Record<string, Ending> = Object.fromEntries(ENDINGS.map(e => [e.id, e]));
