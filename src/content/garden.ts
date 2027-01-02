import type { Piece } from '../core/types';
// What grows in the garden. Charred words come up by themselves, and the pets dig up the rest. IDs are permanent.
export type Gift = 'quill' | 'typesetter' | 'scribe' | 'binder' | 'all' | 'ash' | 'prices' | 'bright' | 'away' | 'light' | 'read';
export interface Plant { id: string; title: string; tier: 0 | 1 | 2 | 3; gift: Gift; ink: string; of?: [string, string]; riddle?: string; say: string }
const w = (id: string, title: string, gift: Gift, ink: string, say: string): Plant => ({ id, title, tier: 0, gift, ink, say });
const x = (id: string, title: string, tier: 1 | 2 | 3, gift: Gift, ink: string, of: [string, string], riddle: string, say: string): Plant => ({ id, title, tier, gift, ink, of, riddle, say });
export const PLANTS: Plant[] = [
  w('fire', 'Fireweed', 'ash', 'tall', 'Water it from a distance.'),
  w('clock', 'Clock thyme', 'all', 'office', 'Flowers at nine, and again at five.'),
  w('door', 'Hinge-leaf', 'binder', 'mystery', 'It opens in the morning. So far nobody’s come out.'),
  w('moth', 'Mothwort', 'bright', 'love', 'Turns to face whichever window is lit.'),
  w('key', 'Keyflower', 'prices', 'mystery', 'Every seed fits something.'),
  w('river', 'Rillgrass', 'typesetter', 'sea', 'It leans downhill even on the flat.'),
  w('soup', 'Ladle lily', 'scribe', 'tall', 'Always warm. Best not to ask.'),
  w('ladder', 'Rungwort', 'quill', 'office', 'Gains one step a day, and rests on it.'),
  w('salt', 'Saltbush', 'ash', 'sea', 'Tastes of the last place it stood.'),
  w('moon', 'Moonseed', 'away', 'ghost', 'Gets thin, and gets over it.'),
  w('bell', 'Ringing heather', 'quill', 'sea', 'You hear it just before you see it.'),
  w('chair', 'Sitting sedge', 'binder', 'ghost', 'Grows to the height of whoever’s tired.'),
  w('patient', 'Waiting rose', 'away', 'love', 'The bud’s been like that for weeks. It isn’t worried.'),
  w('hungry', 'Snaproot', 'scribe', 'mystery', 'Feed it a comma now and then.'),
  w('quiet', 'Hushmoss', 'all', 'ghost', 'Footsteps go into it and don’t come out.'),
  w('second', 'Twinberry', 'typesetter', 'office', 'The other one’s the original.'),
  w('borrowed', 'Lend-me-not', 'light', 'love', 'It came from next door and means to go back.'),
  w('burning', 'Emberstalk', 'bright', 'tall', 'It’s fine. It likes it.'),
  w('forgotten', 'What’s-its-name', 'read', 'ghost', 'There was a label.'),
  w('drowned', 'Undertow fern', 'typesetter', 'sea', 'Waves, whatever the weather.'),
  w('brave', 'Stand-up nettle', 'quill', 'tall', 'Shaking slightly, but there.'),
  w('small', 'Crumbflower', 'prices', 'office', 'You’ve already stepped over three.'),
  w('honest', 'Plainleaf', 'light', 'love', 'It’s a leaf. It never said it was anything else.'),
  w('late', 'Afterbloom', 'read', 'mystery', 'Comes up when everyone’s gone in.'),

  x('slowreed', 'Slow reed', 1, 'typesetter', 'sea', ['river', 'patient'], 'One can’t stop, and one doesn’t mind waiting.', 'It bends a little further every year, on purpose, to see what the water’s reading.'),
  x('moonlock', 'Moonlock', 1, 'away', 'mystery', ['moon', 'key'], 'A thing that opens, held up to a thing that’s far too high.', 'On clear nights it clicks.'),
  x('matchmoss', 'Matchstick moss', 1, 'bright', 'tall', ['fire', 'small'], 'What a great fire is before it’s had its breakfast.', 'Each head lights once, politely, and apologises.'),
  x('tardybells', 'Tardy bluebells', 1, 'quill', 'office', ['bell', 'late'], 'It rings for the start, a good while after the start.', 'They flower in June, and hand in a note.'),
  x('hushwood', 'Hushwood', 1, 'all', 'ghost', ['door', 'quiet'], 'Somebody’s oiled the hinges.', 'You can walk right through it. Something else does, most evenings.'),
  x('samphire', 'Plain samphire', 1, 'ash', 'sea', ['salt', 'honest'], 'The sea’s own seasoning, next to somebody who’ll tell you it’s too much.', 'It tells the fish what’s coming. Most of them stay for dinner.'),
  x('scorchwing', 'Scorchwing orchid', 1, 'bright', 'love', ['moth', 'burning'], 'It got too near, and it would again.', 'The petals are singed. It says that’s how you know it’s real.'),
  x('lunchlily', 'Lunchtime lily', 1, 'scribe', 'office', ['clock', 'hungry'], 'They’ve both got their eye on one o’clock.', 'Shuts for an hour. There’s a little sign.'),
  x('nettlesoup', 'Neighbour’s nettle', 1, 'light', 'love', ['soup', 'borrowed'], 'You still have next door’s saucepan.', 'Stings at first. Then it brings something round in a dish.'),
  x('crescent', 'Climbing crescent', 1, 'quill', 'tall', ['ladder', 'moon'], 'A long way up, one foot at a time.', 'It has touched the edge twice, and left fingerprints.'),
  x('seativy', 'Empty-seat ivy', 1, 'binder', 'ghost', ['chair', 'forgotten'], 'Somebody always sat there. What was his name?', 'It saves a place for you, and doesn’t say how long it’s been.'),
  x('steeplekelp', 'Steeple kelp', 1, 'typesetter', 'sea', ['drowned', 'bell'], 'On still days you can hear the church, if you put your ear to the water.', 'It tolls at low tide. The crabs get married to it.'),
  x('lionthistle', 'Lionmoth thistle', 1, 'quill', 'tall', ['brave', 'moth'], 'The smallest thing in the room, flying straight at the lamp with its chin up.', 'It roars. You need to be quite close.'),
  x('sparefern', 'Spare-key fern', 1, 'prices', 'mystery', ['key', 'second'], 'It’s under the other flowerpot.', 'Every frond unlocks the one beneath it.'),
  x('laurel', 'Locked-out laurel', 1, 'binder', 'mystery', ['door', 'late'], 'Half past midnight, and no answer.', 'It throws little stones at your window.'),
  x('stools', 'Milking-stool mushrooms', 1, 'prices', 'office', ['chair', 'small'], 'Somewhere to rest, if you’re a mouse.', 'They hold meetings. Nothing’s ever decided, but everyone gets a seat.'),
  x('poppy', 'Confession poppy', 1, 'read', 'love', ['fire', 'honest'], 'It burned the letter, and then it told you so.', 'It goes red first, and then it says it.'),
  x('camomile', 'Sickroom camomile', 1, 'scribe', 'ghost', ['quiet', 'soup'], 'Close the curtains, and bring a spoon.', 'It sits with you. In the morning there’s only the warm place on the blanket.'),

  x('tidegrass', 'Tide-clock grass', 2, 'all', 'sea', ['slowreed', 'clock'], 'What’s never in a hurry, next to what always knows the time.', 'It comes in at six and goes out at noon, and the garden’s damp in between.'),
  x('willow', 'Blushing willow', 2, 'light', 'love', ['hushwood', 'scorchwing'], 'The silent trees, and the one that flew into the flame.', 'Somebody said something to it in 1902. It’s still going pink.'),
  x('nightlight', 'Nightlight pansy', 2, 'away', 'ghost', ['matchmoss', 'camomile'], 'A very small light, for somebody who isn’t well.', 'It stays awake, so that you needn’t.'),
  x('dandyclerk', 'Dandelion clerk', 2, 'typesetter', 'office', ['lionthistle', 'lunchlily'], 'A roar, and a little sign saying back at two.', 'Blow on it, and forty tiny forms go off in all directions.'),
  x('skeleton', 'Skeleton-key tree', 2, 'prices', 'mystery', ['moonlock', 'laurel'], 'Something that clicks at night, and something still waiting on the step.', 'In winter it’s only keys. You can hear it being thoughtful.'),
  x('beanstalk', 'Borrowed beanstalk', 2, 'quill', 'tall', ['crescent', 'nettlesoup'], 'The climber, and next door’s contribution.', 'The giant would like it back. He’s written twice.'),
  x('carillon', 'Drowned carillon', 2, 'binder', 'sea', ['steeplekelp', 'tardybells'], 'Two kinds of ringing, one wet, one late.', 'Nine bells, all under water, and every one of them in tune with somebody you miss.'),

  x('lamprose', 'The Lamplighter’s rose', 3, 'bright', 'ghost', ['nightlight', 'skeleton'], 'The flower that stays awake, and the tree that can open anything.', 'Every evening somebody lights it. You’ve never seen who. There’s a very small ladder.'),
  x('apology', 'The Sea’s apology', 3, 'ash', 'love', ['carillon', 'willow'], 'Bells from the bottom, and something that’s been pink since 1902.', 'It’s blue, and it came up through the floor of the garden with its hat in its hands. All is forgiven.'),
  x('paperoak', 'The Paper oak', 3, 'all', 'office', ['beanstalk', 'dandyclerk'], 'One goes up for ever, and one has the forms.', 'Each leaf’s a page, and there’s writing on them all. Your library is somewhere near the top, with a little light on.'),
];
export const PLANT: Record<string, Plant> = Object.fromEntries(PLANTS.map(p => [p.id, p]));
export const crossKey = (a: string, b: string) => [a, b].sort().join(' ');
export const CROSS: Record<string, string> = Object.fromEntries(PLANTS.filter(p => p.of).map(p => [crossKey(...p.of!), p.id]));
const pc = (v: number) => `${Math.round(v * 100)}%`;
/** What a grown plant does by standing there. `v` is a share, before each gift's own scale. */
export const GIFT: Record<Gift, { pieces: (v: number) => Piece[]; rule: (v: number) => string }> = {
  quill: { pieces: v => [{ kind: 'who', who: 'quill', factor: 1 + 2.5 * v }], rule: v => `Quills work ${pc(2.5 * v)} faster.` },
  typesetter: { pieces: v => [{ kind: 'who', who: 'typesetter', factor: 1 + 2 * v }], rule: v => `Typesetters work ${pc(2 * v)} faster.` },
  scribe: { pieces: v => [{ kind: 'who', who: 'scribe', factor: 1 + 2 * v }], rule: v => `Scribes work ${pc(2 * v)} faster.` },
  binder: { pieces: v => [{ kind: 'who', who: 'binder', factor: 1 + 2 * v }], rule: v => `Binders work ${pc(2 * v)} faster.` },
  all: { pieces: v => [{ kind: 'all', gain: v }], rule: v => `Everyone works ${pc(v)} faster.` },
  ash: { pieces: v => [{ kind: 'ash', gain: v }], rule: v => `Books leave ${pc(v)} more ash.` },
  prices: { pieces: v => [{ kind: 'prices', factor: 1 / (1 + 1.2 * v) }], rule: v => `Helpers cost ${pc(1 - 1 / (1 + 1.2 * v))} less.` },
  bright: { pieces: v => [{ kind: 'bright', gain: 2 * v }], rule: v => `The candle adds ${pc(2 * v)} more to the row it’s on.` },
  away: { pieces: v => [{ kind: 'awayBoost', gain: 2 * v, here: 1 }], rule: v => `While you’re away, everyone works ${pc(2 * v)} faster.` },
  light: { pieces: () => [], rule: v => `Books bring in ${pc(2 * v)} more lamplight.` },
  read: { pieces: () => [], rule: v => `Every kind of story is learned ${pc(2 * v)} faster.` },
};
export const INKS: Record<string, string> = { ghost: 'Ghost', sea: 'Sea', office: 'Office', love: 'Love', mystery: 'Mystery', tall: 'Tall tale' };
/** Plants that are warm to the touch. Tucked round an egg, they work harder than the rest. */
const WARM_ONES = ['fire', 'burning', 'soup', 'matchmoss', 'scorchwing', 'nettlesoup', 'poppy', 'camomile', 'nightlight', 'lamprose'];
export const isWarm = (id: string) => WARM_ONES.includes(id);
/** How many times faster an egg warms with this plant round it. */
export const wrapRate = (id: string) => (isWarm(id) ? 5 : 3);
export const TIER_NAME = ['From a word', 'Dug up', 'Dug up deep', 'One of a kind'];
