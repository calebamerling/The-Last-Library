export interface LaterNode { id: string; branch: string; title: string; text: string; cost: number; needs?: string }
export const MEMORY_BRANCHES = [{ id: 'm', title: 'Staffroom', text: 'More jobs' }, { id: 'r', title: 'Recall', text: 'Less to do twice' }, { id: 'c', title: 'Kinship', text: 'Better company' }];
export const MEMORY_TREE: LaterNode[] = [
  { id: 'm1', branch: 'm', title: 'A desk by the window', text: 'Opens the Lights job.', cost: 2 },
  { id: 'm2', branch: 'm', title: 'A desk by the stove', text: 'Opens the Fire job. Needs somebody in Shelves to be any use.', cost: 4, needs: 'm1' },
  { id: 'm3', branch: 'm', title: 'A desk in the stacks', text: 'Opens the Shelves job.', cost: 5, needs: 'm2' },
  { id: 'm4', branch: 'm', title: 'Good habits', text: 'Everyone works as if they were a level higher.', cost: 25, needs: 'm3' },
  { id: 'r1', branch: 'r', title: 'Where the shelf was', text: 'After each Forget, the second and third places on the shelf are already open.', cost: 3 },
  { id: 'r2', branch: 'r', title: 'How fires go', text: 'Ash upgrades are bought for you, cheapest first.', cost: 8, needs: 'r1' },
  { id: 'r3', branch: 'r', title: 'What ash is for', text: 'Every book leaves three times the ash.', cost: 18, needs: 'r2' },
  { id: 'r4', branch: 'r', title: 'The whole shelf', text: 'After each Forget, every place on the shelf is already open.', cost: 45, needs: 'r3' },
  { id: 'c1', branch: 'c', title: 'Long conversations', text: 'People’s stories unfold over half as fast again.', cost: 3 },
  { id: 'c2', branch: 'c', title: 'Old friends', text: 'People who like working side by side help each other twice as much.', cost: 10, needs: 'c1' },
  { id: 'c3', branch: 'c', title: 'A spare chair', text: 'Meet two people at each Forget instead of one.', cost: 20, needs: 'c2' },
  { id: 'c4', branch: 'c', title: 'They know the stories', text: 'Everyone works 5% faster for every ending you own.', cost: 50, needs: 'c3' },
];
export const WING_BRANCHES = [{ id: 'w', title: 'Ink', text: 'Power, mostly' }, { id: 'v', title: 'Return', text: 'People find their way back' }, { id: 'b', title: 'Bindings', text: 'What holds a book shut' }];
export const WING_TREE: LaterNode[] = [
  { id: 'w1', branch: 'w', title: 'Blacker ink', text: 'Everyone works four times as fast.', cost: 2 },
  { id: 'w2', branch: 'w', title: 'A second lectern', text: 'Two cursed books can be open at once.', cost: 4, needs: 'w1' },
  { id: 'w3', branch: 'w', title: 'A third lectern', text: 'Three cursed books can be open at once.', cost: 12, needs: 'w2' },
  { id: 'w4', branch: 'w', title: 'Ink that writes back', text: 'Everyone works eight times as fast again.', cost: 30, needs: 'w3' },
  { id: 'v1', branch: 'v', title: 'Same desks as before', text: 'The Staffroom branch survives every Unwrite.', cost: 2 },
  { id: 'v2', branch: 'v', title: 'They remember you', text: 'People keep half their levels when you Unwrite.', cost: 5, needs: 'v1' },
  { id: 'v3', branch: 'v', title: 'Muscle memory', text: 'The Recall branch survives every Unwrite.', cost: 12, needs: 'v2' },
  { id: 'v4', branch: 'v', title: 'Nothing is lost', text: 'Forgetting gives twice the memories.', cost: 30, needs: 'v3' },
  { id: 'b1', branch: 'b', title: 'Unbreakable thread', text: 'Ordinary bindings lose nothing. Any two stories share a place at full strength.', cost: 4 },
  { id: 'b2', branch: 'b', title: 'A sixth space', text: 'One more place on the shelf.', cost: 6, needs: 'b1' },
  { id: 'b3', branch: 'b', title: 'They like being read', text: 'Everyone works half as fast again for each cursed book open.', cost: 14, needs: 'b2' },
  { id: 'b4', branch: 'b', title: 'Collectors’ editions', text: 'Every edition after the first adds 35% instead of 20%.', cost: 35, needs: 'b3' },
];
export const LATER: Record<string, LaterNode> = Object.fromEntries([...MEMORY_TREE, ...WING_TREE].map(n => [n.id, n]));
