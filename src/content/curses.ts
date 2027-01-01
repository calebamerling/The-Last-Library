import type { Piece } from '../core/types';
export interface Curse { id: string; title: string; look: string; good: string; bad: string; pieces: Piece[]; goal: number; reward: string; prize: Piece[] }
// IDs are permanent. `goal` is how many books to finish with it open.
export const CURSES: Curse[] = [
  { id: 'debts', title: 'The Book of Debts', look: 'Bound in somebody’s best coat.', good: 'Every book leaves five times the ash.', bad: 'Helpers cost twenty times as much.',
    pieces: [{ kind: 'ash', gain: 4 }, { kind: 'prices', factor: 20 }], goal: 14, reward: 'Helpers cost a quarter less, for good.', prize: [{ kind: 'prices', factor: 0.75 }] },
  { id: 'blind_codex', title: 'The Blind Codex', look: 'It has no writing. It is listening.', good: 'Everyone works five times as fast.', bad: 'No candle will burn.',
    pieces: [{ kind: 'all', gain: 4 }, { kind: 'noCandle' }], goal: 15, reward: 'The candle is half as bright again, for good.', prize: [{ kind: 'bright', gain: 0.5 }] },
  { id: 'hymnal', title: 'The Mute’s Hymnal', look: 'Every page says hush.', good: 'Everyone works four times as fast.', bad: 'The button does nothing, for you or anyone else.',
    pieces: [{ kind: 'all', gain: 3 }, { kind: 'noPress' }], goal: 15, reward: 'Everyone works a third faster, for good.', prize: [{ kind: 'all', gain: 0.33 }] },
  { id: 'hourglass', title: 'The Hourglass Psalter', look: 'Sand runs out of the spine.', good: 'Everyone works ten times as fast for a quarter of an hour.', bad: 'After that, at a tenth of the speed.',
    pieces: [{ kind: 'sprint', seconds: 900, gain: 9, after: 0.1 }], goal: 17, reward: 'Each library opens with one more book on its shelf, for good.', prize: [{ kind: 'headstart', books: 1 }] },
  { id: 'one_street', title: 'An Atlas of One Street', look: 'Your street. The curtains are moving.', good: 'Everyone works eight times as fast.', bad: 'Only the first place on your shelf counts.',
    pieces: [{ kind: 'all', gain: 7 }, { kind: 'oneShelf' }], goal: 16, reward: 'Every story on the shelf is a tenth stronger, for good.', prize: [{ kind: 'amplify', gain: 0.1 }] },
  { id: 'diary', title: 'The Jealous Diary', look: 'It has a lock on the inside.', good: 'Everyone works six times as fast.', bad: 'None of your people will come to work.',
    pieces: [{ kind: 'all', gain: 5 }, { kind: 'noStaff' }], goal: 16, reward: 'Each person at work makes everyone a tenth faster, for good.', prize: [{ kind: 'staffBoost', gain: 0.1 }] },
  { id: 'primer', title: 'The Ravenous Primer', look: 'A is for everything.', good: 'Everyone works six times as fast.', bad: 'It eats a twentieth of your unspent words every second.',
    pieces: [{ kind: 'all', gain: 5 }, { kind: 'rot', perSecond: 0.05 }], goal: 16, reward: 'Every tenth helper counts for a little more, for good.', prize: [{ kind: 'tens', gain: 0.02 }] },
  { id: 'long_goodbye', title: 'The Long Goodbye', look: 'You have been holding it for an hour already.', good: 'Every book leaves twelve times the ash.', bad: 'Books are thirty times as long.',
    pieces: [{ kind: 'ash', gain: 11 }, { kind: 'length', factor: 30 }], goal: 13, reward: 'Every book leaves half as much ash again, for good.', prize: [{ kind: 'ash', gain: 0.5 }] },
  { id: 'almanac', title: 'The Inverted Almanac', look: 'It begins at the index and ends with your birth.', good: 'Scribes and binders work twelve times as fast.', bad: 'Quills and typesetters do almost nothing.',
    pieces: [{ kind: 'who', who: 'scribe', factor: 12 }, { kind: 'who', who: 'binder', factor: 12 }, { kind: 'who', who: 'quill', factor: 0.1 }, { kind: 'who', who: 'typesetter', factor: 0.1 }], goal: 15, reward: 'Scribes and binders work half as fast again, for good.', prize: [{ kind: 'who', who: 'scribe', factor: 1.5 }, { kind: 'who', who: 'binder', factor: 1.5 }] },
  { id: 'unopened', title: 'The Unopened Book', look: 'You could open it. It would rather you didn’t ask how things are going.', good: 'Everyone works four times as fast.', bad: 'You can’t see a single number.',
    pieces: [{ kind: 'all', gain: 3 }, { kind: 'blind' }], goal: 18, reward: 'Everyone works a third faster, for good.', prize: [{ kind: 'all', gain: 0.33 }] },
];
export const CURSE: Record<string, Curse> = Object.fromEntries(CURSES.map(c => [c.id, c]));
