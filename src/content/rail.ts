import type { LaterNode } from './latertrees';
import type { BuildingId } from './town';

/** Where the train stops. Each place has ground of its own, so no street is the best street everywhere. */
export interface Place { id: string; title: string; arrive: string; land: string; gain: number; say: string; suits: (id: string, plot: number, plots: (string | null)[]) => boolean }
const among = (...ids: BuildingId[]) => (id: string) => ids.includes(id as BuildingId);
export const PLACES: Place[] = [
  { id: 'street', title: 'Lantern Street', arrive: 'There’s a street outside. It’s been there for some time, looking at its feet.', land: 'Level ground. Everything stands as well here as anywhere.', gain: 0, say: '', suits: () => false },
  { id: 'harbour', title: 'The Harbour', arrive: 'The train stops because there’s no more land. A bell is ringing under the water, politely.', land: 'The four plots farthest from the library touch the water. The mill, the inn and the chandler’s do well there.', gain: 0.35, say: 'The water comes right up to the back step.', suits: (id, plot) => plot > 3 && among('mill', 'inn', 'chandler')(id) },
  { id: 'hill', title: 'The Hill', arrive: 'The train climbs until it’s out of breath. Everything here leans on everything else.', land: 'The middle four plots are the top of the hill. The school, the fire station and the chandler’s like to be seen.', gain: 0.35, say: 'You can see it from everywhere, and it knows.', suits: (id, plot) => plot > 1 && plot < 6 && among('school', 'station', 'chandler')(id) },
  { id: 'woods', title: 'The Woods', arrive: 'The train stops between two trees. They move apart a little, to let you off.', land: 'The trees like room. Any building with an empty plot beside it does better.', gain: 0.3, say: 'The trees have come right up to the wall, to listen.', suits: (_, plot, plots) => (plot > 0 && !plots[plot - 1]) || (plot < 7 && !plots[plot + 1]) },
];
export const placeAt = (trips: number) => PLACES[trips % PLACES.length];

export const RAIL_BRANCHES = [{ id: 'j', title: 'Luggage', text: 'What you bring' }, { id: 't', title: 'Track', text: 'How fast it goes' }, { id: 'p', title: 'Platform', text: 'Who’s waiting' }];
export const RAIL_TREE: LaterNode[] = [
  { id: 'j1', branch: 'j', title: 'A sandwich tin of memories', text: 'The Staffroom and Recall branches survive every journey.', cost: 2 },
  { id: 'j2', branch: 'j', title: 'Flat-packed street', text: 'You arrive with all six buildings already up, at level 3.', cost: 4, needs: 'j1' },
  { id: 'j3', branch: 'j', title: 'Ink between the shirts', text: 'The Ink branch survives every journey.', cost: 9, needs: 'j2' },
  { id: 't1', branch: 't', title: 'Downhill', text: 'Everyone works four times as fast.', cost: 2 },
  { id: 't2', branch: 't', title: 'A good head of steam', text: 'Every book leaves five times the ash.', cost: 4, needs: 't1' },
  { id: 't3', branch: 't', title: 'Places to have been', text: 'Everyone works twice as fast again for every town you’ve left.', cost: 9, needs: 't2' },
  { id: 'p1', branch: 'p', title: 'A lamp for the platform', text: 'Books bring in twice the lamplight.', cost: 2 },
  { id: 'p2', branch: 'p', title: 'Introductions', text: 'Good neighbours help each other twice as much.', cost: 4, needs: 'p1' },
  { id: 'p3', branch: 'p', title: 'A shelf in the waiting room', text: 'One more place on the shelf.', cost: 9, needs: 'p2' },
];
export const RAIL: Record<string, LaterNode> = Object.fromEntries(RAIL_TREE.map(n => [n.id, n]));
