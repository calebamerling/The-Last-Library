import type { Piece } from '../core/types';

export type BuildingId = 'school' | 'mill' | 'bindery' | 'chandler' | 'station' | 'inn';
export interface Building {
  id: BuildingId; title: string; about: string; boosts: string;
  /** What `n` does, where n is the level times how well the building is getting on. */
  pieces: (n: number) => Piece[]; rule: (n: number) => string;
  grown: [string, string]; // what people say at levels 4 and 7, when it gets bigger
}
const pc = (n: number) => `${Math.round(n * 100)}%`;
export const BUILDINGS: Building[] = [
  { id: 'school', title: 'The School', boosts: 'Letters and words', about: 'Forty children and one alphabet. They take turns.',
    pieces: n => [{ kind: 'who', who: 'quill', factor: 1 + 0.12 * n }, { kind: 'who', who: 'typesetter', factor: 1 + 0.12 * n }], rule: n => `Quills and typesetters work ${pc(0.12 * n)} faster.`,
    grown: ['There’s a second classroom now. It’s for the letters nobody uses.', 'The bell tower rings on the hour, and sometimes just to be heard.'] },
  { id: 'mill', title: 'The Paper Mill', boosts: 'Pages', about: 'It turns the river into paper. The river hasn’t complained.',
    pieces: n => [{ kind: 'who', who: 'scribe', factor: 1 + 0.16 * n }], rule: n => `Scribes work ${pc(0.16 * n)} faster.`,
    grown: ['The washing lines are full of blank pages.', 'They had to build upwards. Paper likes a view.'] },
  { id: 'bindery', title: 'The Bindery', boosts: 'Books', about: 'Needles, thread, and somebody humming.',
    pieces: n => [{ kind: 'who', who: 'binder', factor: 1 + 0.16 * n }], rule: n => `Binders work ${pc(0.16 * n)} faster.`,
    grown: ['The roof has been opened at chapter three.', 'People bring them things that aren’t books. Those get bound too.'] },
  { id: 'chandler', title: 'The Chandler’s', boosts: 'The candle', about: 'Candles by the yard. He’ll cut you a length of evening.',
    pieces: n => [{ kind: 'bright', gain: 0.12 * n }], rule: n => `The candle burns brighter, adding ${pc(0.12 * n)} to the stage it stands on.`,
    grown: ['He’s started on one the size of a house.', 'Ships have begun to steer by it, and there isn’t a sea.'] },
  { id: 'station', title: 'The Fire Station', boosts: 'Ash', about: 'They always arrive a little late, and hold the blanket.',
    pieces: n => [{ kind: 'ash', gain: 0.05 * n }], rule: n => `Every book is worth ${pc(0.05 * n)} more ash.`,
    grown: ['A new tower, to watch for smoke. They wave.', 'They keep a bucket with your name on it.'] },
  { id: 'inn', title: 'The Inn', boosts: 'Work while you’re away', about: 'Everybody here is between two chapters.',
    pieces: n => [{ kind: 'awayBoost', gain: 0.12 * n, here: 1 }], rule: n => `Everyone works ${pc(0.12 * n)} faster while you’re away.`,
    grown: ['Another floor has been put on, slightly to the left.', 'The top room is always taken. Nobody has seen by whom.'] },
];
export const BUILDING: Record<string, Building> = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));

/** How two buildings get on when they stand side by side. Both of them feel it. */
export const NEIGHBOURS: { of: [BuildingId, BuildingId]; gain: number; say: string }[] = [
  { of: ['mill', 'bindery'], gain: 0.25, say: 'The paper goes next door while it’s still warm.' },
  { of: ['school', 'chandler'], gain: 0.25, say: 'Homework, by very good candlelight.' },
  { of: ['inn', 'station'], gain: 0.25, say: 'The firemen live at the bar, so they’re never far away.' },
  { of: ['school', 'bindery'], gain: 0.15, say: 'The children’s books come back with jam in, and get mended.' },
  { of: ['school', 'inn'], gain: -0.15, say: 'Songs come through the wall, and the children learn the words.' },
  { of: ['mill', 'inn'], gain: -0.15, say: 'Nobody sleeps well beside a water wheel.' },
  { of: ['chandler', 'station'], gain: -0.15, say: 'They keep putting him out.' },
];
export const STORY_GAIN = 0.3;
export const STORY_LINE = 'It likes the company';
/** What each shelved story puts up behind the street, and which building it likes to stand behind. */
export const HOUSES: Record<string, { likes: BuildingId; see: string }> = {
  ordinary_fire: { likes: 'station', see: 'A plain house with every chimney going' },
  insistent_hand: { likes: 'school', see: 'A house that’s nearly all doorbell' },
  no_hands: { likes: 'bindery', see: 'A house where the washing up does itself' },
  faithful_moth: { likes: 'chandler', see: 'A harbour office with one small brown light' },
  restless_light: { likes: 'chandler', see: 'A house where the light’s always in the other room' },
  dark_chapter: { likes: 'chandler', see: 'A house with its curtains drawn and somebody reading' },
  unfinished: { likes: 'mill', see: 'A house with a staircase, and no upstairs yet' },
  short_goodbye: { likes: 'station', see: 'A house with its suitcase already on the step' },
  would_not_close: { likes: 'mill', see: 'A house that keeps adding one more room' },
  miser: { likes: 'bindery', see: 'A house with nine locks and one chair' },
  staff_of_one: { likes: 'inn', see: 'A grand hotel with the same man at every window' },
  locked_door: { likes: 'inn', see: 'A door, and quite a lot of house behind it' },
  night_shift: { likes: 'chandler', see: 'A tower where the lamp comes on as the others go off' },
  two_clerks: { likes: 'bindery', see: 'An office with two front doors, both in use' },
  letter_never_sent: { likes: 'school', see: 'A post office that’s very good at waiting' },
  census: { likes: 'school', see: 'A house where more people live than live there' },
  clockmaker: { likes: 'inn', see: 'A clock tower with its feet up' },
  bonfire: { likes: 'station', see: 'A square where the children are dragging chairs' },
  borrowed_name: { likes: 'inn', see: 'A house with somebody else’s name on the gate' },
  second_copy: { likes: 'school', see: 'A house you’re sure you’ve just walked past' },
  polite_curse: { likes: 'inn', see: 'A haunted house that holds the door for you' },
  hungry_atlas: { likes: 'mill', see: 'An observatory with crumbs of coastline on the sill' },
  silence: { likes: 'chandler', see: 'A chapel where even the pigeons tiptoe' },
  understudy: { likes: 'school', see: 'A theatre, showing tomorrow’s play' },
  tide_table: { likes: 'mill', see: 'A lighthouse, with the sea calling twice a day' },
  inheritance: { likes: 'station', see: 'A very old house that’s yours now, apparently' },
  umbrella: { likes: 'mill', see: 'A ministry with its own small raincloud' },
  rehearsal: { likes: 'station', see: 'A stage door with the fire already practised' },
  mirror: { likes: 'bindery', see: 'A house facing itself across the street' },
  last_proof: { likes: 'bindery', see: 'A print works where one window checks the others' },
  stairwell: { likes: 'chandler', see: 'A house with one more step than it had yesterday' },
  lost_property: { likes: 'station', see: 'An office with a tuba in the window' },
  smaller_library: { likes: 'school', see: 'A library, in the window of a library' },
};
