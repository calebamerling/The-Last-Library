// Where the night train goes, and what you step off it able to do.
import type { Piece } from '../core/types';
import type { BuildingId } from './town';

/** Each place has ground of its own (which plots suit whom) and one rule the library has to live with. */
export interface Place { id: string; title: string; home: string; arrive: string; rule: string; land: string; gain: number; say: string; suits: (id: string, plot: number, plots: (string | null)[]) => boolean }
const among = (...ids: BuildingId[]) => (id: string) => ids.includes(id as BuildingId);
export const PLACES: Place[] = [
  { id: 'street', title: 'Lantern Street', home: 'The Library', arrive: 'The same street, or one that’s read about it. The lamps come on as you pass.', rule: 'Nothing unusual happens here, which is how they like it.', land: 'Level ground. Everything stands as well here as anywhere.', gain: 0, say: '', suits: () => false },
  { id: 'harbour', title: 'The Harbour', home: 'The Boathouse', arrive: 'The train stops because there’s no more land. Somewhere under the water a bell is ringing, politely. They’ve kept a boathouse for you.', rule: 'The tide comes in for two minutes out of every six, and everyone works 75% faster until it goes out.', land: 'The four plots farthest from the library touch the water. The mill, the inn and the chandler’s do well there.', gain: 0.35, say: 'The water comes right up to the back step.', suits: (id, plot) => plot > 3 && among('mill', 'inn', 'chandler')(id) },
  { id: 'hill', title: 'The Hill', home: 'The Tower', arrive: 'The train climbs until it’s out of breath. Everything here leans on everything else, and at the top there’s a tower full of empty shelves.', rule: 'The higher the pile, the better the view. Every book after the eighth is worth 8% more ash than the one below it.', land: 'The middle four plots are the top of the hill. The school, the fire station and the chandler’s like to be seen.', gain: 0.35, say: 'You can see it from everywhere, and it knows.', suits: (id, plot) => plot > 1 && plot < 6 && among('school', 'station', 'chandler')(id) },
  { id: 'woods', title: 'The Woods', home: 'The Treehouse', arrive: 'The train stops between two trees. They move apart a little, to let you off. Someone has built a library up in the branches, or the branches have.', rule: 'Things grow here. Everyone works 2% faster for each minute the library stands, until it’s twice as fast.', land: 'The trees like room. Any building with an empty plot beside it does better.', gain: 0.3, say: 'The trees have come right up to the wall, to listen.', suits: (_, plot, plots) => (plot > 0 && !plots[plot - 1]) || (plot < 7 && !plots[plot + 1]) },
];
export const placeAt = (trips: number) => PLACES[trips % PLACES.length];

// ---------- the ten powers ----------
export type PowerId = 'two_desks' | 'twin_fire' | 'understudy_library' | 'fireproof' | 'slow_burn' | 'phoenix' | 'self_writing' | 'cat' | 'runaways' | 'blank';
export interface Power { id: PowerId; title: string; rule: string; tale: string; hue: string }
export const POWERS: Power[] = [
  { id: 'two_desks', title: 'Two Desks', hue: '#2f5d8a', rule: 'A second book is written beside the first, every time. Both go on the shelf, and both are worth their ash.', tale: 'You found the second desk behind the first. It had been copying.' },
  { id: 'twin_fire', title: 'Twin Fire', hue: '#a8401f', rule: 'Every five books you can burn half the library. You take all its ash and save a story, and the books stay. Half your helpers go with the smoke.', tale: 'One match, two minds about it.' },
  { id: 'understudy_library', title: 'The Understudy Library', hue: '#5b2c57', rule: 'A smaller library next door has two places of its own. Every 12 minutes it burns for you, and the better the stories you lend it, the more ash it sends round.', tale: 'It knows all your lines. It’s only waiting for you to sneeze.' },
  { id: 'fireproof', title: 'The Fireproof Shelf', hue: '#59636e', rule: 'Six books survive every fire, along with a quarter of its ash. They’re on the shelf before you’ve written a word.', tale: 'The fire went round it, the way you’d go round a sleeping dog.' },
  { id: 'slow_burn', title: 'The Slow Burn', hue: '#c8652c', rule: 'The library is always a little on fire. Each book pays over half its ash the moment it’s finished, and all of it again at the burning.', tale: 'You get used to the smell. Then you miss it.' },
  { id: 'phoenix', title: 'The Phoenix Book', hue: '#d2952b', rule: 'Choose one story to go into every fire. It comes out stronger each time, and it never stops.', tale: 'It’s been burned so often that it’s started to look forward to it.' },
  { id: 'self_writing', title: 'Books That Write Books', hue: '#3c6b46', rule: 'Every finished book helps, so everyone works 5% faster for each. They write small books of their own, too, which add ash the longer the library stands.', tale: 'You left two of them alone on a shelf. Now there’s a pamphlet.' },
  { id: 'cat', title: 'The Cat', hue: '#4b4038', rule: 'It falls asleep on a different place on your shelf in every library. Whatever’s underneath is nearly twice as strong, and the cat has opinions of its own.', tale: 'You didn’t choose it. It has made that very clear.' },
  { id: 'runaways', title: 'Runaway Characters', hue: '#8a3a55', rule: 'Every six books, somebody climbs out of one and asks for a job. Up to four stay, through every fire, each with a knack from their story.', tale: 'They say the ending didn’t suit them.' },
  { id: 'blank', title: 'The Blank Book', hue: '#b9a67e', rule: 'It copies any story on your shelf, so that story’s rule works twice. It doesn’t take up a place.', tale: 'It read over the others’ shoulders until it had one by heart.' },
];
export const POWER: Record<string, Power> = Object.fromEntries(POWERS.map(p => [p.id, p]));
/** Some powers bring out something extra in each other. */
export interface Duo { id: string; of: [PowerId, PowerId]; title: string; rule: string }
export const DUOS: Duo[] = [
  { id: 'ashes', of: ['cat', 'phoenix'], title: 'Asleep in the Ashes', rule: 'The phoenix gains twice as much from every fire, because something warm is sitting on it.' },
  { id: 'busy', of: ['two_desks', 'self_writing'], title: 'Nobody’s Desk', rule: 'The second desk works half as fast again, often with nobody at it.' },
  { id: 'ember', of: ['twin_fire', 'slow_burn'], title: 'Never Quite Out', rule: 'Burning half the library costs you no helpers.' },
  { id: 'cast', of: ['understudy_library', 'runaways'], title: 'A Full Cast', rule: 'The library next door sends a quarter more ash for every runaway.' },
  { id: 'copybird', of: ['blank', 'phoenix'], title: 'Two Birds', rule: 'The phoenix gets half as much again from every life it has lived.' },
  { id: 'asbestos', of: ['fireproof', 'twin_fire'], title: 'Practice', rule: 'Ten books survive every fire instead of six.' },
  { id: 'chase', of: ['cat', 'runaways'], title: 'The Chase', rule: 'There’s room for a fifth runaway.' },
  { id: 'loaf', of: ['cat', 'blank'], title: 'If It Fits', rule: 'The cat sits on the copy as well, wherever it is.' },
  { id: 'kindling', of: ['slow_burn', 'self_writing'], title: 'Small Kindling', rule: 'Finished books make everyone 8% faster each, instead of 5%.' },
  { id: 'carbon', of: ['two_desks', 'fireproof'], title: 'The Carbon Copy', rule: 'The second desk’s book survives the fire, exactly as far along as it was.' },
  { id: 'matinee', of: ['understudy_library', 'two_desks'], title: 'Matinee', rule: 'The library next door burns every 8 minutes instead of every 12.' },
];
export const CAT_MOODS: { say: string; rule: string; piece: Piece }[] = [
  { say: 'It’s purring', rule: 'Everyone works 60% faster.', piece: { kind: 'all', gain: 0.6 } },
  { say: 'It’s lying on the accounts', rule: 'Hiring costs 40% less.', piece: { kind: 'prices', factor: 0.6 } },
  { say: 'It’s found the warm spot', rule: 'The candle burns much brighter.', piece: { kind: 'bright', gain: 1.5 } },
  { say: 'It’s watching something you can’t see', rule: 'Every book is worth 50% more ash.', piece: { kind: 'ash', gain: 0.5 } },
  { say: 'It’s sitting on the time', rule: 'Everyone works twice as fast while you’re away.', piece: { kind: 'awayBoost', gain: 1, here: 1 } },
];
/** Who climbs out of each story. Their knack follows the building their story likes. */
export const RUNAWAYS: Record<string, string> = {
  ordinary_fire: 'A small, polite fire', insistent_hand: 'The hand, and most of the sleeve', no_hands: 'A pair of gloves, both willing', faithful_moth: 'The moth’s clerk', restless_light: 'A lamp with somewhere to be', dark_chapter: 'Someone you can only hear', unfinished: 'A man down to the wai', short_goodbye: 'The one who’s just leaving', would_not_close: 'A hinge with a great deal to say', miser: 'The miser, charging for it',
  staff_of_one: 'The same man again', locked_door: 'The key. Only the key', night_shift: 'The night shift, yawning', two_clerks: 'One clerk, looking for the other', letter_never_sent: 'The postman, very late', census: 'A ghost, for counting purposes', clockmaker: 'The clockmaker, on his day off', bonfire: 'A child with half a chair', borrowed_name: 'Somebody called You', second_copy: 'The same person as before, slightly fainter',
  polite_curse: 'The curse, holding its hat', hungry_atlas: 'An explorer with bite marks', silence: 'Nobody says who', understudy: 'The understudy’s understudy', tide_table: 'A lighthouse keeper, dripping', inheritance: 'An aunt you didn’t know about', umbrella: 'The Deputy Minister for Drizzle', rehearsal: 'The stage manager, counting down', mirror: 'You, but left-handed', last_proof: 'A proofreader, wincing',
  stairwell: 'Somebody from a few floors down, with a broom', lost_property: 'A man who’s found his way', smaller_library: 'A very small librarian, whispering',
};
export const KNACK: Record<BuildingId, { rule: string; pieces: Piece[] }> = {
  school: { rule: 'Quills and typesetters work twice as fast.', pieces: [{ kind: 'who', who: 'quill', factor: 2 }, { kind: 'who', who: 'typesetter', factor: 2 }] },
  mill: { rule: 'Scribes work twice as fast.', pieces: [{ kind: 'who', who: 'scribe', factor: 2 }] },
  bindery: { rule: 'Binders work twice as fast.', pieces: [{ kind: 'who', who: 'binder', factor: 2 }] },
  chandler: { rule: 'The candle burns brighter, adding 80% to its stage.', pieces: [{ kind: 'bright', gain: 0.8 }] },
  station: { rule: 'Every book is worth 40% more ash.', pieces: [{ kind: 'ash', gain: 0.4 }] },
  inn: { rule: 'Everyone works 80% faster while you’re away.', pieces: [{ kind: 'awayBoost', gain: 0.8, here: 1 }] },
};
/** News from the towns you left, in order. Each place has its own small story. */
export const POST: Record<string, string[]> = {
  street: ['The lamps still come on by themselves. We’ve stopped asking them to.', 'Somebody has moved into your library. They say it was unlocked, and that it asked.', 'The school bell rang thirteen yesterday. The children are still in there.', 'The new person burned a book last night. Everyone came out to watch, and nobody said your name, very loudly.', 'They’ve put up a statue. It’s of the library. It’s life-size. It has books in it.'],
  harbour: ['The bell under the water has a cold. It’s ringing in the wrong key.', 'We’ve found out who rings it. It’s the old harbour office, which sank in the middle of a shift.', 'They sent up a form. We filled it in and dropped it back down.', 'The tide brought an answer. Your library card has been renewed.', 'We’ve started a night class down there. You hold your breath and it’s mostly reading.'],
  hill: ['The hill is a little higher since you left. We think it’s trying to see where you went.', 'The inn has slid two doors down. Everyone’s being very nice about it.', 'You can see the sea from the tower now. There’s a light in it.', 'The hill has asked for a book about valleys. We’re breaking it to it gently.', 'This morning there was a second hill. They’re shy.'],
  woods: ['A tree has grown through the school. It’s in the second year, and doing well.', 'The paper mill has apologised to the trees. They’re thinking it over.', 'The trees have written back. It took them all spring. It’s very good.', 'We’ve bound it. It put out leaves in the night, and we’ve had to shelve it outdoors.', 'There’s a small library coming up by the gate. We’re keeping the deer off.'],
};
