import { fmtTime } from '../core/num';
import type { Piece } from '../core/types';
// Six kinds of story, and one more. IDs are permanent. Never rename or reuse one.
export interface Genre {
  id: string; title: string; one: string; hue: string; about: string;
  of: string[];                         // the stories that belong to it
  pet: string[]; building: string;      // who loves it
  pieces: (k: number) => Piece[]; rule: (k: number) => string;
  tales: [string, string][];            // short ones, read between the long ones
  scraps: string[];
}
export const pct = (v: number) => `${Math.round(v * 100)}%`;
/** How each rule is measured, in one place, so the words on the card always match what happens. */
export const HAUNT = { step: 30, steps: 10 }, WAVE = { every: 120, from: 80 }, TWIST = 5, SPELL = { press: 1.5, most: 90 };

export const GENRES: Genre[] = [
  { id: 'ghost', title: 'Ghost stories', one: 'ghost story', hue: '#5b6fa0', about: 'They get on better when nobody’s looking.',
    of: ['no_hands', 'dark_chapter', 'census', 'inheritance', 'polite_curse'], pet: ['owl', 'snail'], building: 'inn',
    pieces: k => [{ kind: 'haunt', gain: 1 * k }], rule: k => `Leave the Write button alone and everyone slowly speeds up, until they’re ${pct(k)} faster after five minutes.`,
    tales: [
      ['The Cold Side of the Bed', 'The guest in room six asked for a second blanket, and then a third. The cold, she explained, was on the left. The landlady said that would be Arthur. He’d paid up to 1890 and she didn’t like to move him. That night the guest folded back the covers on the left and said, well, come on then, and in the morning the whole room was warm.'],
      ['A Haunting, Part Time', 'It haunted the mill on Mondays and Thursdays, and had a little book for the hours. On the other days the stairs creaked by themselves, which they resented. When the mill was sold the new man read the accounts, and found two hundred years of wages owing. He paid. It has gone full time, and wears a hat.'],
      ['The Knock', 'Every night at ten there were three knocks on the cellar door, and every night the family said come in, and nobody did. They were polite people. They went on saying it for sixty years. At last the smallest went down and knocked back, and a voice on the other side, very relieved, said: come in.'],
    ],
    scraps: ['The ghost had forgotten whose it was, and answered to most names.', 'Somebody had been warming the chair. It was nobody’s chair.', 'They left the landing light on, for whoever it was, and whoever it was turned it off again, to save them the money.', 'The mirror was late that morning.'] },
  { id: 'sea', title: 'Sea stories', one: 'sea story', hue: '#2f7f86', about: 'They come in, and go out, and come in again.',
    of: ['faithful_moth', 'restless_light', 'night_shift', 'hungry_atlas', 'tide_table'], pet: ['octopus', 'crab'], building: 'station',
    pieces: k => [{ kind: 'waves', gain: 1.6 * k }], rule: k => `Every two minutes a wave comes in, and for ${fmtTime(WAVE.every - WAVE.from)} everyone’s ${pct(1.6 * k)} faster.`,
    tales: [
      ['The Borrowed Boat', 'He borrowed the boat on Friday and by Sunday it had taught him to row. By Wednesday it had opinions about his mother. He meant to return it. Each evening he pointed it at the harbour, and each evening it found somewhere better, and the owner, who stood on the quay with his hands in his pockets, waved, for it had done the same to him.'],
      ['Salt', 'The sea came up the lane as far as the gate and stopped, out of manners. Mrs Pell went out to it with a cup. It was the first time anyone had offered. It drank the tea, and looked at the roses, and went home, and every shell on that beach since then has had a small blue handle.'],
      ['Messages', 'The bottle washed up with a letter in it. Help, it said, I am on an island. They sent ships. They sent a better bottle. Years later the reply came: thank you, it’s lovely here now, please stop sending ships. There were nine of them by then, and a school, and they’d started a newspaper.'],
    ],
    scraps: ['The tide brought back one glove, and waited to be thanked.', 'The anchor had always wanted to see the top.', 'Nobody knew what the harbour master did, but when he was ill the ships wouldn’t come in.', 'The fish had the whole story, and told it badly.'] },
  { id: 'office', title: 'Office stories', one: 'office story', hue: '#8c6a33', about: 'Somebody’s in charge of everything, if you look far enough down the corridor.',
    of: ['insistent_hand', 'staff_of_one', 'two_clerks', 'umbrella', 'last_proof', 'lost_property'], pet: ['toad', 'mouse'], building: 'mill',
    pieces: k => [{ kind: 'forms', gain: 0.3 * k }], rule: k => `Every helper you hire fills in a form, and the forms speed everyone up: ${pct(0.3 * k * Math.log2(3.5))} after 50 hires, ${pct(0.3 * k * Math.log2(13.5))} after 250.`,
    tales: [
      ['The Department of Lids', 'There was a department for lids, and across the hall a department for jars, and they hadn’t spoken since the move. Memos were sent. In the eleventh year a boy from the post room, who didn’t know any better, carried a lid across the hall and tried it. Two hundred people came out to look. It fitted.'],
      ['Form 9', 'To leave the building you needed Form 9, and Form 9 was kept outside. People had settled down. There were curtains. One lunchtime a typist opened the window, leaned out, and asked a passing baker, who said of course, love, how many? and came back with four hundred and a bag of buns.'],
      ['The Stamp', 'She had the stamp that said YES, and he had the one that said NO, and they’d sat side by side since the spring. Work went through them evenly. Then hers wore out. He looked at it for a while. He turned his own stamp over, and took out his penknife, and very carefully began to cut.'],
    ],
    scraps: ['The meeting was about the last meeting, which had been about this one.', 'The paperclips had unionised, and were holding out for string.', 'He’d been promoted so far up that his sandwiches took a day to reach him.', 'The filing cabinet knew, but nobody had thought to ask it alphabetically.'] },
  { id: 'love', title: 'Love stories', one: 'love story', hue: '#a8434a', about: 'Nobody in them says it until the last page.',
    of: ['short_goodbye', 'miser', 'letter_never_sent', 'understudy', 'mirror'], pet: ['moth'], building: 'chandler',
    pieces: k => [{ kind: 'nextTo', share: 0.4 * k }], rule: k => `The candle can’t help sharing. The rows beside it get ${pct(0.4 * k)} of its light as well.`,
    tales: [
      ['Two Umbrellas', 'They met under one umbrella, by accident, in the rain on Mill Street. It was a small umbrella. They married. They were given eleven umbrellas, as people thought it was charming, and they kept them all in the stand by the door, and whenever it rained, for fifty years, both of them said they couldn’t find one.'],
      ['The Wrong Number', 'He dialled the wrong number every Thursday. She told him so every Thursday. They were quite brisk about it. One Thursday the telephone didn’t ring, and she sat and looked at it until dark, and then picked it up, and dialled a number at random, and a voice said, oh thank goodness, I’d lost the piece of paper.'],
      ['Left Shoes', 'The cobbler made only right shoes, and was poor. Over the river there was a woman who made only left ones. Everyone knew. Nobody liked to say. In the end it was a dog that did it, for a dog will carry one shoe across a bridge for no reason at all.'],
    ],
    scraps: ['The moon was embarrassed, but stayed, and looked at the river.', 'They wrote to each other every day, and lived in the same house.', 'She kept his hat by the door, in case he came back for it, and then in case he didn’t.', 'The two statues had been edging closer since 1740.'] },
  { id: 'mystery', title: 'Mysteries', one: 'mystery', hue: '#5d4673', about: 'Somebody knows. It’s usually the quiet one.',
    of: ['locked_door', 'unfinished', 'borrowed_name', 'second_copy', 'silence', 'stairwell'], pet: ['fox', 'worm'], building: 'bindery',
    pieces: k => [{ kind: 'twist', gain: 1.2 * k }], rule: k => `There’s a twist in every fifth book of a library, and that one leaves ${pct(1.2 * k)} more ash.`,
    tales: [
      ['The Vicar’s Left Hand', 'Everybody in the village had a reason to steal the silver spoon, and by teatime everyone had confessed. The inspector was very tired. He put nine confessions in his hat. Only the vicar had said nothing at all, and he was stirring his tea, and stirring it, and looking straight ahead, like a man who has just noticed what with.'],
      ['Footprints', 'The footprints went across the snow to the middle of the field and stopped. The detective stood beside the last one for an hour. She was a thorough woman. She took off her boots, and stepped into it, to see what the person had seen, and looked up, and said oh, and now there are two sets.'],
      ['The Butler’s Notebook', 'It was never the butler, and he’d begun to mind. He had stood in the doorway of every terrible evening for thirty years. He had a notebook. On the last night, when the lights came back on, he cleared his throat, and they all turned round, and for the first time somebody asked him what he thought.'],
    ],
    scraps: ['All the clues pointed to the cat, who’d arranged them.', 'There was one chair too many, and it was still warm.', 'The detective was sure of it. She’d been sure of the other three as well.', 'Somebody had wound the clock. Nobody had a clock.'] },
  { id: 'tall', title: 'Tall tales', one: 'tall tale', hue: '#4f7a3f', about: 'Every word is true, apart from most of them.',
    of: ['ordinary_fire', 'would_not_close', 'clockmaker', 'bonfire', 'rehearsal', 'smaller_library'], pet: ['phoenix'], building: 'school',
    pieces: k => [{ kind: 'spell', gain: 0.8 * k }], rule: k => `Keep talking and they’ll believe it. Each press of Write casts ${SPELL.press} seconds of a spell, up to ${fmtTime(SPELL.most)}, and while it lasts everyone’s ${pct(0.8 * k)} faster.`,
    tales: [
      ['The Biggest Turnip', 'The turnip was so big that they moved in. They had the kitchen in the lower part and bedrooms above, and in the winter they ate the spare room. My grandfather was born in the larder of it. When people said this couldn’t be true he’d get up, slowly, and go and fetch the door.'],
      ['Uncle Against the Wind', 'The wind and my uncle had an argument in 1911 about who was louder. It lasted a week. Roofs were lost on both sides. On the Sunday my uncle stopped for breath, and the wind, not expecting it, fell straight past him into the sea, and that’s why it’s calm here, and why he whispers.'],
      ['The Giant’s Button', 'A button came down in the top field, as wide as a cartwheel. They used it as a table. In the spring a thread came down after it, feeling about. The children tied it on and gave two tugs, and up it went, and the whole valley heard somebody very far above say: ah. That’s better.'],
    ],
    scraps: ['It was so cold that the words froze, and in April they all had to listen to February.', 'He’d caught a fish so big that the photograph weighed nine pounds.', 'The hill used to be over there. It was carried here in an argument.', 'She could run so fast that she’d once been late for herself.'] },
];
/** The one that comes when all the others are finished. */
export const LAST_GENRE: Genre = { id: 'last', title: 'Library stories', one: 'library story', hue: '#b0722a', about: 'They’re about a building, and a fire, and somebody who keeps coming back.',
  of: [], pet: [], building: '',
  pieces: k => [{ kind: 'all', gain: 1 * k }], rule: k => `All six of the other rules at once, at four fifths of their strength, and everyone’s ${pct(k)} faster.`,
  tales: [
    ['The Reader', 'There was a library that burned down, and somebody who built it again. People asked them why. They said there’d been a story in it they hadn’t finished. It burned again, and they built it again. They knew the way by now. They knew which stair creaked. And one evening, looking for a pencil, they opened a book, and it began: there was a library.'],
    ['The Helper', 'Nobody remembered hiring the one at the end. It had been there since the first morning, holding a quill, looking pleased. It had been through every fire. They found its name at last, in the front of the oldest ledger, in your handwriting, and after it, where it said how long, somebody had put: as long as you like.'],
    ['The Last Shelf', 'At the back there was a shelf that had never burned. Nobody had noticed, for it was empty. Then one day it wasn’t. There was one thin book on it, and the clerks stood round and didn’t like to touch it, and the youngest read the spine out loud, and it was only the date, and the word today.'],
  ],
  scraps: ['The building turned over in its sleep and dreamed it was a tree.', 'Somebody had left a light on. It was you.', 'The ash had kept the shape of every word.', 'The library had been burned so often that it had started to look forward to the company.'] };
export const ALL_GENRES = [...GENRES, LAST_GENRE];
export const GENRE: Record<string, Genre> = Object.fromEntries(ALL_GENRES.map(g => [g.id, g]));
export const GENRE_OF: Record<string, string> = Object.fromEntries(GENRES.flatMap(g => g.of.map(id => [id, g.id])));
/** What everyone gets when the slowest of the six reaches each level. */
export const TOGETHER = [
  { level: 5, title: 'A well-read library', text: 'Everyone works twice as fast, for good.' },
  { level: 10, title: 'Two kinds at once', text: 'Each library can blend in a second genre, at three fifths of its strength.' },
  { level: 25, title: 'Left open on the side', text: 'Whichever genre you’ve left alone longest carries on by itself, at half its strength.' },
  { level: 50, title: 'The seventh shelf', text: 'There’s another kind of story. It’s been waiting for the rest.' },
];
