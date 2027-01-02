// Two grown creatures in one body. IDs are permanent. Ten pairs have a body and a third ability of their own.
import { PET, type PetId } from './pets';

export interface Fusion { id: string; title: string; of: [PetId, PetId]; say: string; hint: string; rule: string }
export const FUSIONS: Fusion[] = [
  { id: 'lantern', title: 'Lantern crab', of: ['crab', 'moth'], say: 'Walks sideways. Lights the way anyway.', hint: 'One of them carries. One of them glows.', rule: 'The books it carries out are still lit. Everyone’s 8% faster for each one, up to six.' },
  { id: 'sunmoth', title: 'Sun moth', of: ['moth', 'phoenix'], say: 'Finally became what it was flying at.', hint: 'One has always wanted to be a flame. One is.', rule: 'Every blaze leaves its glow behind: every kind of work is 20% brighter in the next library.' },
  { id: 'everlight', title: 'Everlight snail', of: ['phoenix', 'snail'], say: 'Has been nearly here forever.', hint: 'Something that never ends, and something that never hurries.', rule: 'Its candle can’t burn down. The library keeps its age through the fire, and the speed that came with it.' },
  { id: 'archive', title: 'Archive snail', of: ['snail', 'toad'], say: 'Your form is in the post. So is it.', hint: 'Nobody has ever been so slow, or so thorough.', rule: 'It files every book. The longer the library stands, the more each new one leaves: 22% more after an hour.' },
  { id: 'squid', title: 'Stamping octotoad', of: ['toad', 'octopus'], say: 'Eight arms. Eight stamps. One queue.', hint: 'One has the stamp. One has the arms.', rule: 'Everything you write by hand earns a little lamplight, and more the longer your shelf is.' },
  { id: 'kraken', title: 'Paper kraken', of: ['octopus', 'crab'], say: 'Terrible to meet at sea, if it’s dry.', hint: 'One writes. One won’t put the books down.', rule: 'It goes on writing in the books it carries out. By the time you’ve chosen a shelf, their ash is half as much again.' },
  { id: 'wildfire', title: 'Wildfire fox', of: ['fox', 'mouse'], say: 'Knows everybody. Has alarmed most of them.', hint: 'One starts small fires. One is out of the door before you smell them.', rule: 'In the rush, everyone hired brings a friend for nothing.' },
  { id: 'post', title: 'Night post', of: ['mouse', 'owl'], say: 'Delivers in the dark and is embarrassed by thanks.', hint: 'One worries all day. One is up all night. Somebody should give them a bag.', rule: 'After 6 hours away there’s a letter waiting, with ash and lamplight in it.' },
  { id: 'professor', title: 'Professor Hoot', of: ['owl', 'worm'], say: 'Has read everything here. Enjoyed some of it, with salt.', hint: 'Two scholars. Only one of them chews.', rule: 'It eats the dull ones while you’re out. Every book finished while you’re away leaves half as much again, and none go missing.' },
  { id: 'smokeworm', title: 'Smoke wyrm', of: ['worm', 'fox'], say: 'Nobody has seen the middle of it.', hint: 'A large meal, and then a very quick exit.', rule: 'Every book it eats starts a fresh rush, 45 seconds long.' },
];
export const FUSION = Object.fromEntries(FUSIONS.map(f => [f.id, f])) as Record<string, Fusion>;
export const fusionOf = (a: string, b: string): Fusion | undefined => FUSIONS.find(f => f.of.includes(a as PetId) && f.of.includes(b as PetId) && a !== b);
/** Any other two still make somebody: the first one's body, with the second one's manner. */
const MANNER: Record<PetId, string> = { mouse: 'Match', crab: 'Paper', moth: 'Hat', octopus: 'Ink', worm: 'Book', snail: 'Candle', fox: 'Smoke', owl: 'Page', toad: 'Stamp', phoenix: 'Ember' };
export const fusedTitle = (a: string, b: string) => fusionOf(a, b)?.title ?? `${MANNER[b as PetId] ?? ''} ${(PET[a]?.title ?? '').split(/[ -]/).pop()!.replace('Bookworm', 'Worm').toLowerCase()}`.trim();
/** What the Night post brings. */
export const NIGHT_POST = [
  'To whoever is awake: so are we.', 'Your order has shipped. We don’t know what it was either.', 'The lighthouse says thank you, and asks you to stop.', 'Please disregard our next letter.',
  'Found under a seat on the last train. It had your handwriting on it.', 'We’ve read your book to the horses. They’d like a longer one.', 'This is a reminder that you once knew how to whistle.', 'Returned to sender. You are also the sender.',
  'Somebody has paid your fine from 1911.', 'The moon is overdue. Any information gratefully received.', 'Nothing to report. We thought you’d like to know.', 'Enclosed: the good half of a dream. We kept the stairs.',
];
