import type { Piece } from '../core/types';
// Words that survive a fire. Any two make a title. The first word speaks loudest, so order matters.
// IDs are permanent. Never rename or reuse one.
interface Voice { pieces: (k: number) => Piece[]; rule: (k: number) => string; tale: string }
export interface Word { id: string; noun: boolean; text: string; hue: string; clue: string; first: Voice; second: Voice }
const pc = (v: number) => `${Math.round(v * 100)}%`;
const many = (n: number) => `${n} ${n === 1 ? 'book' : 'books'}`;
/** One kind of rule said loudly (a) in first place and quietly (b) in second. `k` is 1 to 1.8 as the word deepens. */
const w = (id: string, noun: boolean, hue: string, clue: string, tales: [string, string], a: number, b: number, piece: (v: number, loud: boolean) => Piece, rule: (v: number, loud: boolean) => string): Word => {
  const voice = (amount: number, loud: boolean, tale: string): Voice => ({ tale, pieces: k => [piece(amount * k, loud)], rule: k => rule(amount * k, loud) });
  return { id, noun, hue, clue, text: id[0].toUpperCase() + id.slice(1), first: voice(a, true, tales[0]), second: voice(b, false, tales[1]) };
};
export const WORDS: Word[] = [
  w('fire', true, '#e8622a', 'what every library is afraid of', ['The fire came to the door and asked, quite humbly, for a chair.', 'By morning there was only a warm place on the floor, and everyone took turns standing in it.'],
    0.5, 0.2, v => ({ kind: 'lastWords', gain: v }), v => `Burn with a book more than half written and the fire leaves ${pc(v)} more ash.`),
  w('clock', true, '#c9a24a', 'something with hands that it never washes', ['Grandmother left us the clock, and the clock left us nearly every evening at nine.', 'Then the clock struck a number nobody had used before, and they all went up to bed.'],
    0.12, 0.05, v => ({ kind: 'patience', gain: v }), v => `Everyone slowly speeds up as the library ages: ${pc(v * Math.log2(13))} faster after an hour.`),
  w('door', true, '#8a5a34', 'something that’s only a wall until you knock', ['There was a door in the middle of the field, and it was always somebody’s turn to hold it.', 'When it was over they found a door where the window had been, and left it on the latch.'],
    2, 1, v => ({ kind: 'headstart', books: Math.round(v) }), v => `The library opens with ${many(Math.round(v))} already on its shelf. They leave no ash, but they count towards saving a story.`),
  w('moth', true, '#a58b6a', 'something that’s in love with lamps', ['A moth applied for the post of lighthouse and was asked about its experience.', 'Something small and brown saw the whole thing, and has told nobody but the lamp.'],
    0.7, 0.3, v => ({ kind: 'bright', gain: v }), v => `The candle burns brighter, adding ${pc(v)} to the stage it stands on.`),
  w('key', true, '#d8b04c', 'something small that knows one secret', ['The key fitted nothing, and was proud of it.', 'All that was left was a key, still warm, and a strong feeling about the cellar.'],
    0.16, 0.07, v => ({ kind: 'prices', factor: 1 - v }), v => `Helpers cost ${pc(v)} less.`),
  w('river', true, '#3f7f99', 'something with a mouth that never speaks', ['The river took one day off a year and spent it lying in the road.', 'After that the river went round by the back, out of respect.'],
    0.8, 0.3, v => ({ kind: 'tide', gain: v }), v => `Every minute the current finds a different stage, which works ${pc(v)} faster.`),
  w('soup', true, '#b8702e', 'what you bring to somebody who’s had bad news', ['The soup had been on since the war, and by now it had opinions.', 'There was soup afterwards. There’s always soup afterwards.'],
    0.6, 0.25, v => ({ kind: 'who', who: 'scribe', factor: 1 + v }), v => `Scribes are well fed and work ${pc(v)} faster.`),
  w('ladder', true, '#9b7b45', 'something that’s all steps and no stairs', ['They found a ladder leaning on the evening, and naturally somebody went up.', 'Somebody must have taken the ladder away, and nobody likes to say who.'],
    0.5, 0.2, v => ({ kind: 'echo', share: v }), v => `Every second book you finish leaves the next one ${pc(Math.min(0.9, v))} written.`),
  w('salt', true, '#c8c4b4', 'what the sea keeps for itself', ['She asked the sea for a cup of salt, and it came round in person.', 'They swept it up with salt, and the broom has never been the same.'],
    0.3, 0.12, v => ({ kind: 'ash', gain: v }), v => `Every book is worth ${pc(v)} more ash.`),
  w('moon', true, '#9fb2d8', 'something that gets thin and fat again and never eats', ['One night the moon came in to use the telephone.', 'The moon had seen it all, and charged them half price.'],
    0.6, 0.25, v => ({ kind: 'awayBoost', gain: v, here: 1 }), v => `While you’re away, everyone works ${pc(v)} faster.`),
  w('bell', true, '#c98d3a', 'something that only talks when it’s hit', ['The bell rang by itself at four, and at four the next day everyone pretended to be dusting.', 'Far off, a bell that had been sold for scrap rang once, to say well done.'],
    4, 1.5, v => ({ kind: 'toll', every: 25, seconds: v }), v => `Every 25th press rings, and the candlelit stage does ${+v.toFixed(1)} seconds of work at once.`),
  w('chair', true, '#7a4a2c', 'something with four legs that’s never been anywhere', ['Nobody had sat in that chair since it asked Uncle not to.', 'They laid a chair for it at Christmas, and at Christmas the chair was pulled out.'],
    0.5, 0.2, v => ({ kind: 'balance', gain: v }), v => `Everyone works up to ${pc(v)} faster, the more evenly the four kinds of helper are staffed.`),

  w('patient', false, '#5f7d5a', 'somebody who doesn’t mind waiting', ['He waited so well that they gave him a room to do it in.', 'It’s still going on, if you’ve got the time.'],
    0.45, 0.18, v => ({ kind: 'stillness', gain: v, delay: 20 }), v => `Leave the button alone for 20 seconds and everyone works ${pc(v)} faster.`),
  w('hungry', false, '#8f3b2a', 'somebody who hasn’t had their supper', ['It had eaten the first half of this story before anyone could write it down.', 'Nobody ever found the last of the cheese, or the plate, or the cat’s name.'],
    0.05, 0.02, v => ({ kind: 'thicker', share: v }), v => `Books under the Pages candle grow fatter: ${pc(v)} more of each page goes into making them longer.`),
  w('quiet', false, '#56607c', 'the sound of nobody at all', ['It was so quiet in that village that you could hear people changing their minds.', 'Nobody has mentioned it since, and every year they don’t mention it a little louder.'],
    0.35, 0.14, v => ({ kind: 'darkness', gain: v, lit: 1 }), v => `Stages without a candle work ${pc(v)} faster.`),
  w('second', false, '#6d5a8c', 'whoever came after the first', ['She kept a second shadow in the wardrobe, for best.', 'The next day it all happened again, slightly better.'],
    0.8, 0.3, v => ({ kind: 'afterglow', seconds: 30, gain: v }), v => `For 30 seconds after the candle leaves a stage, that stage works ${pc(v)} faster.`),
  w('borrowed', false, '#4d7d78', 'what you call a thing you mean to give back', ['Everything in the house was borrowed, including, it turned out, the stairs.', 'It had to go back on the Monday, with a note about the scratches.'],
    0.12, 0.05, v => ({ kind: 'survivors', share: v }), v => `${pc(v)} of each kind of helper walks out of the fire with you, on top of any others.`),
  w('burning', false, '#d9481c', 'how a match feels, for a moment', ['The hat was on fire, but he had been told not to make a fuss.', 'You can still smell the smoke on certain Thursdays, mostly in the jam.'],
    0.8, 0.3, v => ({ kind: 'sprint', seconds: 180, gain: v, after: 1 }), v => `The first three minutes of a library go ${pc(v)} faster.`),
  w('forgotten', false, '#7d7468', 'what I can’t quite call to mind', ['They had forgotten something, and whatever it was had started laying the table.', 'I had the ending written down somewhere.'],
    0.25, 0.1, v => ({ kind: 'emptySlots', gain: v }), v => `Everyone works ${pc(v)} faster for each empty place on your shelf.`),
  w('drowned', false, '#2f5f74', 'how you’d describe a thing at the bottom of a lake', ['The piano had been under the lake for years, and still practised.', 'It’s all under water now, and they say the lights still come on at six.'],
    0.6, 0.25, v => ({ kind: 'who', who: 'typesetter', factor: 1 + v }), v => `Typesetters hold their breath and work ${pc(v)} faster.`),
  w('brave', false, '#a3423f', 'somebody frightened who went in anyway', ['The smallest of them volunteered before she knew what it was for.', 'It took a good deal of courage, and someone else’s trousers.'],
    0.15, 0.06, v => ({ kind: 'hoard', gain: v }), v => `Hold on to your words: each extra digit of savings beyond the next hire makes everyone ${pc(v)} faster.`),
  w('small', false, '#8c7a3e', 'something you could lose in a pocket', ['He was so small that his own name had to be carried by two men.', 'It was only a little thing, but they had to widen the road for it.'],
    0.18, 0.08, v => ({ kind: 'length', factor: 1 - v }), v => `Books are ${pc(v)} shorter.`),
  w('honest', false, '#4f7f52', 'somebody who can’t keep a surprise party', ['The mirror was honest, so they hung it facing the wall and asked it things.', 'Every word of this is true except one, and that one is sorry.'],
    0.6, 0.25, v => ({ kind: 'who', who: 'binder', factor: 1 + v }), v => `Binders stop rounding up and work ${pc(v)} faster.`),
  w('late', false, '#5b4a7a', 'somebody who missed the train', ['The letter arrived ninety years late, and out of breath.', 'Help came the following spring, and was very nice about it.'],
    0.06, 0.025, v => ({ kind: 'ashSpeed', gain: v }), v => `Each digit of ash waiting in the library makes everyone ${pc(v)} faster.`),
];
export const WORD: Record<string, Word> = Object.fromEntries(WORDS.map(x => [x.id, x]));
export const titleKey = (a: string, b: string) => `${a} ${b}`;
export const TITLE_COUNT = WORDS.length * (WORDS.length - 1);
/** The Patient Fire, or The Fire, Patient. */
export function titleText(a: string, b: string): string {
  const x = WORD[a], y = WORD[b];
  if (!x || !y) return 'A title this version can’t read';
  if (!x.noun && y.noun) return `The ${x.text} ${y.text}`;
  if (x.noun && !y.noun) return `The ${x.text}, ${y.text}`;
  return x.noun ? `The ${x.text} and the ${y.text}` : `${x.text} and ${y.text}`;
}
/** Titles that were always books. Both words speak at full voice, and the whole tale is known. */
export const TRUE_TITLES: Record<string, string> = {
  'patient fire': 'The fire had been promised the house in 1840 and was in no hurry. It watched three families grow up. It learned the children’s names. When lightning finally struck the roof the fire put it out, and went back to its corner, and said there was no rush, and was somebody going to finish that story.',
  'moth moon': 'The moth set off for the moon on a Sunday, with sandwiches. Everyone had told it that it was only a big lamp. It took eleven years. When it arrived the moon looked down at it for some time and said, “You’re the first one who knocked.”',
  'clock late': 'The town clock was eight minutes slow, and everybody knew, and everybody lived in the extra. People were proposed to in it. One man finished a novel. When the new clock came, correct, the town met in the square to hear it strike, and eight minutes later, out of habit, they cheered.',
  'hungry door': 'The door only wanted the post at first. Then a scarf. The family were slow to notice, because it was such a good door, and kept the wind out. The last of them sent a letter about it to the makers. The makers wrote back at once, and the door enjoyed that too.',
  'second chair': 'She laid two places after he died, and set out two chairs, and felt foolish. In March the second chair was a little further out than she’d left it. In April there were crumbs. She has never once looked up while it’s happening. She only says, to her plate, that there’s more if anyone wants it.',
  'borrowed moon': 'They borrowed the moon for the wedding, and it was supposed to go back on Monday. But it had got on so well with the grandmothers. On Tuesday the sea rang. On Wednesday the sea came round. It stood in the hall, dripping, with its hat in its hands, and the moon said, “Five minutes,” and went to find its coat.',
  'quiet bell': 'They cast a bell so fine that it made no sound. The bishop wanted his money back. But at noon, when it was rung, every person in the valley stopped, and thought of somebody, and went to see how they were.',
  'forgotten key': 'There was a key on the ring that nobody could place. It didn’t fit the shed. It didn’t fit the piano. On the day the house was sold she tried it, for a joke, in the air, about halfway down the hall, and it turned.',
  'small river': 'The river was so small that the map-maker asked it to hold still. It ran from under one stone to under another. A trout lived in it, on Wednesdays. In the great drought, when all the big rivers went, it was found still running, a little out of breath, trying to do all of them.',
  'honest soup': 'The soup told each guest one true thing. You’re not really tired, it told the doctor. You did lock the door, it told the widow. The critic put down his spoon and left without a word. He came back on the Tuesday with his mother, and pushed the bowl across to her, and said, “Ask it.”',
  'brave ladder': 'It was afraid of heights, which is a hard thing in a ladder. It never said. It held still for window cleaners, and burglars, and a boy after his kite. When it was old they laid it down in the long grass, and it looked up at all that sky and thought, well, that’s the worst of it done.',
  'salt drowned': 'Every year the sailors’ wives threw a handful of salt back, to show the sea there were no hard feelings. The sea kept count. One night it left the lot on the harbour steps, a hill of it, white as a tablecloth, and stuck upright in the top, polished, all forty of the spoons.',
};
export const isTrue = (a: string, b: string) => titleKey(a, b) in TRUE_TITLES;
export const titleTale = (a: string, b: string) => TRUE_TITLES[titleKey(a, b)] ?? `${WORD[a]?.first.tale ?? ''} ${WORD[b]?.second.tale ?? ''}`;
/** How deep a word is burnt in: 1 to 5, from how many copies you have pulled out of fires. */
export const DEPTHS = [1, 2, 4, 7, 11];
export const depth = (copies: number) => DEPTHS.filter(n => copies >= n).length;
const strength = (copies: number) => 1 + 0.2 * (Math.max(1, depth(copies)) - 1);
/** The two rules of a title, loud then quiet. */
export function titleVoices(a: string, b: string, copies: Record<string, number>): { pieces: Piece[]; rule: string }[] {
  const x = WORD[a], y = WORD[b];
  if (!x || !y) return [];
  const second = isTrue(a, b) ? y.first : y.second, j = strength(copies[a] ?? 1), k = strength(copies[b] ?? 1);
  return [{ pieces: x.first.pieces(j), rule: x.first.rule(j) }, { pieces: second.pieces(k), rule: second.rule(k) }];
}
