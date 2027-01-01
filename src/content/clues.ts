import type { GameState } from '../core/types';
export interface Clue { id: string; title: string; text: string; when: (s: GameState) => boolean }
const own = (s: GameState) => Object.keys(s.shelves.owned).length;
const beaten = (s: GameState) => Object.keys(s.wing.beaten).length;
const scenes = (s: GameState) => Object.values(s.characters.met).reduce((n, m) => n + m.scene, 0);
const firm = (s: GameState) => Object.values(s.shelves.owned).filter(o => o.edition >= 2).length;
// IDs are permanent. docs/SPOILERS.md explains how they fit together.
export const CLUES: Clue[] = [
  { id: 'assessor', title: "Fire assessor's slip, scorched at one corner",
    text: 'Books on shelves, evening count: 4,113. Books found burned: 4,112. Difference put down to damp.', when: s => s.shelves.burns >= 2 },
  { id: 'register', title: 'Page from the reading room register',
    text: 'Final evening. Signed in: 41. Signed out: none. No remains. Attending officer adds, in pencil: every chair was still warm, and every book was open.', when: s => own(s) >= 7 },
  { id: 'lamplighter', title: 'Statement of the lamplighter',
    text: 'I was the first they came for. Well, you would. But go and look at my lamps, I said. All nine were out, and all nine were full. I put them out at ten, same as always. Whoever it was brought their own matches.', when: s => s.characters.forgets >= 1 },
  { id: 'binder', title: 'Letter from the bindery, unanswered',
    text: 'Sirs, I must ask again who is sending me these. I have bound sixty books this month that nobody ordered and nobody admits to writing. They arrive finished. Some arrive warm. I am frightened of them, and would be glad of a reply.', when: s => scenes(s) >= 4 },
  { id: 'insurance', title: 'Note from the insurers',
    text: 'The Head Librarian stood to gain nothing. He had let the policy lapse in the spring. Asked why, he said that a book had told him to, and then he asked us to strike that out.', when: s => own(s) >= 15 },
  { id: 'marks', title: 'Plan of the reading room, with crosses',
    text: 'It did not start in one place. It started in forty-one, one on each table, in the middle of each open book. No chair was so much as singed. I have never seen a fire set so carefully. I would almost say tenderly.', when: s => s.wing.unwrites >= 1 },
  { id: 'payroll', title: 'Two lists, pinned together',
    text: 'Staff on payroll: 12. Keys to the building: 13.', when: s => beaten(s) >= 1 },
  { id: 'inventory', title: 'Inventory of items undamaged',
    text: 'Brass bell. Bust of the founder (regrettably). One mop. One bucket, full, water still warm. Nobody has claimed the last two and nobody can say whose they were.', when: s => firm(s) >= 12 },
  { id: 'reader', title: 'Letter from a reader, a week before',
    text: 'I sat down with it on Monday and when I looked up it was Thursday. I don’t believe I’d have looked up at all. A woman with a bucket had put her own coat around me and was saying my name. She’d closed the book on a ruler. She asked me how it ended, and I couldn’t tell her, and she seemed relieved.', when: s => beaten(s) >= 3 },
  { id: 'register_two', title: 'The register again, later pages',
    text: 'The same forty-one names. But now there’s a time in the second column, against one, and then another. The dates are years apart. The last few are this month. It is all in the same hand, and it isn’t any librarian’s.', when: s => scenes(s) >= 18 },
  { id: 'tag', title: 'Brass key tag, number 13',
    text: 'I.V., NIGHTS.', when: s => s.wing.unwrites >= 2 },
  { id: 'order', title: 'Carbon of an order slip, final day',
    text: 'Matches, one box. Tea, forty-one cups, to be left on the front step for the morning. Signed: I. Vale.', when: s => beaten(s) >= 5 },
  { id: 'catalogue', title: 'Catalogue card, the 4,113th',
    text: 'Title: The Ordinary Fire. Author: (blank). Shelf: (blank). Status: OPEN. Somebody has added, underneath: please do not close this one.', when: s => own(s) >= 26 },
  { id: 'note', title: 'A note, in a clear round hand',
    text: 'To the Library. They write themselves now, and they use up whoever is reading. I have tried taking people out one at a time. There are too many. A book lets go when it burns. So. But they’ll need one left open to come out through, and someone to hold it from inside. I’ve done the floors. I.V.', when: s => scenes(s) >= 28 },
  { id: 'margin', title: 'Written in the margin of your own copy, just now',
    text: 'Thank you for the letters. I hadn’t anything to write with in here. I use every one. That was thirty-nine of them home last night.', when: s => beaten(s) >= 8 },
  { id: 'chair', title: 'The last scrap',
    text: 'One chair. One coat. One woman, who has looked up, and is waiting to see what you’ll put.', when: s => s.author.ended },
];
