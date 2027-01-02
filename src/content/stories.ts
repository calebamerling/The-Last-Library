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
  night_shift: {
    body: 'The museum hired a man to watch it at night. He was good at it. He watched the bones and the bones behaved. In the thirtieth year he fell asleep, only for a minute, beside the long case with the whale in it, and when he woke his coat had been hung up, and his tea was hot, and the whale',
    end: 'said: “Go back to sleep, love. We’ve got it.”' },
  two_clerks: {
    body: 'They had shared a desk for thirty years and never agreed. If one sharpened a pencil, so did the other. If one stayed late, both did. Their output was astonishing. When the first one died the second came in on the Monday, sat down, and looked at the empty chair for some time. Then he leaned across and',
    end: 'moved its pencil slightly to the left. By the afternoon it had been moved back.' },
  letter_never_sent: {
    body: 'Dear sir, it began, and then there was nothing for eleven years. She took it out on birthdays. She had the envelope, and the stamp, and the address by heart. All it wanted was the middle. One evening she gave up, and sealed it empty, and walked it to the corner, and there was the postman, who looked at the envelope and',
    end: 'handed her the reply. “Dear madam,” it said. “I know. Me too.”' },
  census: {
    body: 'The census man was thorough, so he asked the house as well. How many living? Four. How many otherwise? There was a pause, and then from upstairs came the sound of a great many people shuffling into a line. He licked his pencil. Name, he said. It took until Thursday. At the very end of the line stood a man with a pencil, who',
    end: 'looked just as tired as he was. “Occupation?” they both said.' },
  clockmaker: {
    body: 'On his one day off the clockmaker stopped every clock in the shop, so as not to be reminded. It was very quiet. He had a sandwich. He had another, and it was the same sandwich. Outside, a bird was in the middle of the air. He began to suspect that he had been more important than they paid him for, and he',
    end: 'took another day. He has had nine thousand of them so far. He starts them all again for a moment, now and then, when he wants a new sandwich.' },
  bonfire: {
    body: 'Dear Bonfire, wrote the children, thank you for last year. This year we have brought you a chair. They wrote every autumn and the bonfire, being a bonfire, answered in smoke, which nobody could read. Then a girl from the coast came to stay, whose grandfather had been a signalman, and she stood and looked up at it and began to laugh. It said',
    end: '“Dear children. Please stop sending chairs. I would so love a visit.” So they sat down.' },
  borrowed_name: {
    body: 'He lent his name to a friend who had none, just for the weekend. The friend was careful with it. He took it to a dance. He signed it on a hotel register, in a better hand than it was used to. On the Monday he brought it back, brushed and folded, and the owner put it on and found that it',
    end: 'had been happy. It took him years to grow into it.' },
  second_copy: {
    body: 'The forger made one perfect copy of the painting and then could not tell them apart. He hung both. He asked his wife, who pointed at one. He asked her again on the Tuesday and she pointed at the other. That night he heard the two of them talking, low, in the hall, and he crept down, and one was saying to the other',
    end: '“Don’t worry. He’s only the second one himself.”' },
  polite_curse: {
    body: 'The curse knocked before coming in. It was sorry to bother them. It was to be seven generations, if that was convenient, and it had brought its own slippers. They gave it the back bedroom. It took their luck and some of their hair and always, always rinsed the bath. When the seventh generation was grown, the curse stood in the hall with its little case, and',
    end: 'nobody would let it through the door. “Eight,” said the youngest. “Call it eight.”' },
  hungry_atlas: {
    body: 'The atlas ate the almanac first, and nobody minded, for it was last year’s. Then it ate the dictionary, and its rivers had names nobody could pronounce. By spring it had the whole reference section and had started on the chairs. An expert was sent for. He opened it at the index and ran his finger down, and there, between Esker and Estuary, he found',
    end: 'Expert, page 412. It was a good likeness. He could see himself from there, leaning in.' },
  silence: {
    body: 'The monks had been silent for two hundred years, and were good at it, and a little proud. Then a new one came who was better. His sandals made no noise. His soup made no noise. In the evenings they gathered to not hear him. At last the abbot, who could bear it no longer, wrote on a slate: HOW? And the new monk took the chalk and wrote',
    end: '“I left in March.”' },
  understudy: {
    body: 'In forty years the great man never missed a night, and in forty years she never went on. She knew every line. She knew his cough. On the last night of the last season she stood in the wings in full costume, as always, and he came off for the interval and looked at her, and for the first time, he',
    end: 'forgot his words. She gave him them. “No,” he said. “Yours.” And he took her place in the dark, and watched.' },
  tide_table: {
    body: 'The town was poor and could only afford to rent the sea. It came at six and went back at noon. They were careful with it. When the payments stopped two men came with a van, and stood on the front, and looked at how much there was, and at the van. The whole town was watching. The older man took off his hat, and',
    end: 'wrote “not at home” on his form. It still comes in twice a day, in case anyone is checking.' },
  inheritance: {
    body: 'To my nephew, the house. To my niece, the silver. To the cat, an apology. And to whoever is reading this aloud, the lawyer read aloud, I leave the thing on the top of the wardrobe, which has been so patient. The family looked at the lawyer. The lawyer looked at the page. He had a wardrobe at home. He had sometimes wondered about the',
    end: 'creak. He went home and said, to the top of it, “I believe you’re mine.” “Other way round,” it said kindly. “But come up.”' },
  umbrella: {
    body: 'Every umbrella ever left on a train comes in the end to a long room under the city. There are four million. One woman looks after them. She opens each of them once a year, so that they do not forget. In the dry summer, when the river failed, the mayor himself came down to her with his hat in his hands, and asked, and she nodded, and',
    end: 'had them all opened at once, indoors. It rained for a month.' },
  rehearsal: {
    body: 'The funeral was rehearsed on the Wednesday, with the deceased helping. He thought the hymn was slow. He thought his brother could cry more. They ran it again from the coffin. It went so well, and there was such a good feeling in the church, that at the end everybody looked at one another, and nobody quite liked to say it, until the vicar said',
    end: '“Shall we leave it there?” He lived another thirty years. They still do it every Wednesday.' },
  mirror: {
    body: 'The index had been printed backwards, so that to find a thing you had to start from what you wanted it for. Under Comfort it said: see Soup. Under Soup it said: see Mother. Scholars disliked it. A man came in from the rain one day and looked up his own name, as anyone would, and read the entry, and sat down. It said: see',
    end: 'You, the woman at the next table, who has looked up hers, and is staring at you.' },
  last_proof: {
    body: 'The proofreader found one mistake in the world. It was small. It was in a hedge outside Lowick, where a leaf had been attached the wrong way round. She marked it in the margin of the sky, in blue, and waited. All summer nothing happened. In October a man in overalls came down the lane with a ladder, and looked at the leaf, and at her, and',
    end: 'said, “We’d left that in so you’d have something to do.” He fixed it. She has been looking, happily, ever since.' },
  stairwell: {
    body: 'The caretaker counted the stairs every night on his way down to lock up. There were forty. There had been forty for thirty years. On the night before he retired there were forty-one. He stood on the last of them for some time. It was clean, and a little worn in the middle, as if somebody had been using it. Then, because he was a thorough man, he',
    end: 'swept it. In the morning there was a note on it, in a small neat hand. “Thank you. We do the ones below.”' },
  lost_property: {
    body: 'People brought in gloves, and umbrellas, and once a tuba. The clerk wrote a label for each. One wet evening a man came to the window and said he’d lost his way some time ago, and had anyone handed it in? The clerk was about to laugh. But he went and looked, along the shelf at the back where the older things were, and there, behind the tuba, he',
    end: 'found it, with a label in his own writing. It had been there since he was nine. “That one’s mine,” he said. They went and looked for the other together.' },
  smaller_library: {
    body: 'Inside the last book on the bottom shelf there was a library. It was perfect, and about the size of a loaf. It had a desk, and a lamp, and a very small librarian, who was reading. She turned a page. Upstairs, somebody turned a page. She looked up, slowly, at the ceiling, and you saw that she had been wondering about it for a while, and she',
    end: 'put a finger to her lips. Then she went back to her place. Neither of you has mentioned it since.' },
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
