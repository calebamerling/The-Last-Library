/** Each story is typed onto the page letter by letter. `end` is missing until its ending is earned. */
export interface Story { body: string; end: string }
export const STORIES: Record<string, Story> = {
  ordinary_fire: {
    body: 'The fire started on a Tuesday, which is when most things start. It was not a large fire. It had been told about large fires and hoped to become one. It began politely, at a corner, and asked each book whether it was finished. The books said no. Books always say no. So the fire sat down between them and waited, and it read a little, to pass the time.',
    end: 'By morning it had read everything but one. It left that one on the step, where somebody would be sure to trip over it.' },
  insistent_hand: {
    body: 'There was once a doorbell that nobody had ever answered. A man came to ring it each morning on his way to work. He did not know the house. He only thought that a bell ought to be rung. He rang it at twenty, and at forty, and with his hat off in the rain. He wore a small hollow in the brass, exactly the shape of one patient finger.',
    end: 'On the day he retired, the door opened. “You’re early,” said the bell.' },
  no_hands: {
    body: 'The new owners noticed it slowly. Beds were made. Bread was sliced. In the evening the piano played, not well, but with feeling. They left a note to say thank you, and the note was answered, in a neat sloping hand, which was odd, because the one thing they had never found in the house, in any cupboard, was',
    end: 'a pen. They bought it one for its birthday. It has not been sad since.' },
  faithful_moth: {
    body: 'A moth fell in love with the lamp in the harbour office. The other moths were practical about it. There were better lamps, they said, and there was the moon, which was large and had prospects. The moth went on sitting where it was. Ships came in. The clerk grew old, and learned to write around the small brown shadow on his page.',
    end: 'When the lamp failed, one winter, the ships still came in. They said there had been a light. Small, they said, and brown, and not very bright, but always exactly there.' },
  restless_light: {
    body: 'The lighthouse was tired of the sea. One night it got down off its rock and went to look at other things. It shone into a bakery. It shone on a dog, who was flattered. It lit up two people on a bench who had each been about to go home. By dawn it had seen the whole town, one room at a time, and it was late, and it ran.',
    end: 'Nothing had been wrecked. But for years afterwards people in that town would stop in a dark hallway and feel, for no reason, looked for.' },
  dark_chapter: {
    body: 'Chapter nine should only be read in the dark. The printer was firm about this. Readers who lit a candle found a dull account of drainage in the lower counties. Readers who did not light a candle found the page with their fingers, and the page found their fingers, and after a while, from the far side of the paper, something began quietly to',
    end: 'turn itself over. “Oh good,” it said. “I thought you’d never stop looking.”' },
  unfinished: {
    body: 'She wrote one book all her life and was always a page from the end. Visitors asked about it. Nearly there, she said. Doctors, later, asked about it too. She would hold up one finger, without turning round, the way you do when you are in the middle of a sentence. Nobody likes to interrupt. Certainly nobody who came to that house, in the black coat, with the',
    end: 'list, who has been sitting on her stairs since 1911, and has started, to pass the time, to knit.' },
  short_goodbye: {
    body: 'The train stopped at our village for one minute, once. We had prepared for months. There was a band. There was a speech, cut down to nine words. A girl had been chosen to say goodbye, and when the door opened she looked up at all those faces, and the whole village held its breath, and she said',
    end: '“Room for one?” We waved for an hour after it had gone. It was the best minute we ever had.' },
  would_not_close: {
    body: 'The library bought it for the cover. It was thick, and by evening it was thicker. They put a brick on it. They put the atlas on it, then the junior clerk. Each morning it lay open a little further on, at a page that had not been there before, describing in great detail a library, a brick, an atlas, and a',
    end: 'junior clerk, who was brave, and good-looking, and had been underestimated. He resigned from the library that afternoon and has been carrying it about ever since.' },
  miser: {
    body: 'He owned every word in the language and lent out none. His house was silent. His neighbours pointed at things. One winter a child knocked and held out both hands, and he saw that she wanted to ask for something and had nothing to ask with. He went in. He was gone a long time. He came back with the smallest word he had.',
    end: 'It was “and”. She has been using it ever since, and he has had no peace, and the lamps are lit, and the soup is on, and' },
  staff_of_one: {
    body: 'The Grand Hotel had a staff of forty until the war, and afterwards it had Tomas. He carried the bags up and then ran round to welcome himself to the landing. He cooked. He complained about the cooking. At midnight, off duty, he sat down in the empty bar and told the barman about his day.',
    end: 'The barman said he should ask for a raise. In the morning, after a hard negotiation, and some shouting, he got it.' },
  locked_door: {
    body: 'The door had been locked for so long that the family had stopped calling it a door. It was the place where the coats went. Then the key turned up in a cake. They drew lots. The youngest turned it, and the lock said a word nobody had heard for ninety years, and behind it there was',
    end: 'the same hall, the same coats, and the same family, looking back at them, holding a cake.' },
};
/** Scraps that fill the rest of a book once its story has been told. */
export const FRAGMENTS = [
  'The moon was returned to the shop with a note: too bright, does not match the curtains.',
  'All the clocks agreed to be wrong together, which is called a Wednesday.',
  'He buried the map and then, feeling thorough, buried the spade.',
  'The soup was haunted, but only mildly, and it was a cold night.',
  'Nobody had told the river it was only decorative.',
  'She kept bees, or the bees kept her. The paperwork was unclear.',
  'In the attic there was a smaller attic, and from it, faintly, the sound of someone looking for the stairs.',
  'The apology arrived forty years late and had grown a beard.',
  'Every night the scarecrow practised walking. Every morning it denied it.',
  'The king was asleep, so they crowned the pillow, and things improved.',
  'A button fell off the night and a little light got in.',
  'The dog had read the will and was being unusually polite.',
  'It rained upward until somebody complained.',
  'They named the baby after the storm, and the storm sent a card.',
  'The ghost paid rent on time, in leaves.',
  'The bridge was finished at last. Now they needed a second side.',
  'He whistled for the dog and the sea came.',
  'The portrait blinked first.',
  'The last wolf in the county took up baking. It was mostly for the company.',
  'The letter began: by the time you read this, I will be behind the curtain.',
  'The orchard was numbered so that no tree could say it had not been told.',
  'She inherited a shadow, rather too long in the arms.',
  'The choir held the note for a year. Nobody liked to be the one to stop.',
  'The snow had been told to expect visitors, and had put itself out.',
];
