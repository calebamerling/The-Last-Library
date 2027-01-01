import type { Piece } from '../core/types';
import { fmtTime } from '../core/num';

export interface Ending {
  id: string;
  title: string;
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
    rule: s => `Books never close by themselves. You close them, and every doubling in length pays ${pc(0.5 * s)} extra.` },
  { id: 'miser', title: "The Miser's Dictionary", hint: 'Want nothing. Keep everything.', how: 'Hold 10 times the price of your cheapest helper in unspent words (with 20 helpers hired).',
    pieces: [{ kind: 'hoard', gain: 0.6 }],
    rule: s => `Unspent words speed everyone up. Ten times the cheapest price: ${x(1 + 0.6 * s * Math.log10(11))}.` },
  { id: 'staff_of_one', title: 'A Staff of One', hint: 'One kind of help is plenty.', how: 'Finish 3 books in a library with only one kind of helper.',
    pieces: [{ kind: 'oneKind', share: 0.5 }],
    rule: s => `You can hire only one kind of helper, but each also does ${pc(0.5 * s)} of every other job.` },
  { id: 'locked_door', title: 'The Locked Door', hint: 'Go away. Come back.', how: 'Return after at least an hour away.',
    pieces: [{ kind: 'lamp', perHour: 60, gain: 3 }],
    rule: s => `Each hour away fills a lamp with ${fmtTime(60 * s)} of oil. While it burns, everyone works ${x(1 + 3 * s)} as fast.` },
];
export const ENDING: Record<string, Ending> = Object.fromEntries(ENDINGS.map(e => [e.id, e]));
