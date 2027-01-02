// Where the pets live when they aren't on the desk. IDs are permanent.
import type { Gift } from './garden';
import type { PetId } from './pets';

export type HomeId = 'burrow' | 'pond' | 'log' | 'tree' | 'rocks' | 'embers';
export interface Home { id: HomeId; title: string; likes: PetId[]; say: string }
export const HOMES: Home[] = [
  { id: 'burrow', title: 'The Burrow', likes: ['mouse', 'fox', 'worm'], say: 'It’s bigger on the way out.' },
  { id: 'pond', title: 'The Pond', likes: ['snail', 'toad', 'octopus'], say: 'Nobody dug it. It was there on Tuesday.' },
  { id: 'log', title: 'The Hollow Log', likes: ['worm', 'snail', 'toad'], say: 'Used to be a tree. Before that, apparently, a door.' },
  { id: 'tree', title: 'The Listening Tree', likes: ['owl', 'moth'], say: 'It leans in when you read aloud.' },
  { id: 'rocks', title: 'The Rock Pool', likes: ['crab', 'octopus'], say: 'The tide comes in twice a day. The sea is forty miles off.' },
  { id: 'embers', title: 'The Warm Ashes', likes: ['phoenix', 'moth'], say: 'Where the fires get tipped. It never quite goes out.' },
];
export const HOME = Object.fromEntries(HOMES.map(h => [h.id, h])) as Record<HomeId, Home>;

/** What each pet digs up. Everyone brings a button as well. */
export type Find = 'ink' | 'light' | 'ash' | 'buttons';
export const FINDS: Record<PetId, Find> = { mouse: 'buttons', fox: 'buttons', octopus: 'ink', snail: 'ink', worm: 'ink', moth: 'light', owl: 'light', toad: 'light', crab: 'ash', phoenix: 'ash' };
export const FIND_SAY: Record<Find, string> = { ink: 'It brings back ink.', light: 'It brings back lamplight.', ash: 'It brings back ash.', buttons: 'It’s very good at finding buttons.' };

/** Two who get on especially well, in a home they both like. What they make together is kept for good. */
export interface Friends { id: string; of: [PetId, PetId]; home: HomeId; title: string; tale: string; gift: Gift }
export const FRIENDS: Friends[] = [
  { id: 'umbrella', of: ['mouse', 'fox'], home: 'burrow', title: 'A shared umbrella', tale: 'It was the mouse’s idea. The fox has never once mentioned that it only covers the mouse.', gift: 'prices' },
  { id: 'race', of: ['snail', 'toad'], home: 'pond', title: 'A very long race', tale: 'They set off for the far bank in spring. The toad has stamped the snail’s ticket twice. It’s neck and neck.', gift: 'all' },
  { id: 'bookclub', of: ['worm', 'snail'], home: 'log', title: 'A book club', tale: 'The snail is on page two. The worm says not to rush, as there isn’t a page three any more.', gift: 'read' },
  { id: 'bedtime', of: ['owl', 'moth'], home: 'tree', title: 'A bedtime story', tale: 'The owl reads until the moth drops off. Then it goes back and does the voices.', gift: 'away' },
  { id: 'gloves', of: ['crab', 'octopus'], home: 'rocks', title: 'Eight paper gloves', tale: 'The crab folded them out of an old map. One of them still has the sea in it.', gift: 'binder' },
  { id: 'distance', of: ['phoenix', 'moth'], home: 'embers', title: 'A careful distance', tale: 'They measured it together. It’s closer than anybody else would stand, and exactly far enough.', gift: 'bright' },
];
