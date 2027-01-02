// Strangers who knock. Each wants one story, but can only describe it. `note` is what they leave in the margin.
export type Hat = 'none' | 'bowler' | 'hood' | 'bonnet' | 'cap' | 'top' | 'umbrella' | 'bun';
export type Prop = 'none' | 'case' | 'lamp' | 'loaf' | 'board' | 'chair' | 'letter' | 'box';
export interface Reader { who: string; hat: Hat; prop: Prop; size: number; ask: string; hint: string; note: string }
const r = (who: string, hat: Hat, prop: Prop, size: number, ask: string, hint: string, note: string): Reader => ({ who, hat, prop, size, ask, hint, note });
export const READERS: Record<string, Reader> = {
  ordinary_fire: r('A man with singed cuffs', 'bowler', 'none', 1, 'I’d like the one where the villain has good manners.', 'It starts on a Tuesday, I think, and gets warmer.', 'I’ve been rude to fires all my life. I shall apologise to the stove.'),
  insistent_hand: r('A postman, off duty', 'cap', 'letter', 1, 'Something about keeping at it. There’s a good deal of brass in it.', 'He rings, and he rings, and it’s the bell that takes its time.', 'Rang my own doorbell when I got home. You never know.'),
  no_hands: r('A woman carrying a loaf', 'bonnet', 'loaf', 0.94, 'A house where somebody is very helpful, and nobody’s there.', 'The beds get made. They never could find a pen.', 'Left a pen out tonight. In the morning there was a shopping list, and it’s better than mine.'),
  faithful_moth: r('A clerk from the harbour', 'none', 'letter', 1, 'A love story. One of them’s very small, and the other’s switched on.', 'Ships come into it. So does a small brown shadow.', 'Read it by the same lamp I always use. Moved nothing.'),
  restless_light: r('A girl with a lantern', 'hood', 'lamp', 0.78, 'Somebody very tall leaves work without asking, to see how everyone else lives.', 'It usually stands on a rock.', 'Stopped in my own hallway. Felt looked for. Said hello.'),
  dark_chapter: r('Someone who won’t step into the light', 'hood', 'none', 1.05, 'One I can read with the lamp out. One I have to.', 'If you read it wrongly, it’s about drainage.', '(This note can only be found with your thumb. It says: thank you.)'),
  unfinished: r('A very thin caller with a list', 'top', 'board', 1.12, 'One that never gets to its last page. I’ve a professional interest.', 'I’ve been sitting on her stairs since 1911.', 'No hurry at all. I’ve started on a sleeve.'),
  short_goodbye: r('A man with a packed suitcase', 'bowler', 'case', 1, 'It should only take a minute. There should be a band.', 'Something stops in a village, once.', 'Read it on the platform. Missed my train. Waved.'),
  would_not_close: r('The junior clerk’s mother', 'bun', 'none', 0.9, 'I want the one there’s more of every time you look.', 'They had to put a brick on it.', 'It mentions me now. It says I’m formidable. I’ve underlined it.'),
  miser: r('A child with both hands out', 'none', 'none', 0.68, 'One about having too many of something, and nobody to say them to.', 'It’s the smallest one that matters, and', 'and and and and and'),
  staff_of_one: r('A hotel guest, in slippers', 'none', 'case', 1, 'A very large building where everyone you meet is the same man.', 'He complains about his own cooking.', 'Left a tip. He had quite an argument about who should have it.'),
  locked_door: r('A woman with cake on her coat', 'bun', 'box', 0.96, 'Something turns up in a cake, and then they have to go and use it.', 'It’s the place where the coats went.', 'Tried our own coat cupboard. There we were. We’ve asked us to lunch.'),
  night_shift: r('A watchman on his day off', 'cap', 'lamp', 1.04, 'A man looks after something enormous. Or it’s the other way about.', 'The enormous thing has been dead a while, and makes good tea.', 'Slept right through, first time in years. My coat had been hung up.'),
  two_clerks: r('A man with one sharp pencil', 'none', 'board', 1, 'Two people who couldn’t agree, and the one desk.', 'Watch the empty chair.', 'Moved this book an inch to the left. It’s been moved back.'),
  letter_never_sent: r('A woman with a stamp and nothing to put it on', 'bonnet', 'letter', 0.95, 'It’s all beginning and end, with eleven years in the middle.', 'She sealed it empty, and walked it to the corner.', 'Dear sir. Enough said.'),
  census: r('A tired man with a clipboard', 'bowler', 'board', 1, 'I need a number. How many live there, and how many otherwise.', 'You can hear them shuffling into a line, upstairs.', 'Counted the people in this book. One more than last time. It’s me.'),
  clockmaker: r('Someone eating a sandwich', 'cap', 'none', 1, 'One with no time in it at all. It’s my day off.', 'There’s a bird, in the middle of the air.', 'Took nine thousand days over it. Same sandwich.'),
  bonfire: r('A boy dragging a chair', 'cap', 'chair', 0.74, 'It gets letters every year, and it does answer, but nobody can read the answer.', 'In autumn. Please don’t bring a chair.', 'We sat with ours this year. It was very good company.'),
  borrowed_name: r('A person who doesn’t give one', 'hood', 'case', 1, 'Somebody takes a thing that isn’t theirs to a dance, and brings it back better.', 'You’d sign a hotel register with it.', 'Signed: (here the handwriting changes, and looks delighted)'),
  second_copy: r('Someone you’re sure you’ve met', 'bowler', 'box', 1, 'I want the one that’s exactly the same as the other one.', 'His wife pointed at one, and on the Tuesday at the other.', 'This is the original note. The other one is the original note.'),
  polite_curse: r('An old lady with spare slippers', 'bun', 'box', 0.84, 'I’d like something dreadful, but considerate.', 'Seven generations, and it always rinses the bath.', 'Has it got a brother? We’ve a back bedroom.'),
  hungry_atlas: r('A scholar with a bandaged thumb', 'top', 'none', 1.03, 'Careful with it. It’s the one that eats the others.', 'Look in the index, under Expert. Not too close.', '(The corner of this page is missing. So is somebody’s glove.)'),
  silence: r('A monk, holding up a card', 'hood', 'board', 1, '(The card says: THE ONE WHERE YOU CAN’T HEAR THE SOUP.)', '(A second card says: HOW?)', '(A blank page, very carefully filled in.)'),
  understudy: r('A woman who knows your lines', 'bonnet', 'none', 1.02, 'Somebody who’s been ready for forty years, and hasn’t once been asked.', 'She stands in the wings in full costume.', 'I read your part as well as my own. You were very good.'),
  tide_table: r('A man with a van outside', 'cap', 'letter', 1, 'I’m to collect something that’s behind on its rent. It’s rather big.', 'It comes in at six and goes back at noon.', 'Not at home, I’ve put. Lovely view from the front.'),
  inheritance: r('Somebody’s niece', 'bun', 'case', 0.98, 'The one that belongs to whoever reads it aloud. Mind who’s listening.', 'It’s been so patient, up there on the wardrobe.', 'Read it silently, to be safe. Heard a creak anyway. Said good evening.'),
  umbrella: r('A commuter, drenched', 'umbrella', 'case', 1, 'Where do they all go? The ones you leave on trains.', 'There are four million of them, and it’s been a dry summer.', 'Went down and found mine. It was cross, and then it wasn’t.'),
  rehearsal: r('A cheerful man in black', 'top', 'none', 1.06, 'A funeral where everybody has a lovely time, him most of all.', 'They run it on Wednesdays, with the deceased helping.', 'Second hymn’s still slow. See you Wednesday.'),
  mirror: r('A man come in out of the rain', 'umbrella', 'none', 1, 'One you can look yourself up in, if you start from the wrong end.', 'Under Soup it says: see Mother.', 'Looked up Margin. It said: see you.'),
  last_proof: r('A woman with a blue pencil', 'bonnet', 'board', 0.97, 'There’s one mistake in the whole world, and she’s the one who found it.', 'It’s in a hedge, outside Lowick.', 'Found a mistake in it. Leaving it in. Somebody else will want something to do.'),
  stairwell: r('A caretaker with a great many keys', 'cap', 'lamp', 1, 'There were forty. I’m sure there were forty. I’ve swept them for thirty years.', 'Somebody does the ones below.', 'Counted them going down and coming up. I’ve decided not to compare.'),
  lost_property: r('A man who’s been walking a long time', 'none', 'case', 1.04, 'I had it when I was nine. I put it down for a moment, and then there was a tuba.', 'The clerk wrote the label himself.', 'Found it. It was a shorter way than I remembered.'),
  smaller_library: r('A woman holding a magnifying glass', 'bun', 'none', 0.94, 'It’s about the size of a loaf, and somebody in it is reading.', 'When she turns a page, so does somebody upstairs.', 'I waved. I think she waved. It may have been dusting.'),
};
/** People who want a title that doesn't exist until you make it. */
export const DREAMERS: Omit<Reader, 'ask' | 'hint'>[] = [
  { who: 'A woman who dreamt a book', hat: 'hood', prop: 'lamp', size: 1, note: 'Just as I dreamt it, except for the fish. Thank you for leaving out the fish.' },
  { who: 'A man sent by somebody else', hat: 'bowler', prop: 'letter', size: 1, note: 'She says it’s the right one. She’s been dead for years, so that’s praise.' },
  { who: 'A very old child', hat: 'cap', prop: 'box', size: 0.72, note: 'They read me this before I could talk. You got the voices right.' },
  { who: 'Someone from the crossword', hat: 'none', prop: 'board', size: 1, note: 'Fitted exactly. Seven down was wrong, which changes everything.' },
  { who: 'A widow with a theory', hat: 'bonnet', prop: 'case', size: 0.95, note: 'He always said there was no such book. I’ve put it on his side of the bed.' },
  { who: 'A traveller, a long way off course', hat: 'top', prop: 'case', size: 1.06, note: 'Used it as a map. Got home. It isn’t a map.' },
  { who: 'Someone who’s read everything else', hat: 'bun', prop: 'loaf', size: 0.92, note: 'Finished it on the step. That’s everything, then. What do people do now?' },
  { who: 'The umbrella’s owner', hat: 'umbrella', prop: 'none', size: 1, note: 'Read it aloud to the rain. It stopped to listen, twice.' },
];
export const WRONG = ['“No,” they say, turning it over, “but I see why you thought so.”', 'They read the first line, and smile, and hand it back. It isn’t that one.', '“Lovely,” they say. “Not it, though.” They sit down by the stove to wait.', 'They hold it up to their ear, and shake their head.'];
