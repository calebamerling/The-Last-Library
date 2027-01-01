import type { Piece } from '../core/types';
/** A set is complete when every story in it has reached a second edition. */
export interface StorySet { id: string; title: string; of: string[]; reward: string; prize: Piece[] }
export const SETS: StorySet[] = [
  { id: 'houses', title: 'Houses', of: ['no_hands', 'locked_door', 'staff_of_one'], reward: 'Helpers cost a fifth less.', prize: [{ kind: 'prices', factor: 0.8 }] },
  { id: 'lights', title: 'Small Lights', of: ['faithful_moth', 'restless_light', 'dark_chapter'], reward: 'The candle is half as bright again.', prize: [{ kind: 'bright', gain: 0.5 }] },
  { id: 'departures', title: 'Departures', of: ['short_goodbye', 'ordinary_fire', 'letter_never_sent', 'bonfire'], reward: 'A tenth of your helpers always survive a fire.', prize: [{ kind: 'survivors', share: 0.1 }] },
  { id: 'misbehaving', title: 'Books Behaving Badly', of: ['unfinished', 'would_not_close', 'miser', 'second_copy'], reward: 'Every book leaves half as much ash again.', prize: [{ kind: 'ash', gain: 0.5 }] },
  { id: 'offices', title: 'Office Hours', of: ['insistent_hand', 'two_clerks', 'census', 'night_shift'], reward: 'Each library opens with one book on its shelf.', prize: [{ kind: 'headstart', books: 1 }] },
  { id: 'hours', title: 'The Wrong Time', of: ['clockmaker', 'tide_table', 'rehearsal', 'silence'], reward: 'Everyone works half as fast again.', prize: [{ kind: 'all', gain: 0.5 }] },
  { id: 'names', title: 'Somebody Else', of: ['borrowed_name', 'understudy', 'inheritance', 'umbrella'], reward: 'Each person at work makes everyone a tenth faster.', prize: [{ kind: 'staffBoost', gain: 0.1 }] },
  { id: 'paper', title: 'Paper Creatures', of: ['polite_curse', 'hungry_atlas', 'mirror', 'last_proof'], reward: 'Every story on the shelf is a tenth stronger.', prize: [{ kind: 'amplify', gain: 0.1 }] },
];
export const SET: Record<string, StorySet> = Object.fromEntries(SETS.map(x => [x.id, x]));
