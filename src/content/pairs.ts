import type { Piece } from '../core/types';

export interface SpecialPair { id: string; of: [string, string]; title: string; pieces: Piece[]; rule: string; tale: string }
export const pairKey = (a: string, b: string) => [a, b].sort().join('+');

// IDs are permanent. At full strength these sit on top of both parents' rules.
export const PAIRS: SpecialPair[] = [
  { id: 'two_flames', of: ['faithful_moth', 'restless_light'], title: 'Two Flames', pieces: [{ kind: 'secondCandle' }],
    rule: 'You have two candles: one stays where it is put, one wanders.',
    tale: 'They married in spite of everything. One of them has never left the kitchen; the other writes from ports. Every night at nine they each light a candle, and the kitchen is briefly full of the sea.' },
  { id: 'ghost_writer', of: ['insistent_hand', 'no_hands'], title: 'The Ghost Writer', pieces: [{ kind: 'ghostHand', perSecond: 3 }],
    rule: 'While you keep still, something else presses the button, three times a second.',
    tale: 'We hired a ghost to write the memoir. It was punctual and never ate. On the last day it handed in four hundred pages and a small invoice, made out for one more day.' },
  { id: 'the_long_book', of: ['unfinished', 'would_not_close'], title: 'The Long Book', pieces: [{ kind: 'longBook' }],
    rule: 'You may burn with no finished books at all. One book can stay open through many libraries, keeping every page.',
    tale: 'Her grandmother began it, and left the last word blank. Her mother crossed out the blank. She has the pen now, and the word is right there, and there is a child asleep in the next room.' },
  { id: 'loyal_staff', of: ['ordinary_fire', 'staff_of_one'], title: 'The Loyal Staff', pieces: [{ kind: 'survivors', share: 0.35 }],
    rule: 'Far more of your helpers survive each fire.',
    tale: 'Asked why he had gone back in, the porter said he had left his hat. Asked about the eleven people he was carrying, he said they had all been holding it.' },
  { id: 'moths_dark', of: ['dark_chapter', 'faithful_moth'], title: 'What Moths Do in the Dark', pieces: [{ kind: 'darkDeepens', gain: 0.45 }],
    rule: 'With the candle out, the dark itself grows stronger every minute.',
    tale: 'Nobody had asked what moths do when there is no light. They sit in rows. They face the same way. They are waiting, very politely, for somebody to finish speaking.' },
  { id: 'running_out', of: ['ordinary_fire', 'short_goodbye'], title: 'Running from the Building', pieces: [{ kind: 'sprintExtends', seconds: 60 }],
    rule: 'Every book you finish before the rush ends adds another minute to it.',
    tale: 'The alarm gave them five minutes. He spent the first deciding what to save. In the other four he was so quick, so clever and so happy that he has been setting off alarms ever since.' },
  { id: 'compound_interest', of: ['locked_door', 'miser'], title: 'Compound Interest', pieces: [{ kind: 'awayFull', hours: 8 }],
    rule: 'For your first 8 hours away, the library works at full speed.',
    tale: 'He locked one word in a safe and went abroad. Nineteen years later he opened it to find a dictionary, a smaller safe, and a note asking him to knock.' },
  { id: 'running_lantern', of: ['restless_light', 'short_goodbye'], title: 'Running with a Lantern', pieces: [{ kind: 'moveBurst', seconds: 30, cooldown: 15 }],
    rule: 'Moving the candle instantly does 30 seconds of work at the stage it lands on. Needs 15 seconds between moves.',
    tale: 'If you carry a lantern fast enough through a dark house, the rooms cannot get ready in time. She has seen a chair still putting its legs on.' },
  { id: 'nobody_home', of: ['locked_door', 'no_hands'], title: 'Nobody Home', pieces: [{ kind: 'lampStill', rate: 0.15 }],
    rule: 'The lamp also fills while you are here but keeping still.',
    tale: 'The house was let as empty. We unpacked quietly. After a week the landlord wrote to thank us for not being there, and to ask whether we could do it again next year.' },
  { id: 'buried_hoard', of: ['dark_chapter', 'miser'], title: 'The Buried Hoard', pieces: [{ kind: 'darkPrices', factor: 0.35 }],
    rule: 'With the candle out, helpers cost about a third of their price.',
    tale: 'He did his hiring in a cellar with no lamp, so that nobody could see how little he was offering. Nobody could see who was accepting, either.' },
  { id: 'the_apprentice', of: ['insistent_hand', 'staff_of_one'], title: 'The Apprentice', pieces: [{ kind: 'recruit', presses: 20 }],
    rule: 'Keep pressing and another of your helpers turns up, unpaid. Each takes a few more presses than the last.',
    tale: 'She knocked until he taught her to knock properly. By spring there were thirty of them at the door, all excellent, and he had forgotten what the door was for.' },
];
export const PAIR_BY_KEY: Record<string, SpecialPair> = Object.fromEntries(PAIRS.map(p => [pairKey(...p.of), p]));
export const PAIR: Record<string, SpecialPair> = Object.fromEntries(PAIRS.map(p => [p.id, p]));
