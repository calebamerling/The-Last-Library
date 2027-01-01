import type { GameState } from '../core/types';
export interface Clue { id: string; title: string; text: string; when: (s: GameState) => boolean }
export const CLUES: Clue[] = [
  { id: 'assessor', title: "Fire assessor's slip, scorched at one corner",
    text: 'Books on shelves, evening count: 4,113. Books found burned: 4,112. Difference put down to damp.',
    when: s => s.shelves.burns >= 2 },
  { id: 'register', title: 'Page from the reading room register',
    text: 'Final evening. Signed in: 41. Signed out: none. No remains. Attending officer adds, in pencil: every chair was still warm, and every book was open.',
    when: s => Object.keys(s.shelves.owned).length >= 7 },
];
