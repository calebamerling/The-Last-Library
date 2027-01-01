export type Branch = 'kindling' | 'spines' | 'embers';
export interface TreeNode { id: string; branch: Branch; title: string; text: string; cost: number; needs?: string }
export const BRANCHES: { id: Branch; title: string; text: string }[] = [
  { id: 'kindling', title: 'Kindling', text: 'Faster starts' },
  { id: 'spines', title: 'Spines', text: 'Room on the shelf' },
  { id: 'embers', title: 'Embers', text: 'More from every fire' },
];
// Costs are tuned by the simulator. IDs are permanent.
export const TREE: TreeNode[] = [
  { id: 'k1', branch: 'kindling', title: 'Dry paper', text: 'Each library opens with 100 words already written.', cost: 8 },
  { id: 'k2', branch: 'kindling', title: 'Better nibs', text: 'Your own presses count for five times as much.', cost: 30, needs: 'k1' },
  { id: 'k3', branch: 'kindling', title: 'They remember', text: 'Everyone works twice as fast.', cost: 140, needs: 'k2' },
  { id: 'k4', branch: 'kindling', title: 'An early shift', text: 'Ten quills and five typesetters are waiting when you arrive.', cost: 900, needs: 'k3' },
  { id: 'k5', branch: 'kindling', title: 'They remember more', text: 'Everyone works three times as fast again.', cost: 25000, needs: 'k4' },
  { id: 's1', branch: 'spines', title: 'A second space', text: 'One more place on the shelf.', cost: 14 },
  { id: 's2', branch: 'spines', title: 'A third space', text: 'One more place on the shelf.', cost: 110, needs: 's1' },
  { id: 's3', branch: 'spines', title: 'Stronger glue', text: 'Ordinary bindings keep 75% of each rule instead of 60%.', cost: 600, needs: 's2' },
  { id: 's4', branch: 'spines', title: 'A fourth space', text: 'One more place on the shelf.', cost: 5000, needs: 's3' },
  { id: 's5', branch: 'spines', title: 'A fifth space', text: 'One more place on the shelf.', cost: 80000, needs: 's4' },
  { id: 'e1', branch: 'embers', title: 'Fine ash', text: 'Every book leaves half as much ash again.', cost: 20 },
  { id: 'e2', branch: 'embers', title: 'Word of mouth', text: 'A quarter of your Vocabulary survives the fire.', cost: 75, needs: 'e1' },
  { id: 'e3', branch: 'embers', title: 'Well-read flames', text: '5% more ash for every ending you own.', cost: 350, needs: 'e2' },
  { id: 'e4', branch: 'embers', title: 'Second printing', text: 'New editions need libraries 2 books smaller.', cost: 2500, needs: 'e3' },
  { id: 'e5', branch: 'embers', title: 'Slow burn', text: 'Every book leaves twice as much ash.', cost: 40000, needs: 'e4' },
];
export const NODE: Record<string, TreeNode> = Object.fromEntries(TREE.map(n => [n.id, n]));
