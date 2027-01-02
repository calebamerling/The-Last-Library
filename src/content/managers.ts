import type { HelperId } from '../core/types';
// One manager for each row of the desk. They do the hiring, they get better at it, and each of them has a story.
export interface Manager { id: HelperId; name: string; runs: string; row: string; hue: string; need: number; ask: string; motto: string; tale: [string, string][] }
/** A part of the story arrives at each of these levels, and something else with it. */
export const PARTS = [1, 5, 10, 20, 40];
export const PERKS: { level: number; text: (rows: string) => string }[] = [
  { level: 1, text: r => `Hires ${r} for you while you’re here` },
  { level: 5, text: () => 'Hires twice as often' },
  { level: 10, text: r => `${r[0].toUpperCase()}${r.slice(1)} cost a tenth less` },
  { level: 20, text: () => 'Hires as many as there’s money for' },
  { level: 40, text: r => `Every library opens with 10 ${r} at their desks` },
];
export const MANAGERS: Manager[] = [
  { id: 'quill', name: 'Hester Blott', runs: 'quills', row: 'Letters', hue: '#3f5f8a', need: 200, ask: 'She’s been counting your quills from the doorway. She says you’re four short, and holds out her hand for the keys.', motto: 'Every letter gets there.',
    tale: [['The gap in the alphabet', 'Hester runs the letters like a railway. They leave on time, they arrive on time, and they don’t lean out of the windows. On her first morning she handed every quill a printed alphabet. It had twenty-five letters in it. Nobody liked to say.'],
      ['J', 'It was J. The quills had been working round it for weeks. They wrote of “that month after May” and “a sort of sweet fruit spread”. When a new one put a J on the page by mistake, she took it home in her handkerchief, and was late the next day, for the only time.'],
      ['Jessamy', 'She had a sister who learned to write the same week she did. They shared one pencil. Jessamy did the first letter of everything, because she was older, by eleven minutes. Then one of them went on a boat. They’d said they’d write, and each of them was waiting for the other to begin.'],
      ['The pencil', 'You find it in her desk when you’re looking for string. It’s an inch long, with teeth marks from two different people. Beside it there’s a sheet of paper that says “Dear”, and then a very small space, kept very clean.'],
      ['By return of post', 'She wrote it at last on a Thursday, badly, with a tail like a fish-hook. The answer came by return, from four streets away. It had been four streets the whole time. The quills have a new alphabet now. It starts with J, and then it goes back and does the others.']] },
  { id: 'typesetter', name: 'Ignatius Sorts', runs: 'typesetters', row: 'Words', hue: '#8a4a2c', need: 150, ask: 'He’s come about the noise. It’s a good noise, he says, but it’s in the wrong order.', motto: 'Mind the gaps.',
    tale: [['Upside down and backwards', 'Ignatius reads everything upside down and backwards, as a typesetter should. It’s left him with habits. He says goodbye when he comes in. He knows how every conversation’s going to end, and is patient while you get there.'],
      ['One piece of type', 'Every evening he puts one piece of type in his waistcoat pocket. In the morning it’s not there. The cases are never short. You counted them, twice, and there was one too many.'],
      ['The wall', 'Behind his lodgings there’s a wall with words set into the mortar, one a day, for nineteen years. People walk along it slowly. It’s about a woman who kept bees. It hasn’t said yet what happened to her.'],
      ['Spaces', 'He showed you how the blanks work. They’re made of metal too, he said, only lower, so that the ink goes over the top of them. A line’s mostly held up by what you can’t see. He didn’t look at you. He had a good deal of something in his eye.'],
      ['The end of the wall', 'The wall reached the corner this week, and the last word was “home”. He stood in front of it for a while. Then he went round the corner. There’s another wall there. Somebody had already started it, from the other end, and there was honey on the bricks.']] },
  { id: 'scribe', name: 'Brother Recto', runs: 'scribes', row: 'Pages', hue: '#5d6b3a', need: 100, ask: 'He’s walked here from a monastery that ran out of margins. He’d be glad of a stool near the window, or near where a window might go.', motto: 'Turn over.',
    tale: [['Page twelve', 'Brother Recto numbers the pages himself, in the corner, in brown. Eleven, twelve, fourteen. When you ask, he says it’s for luck. He goes a little pink, and he’s not a superstitious man.'],
      ['A light under the floor', 'There’s always one page fewer on the desk than there was on the stool. At night a light goes along under the floorboards, about as fast as somebody walking who doesn’t want to spill anything.'],
      ['The other book', 'All the thirteens are down there, hundreds of them, from every book that’s been through his hands. He’s sewn them together. “They were lonely,” he said, “one to a book like that.” It makes perfect sense if you read it. It makes better sense than the others.'],
      ['Who it’s for', 'He had a pupil at the monastery who could only remember the middles of things. Never how he’d got there, or what came next. The boy was frightened by beginnings. So his teacher started to make him a book that hadn’t got one.'],
      ['Verso', 'A tall young man came to the door, and couldn’t say why. Brother Recto went down and got the book and put it in his hands, open. The young man read for an hour, standing up. Then he looked round, and laughed, and said, “I’m in the middle of it.” He has the stool by the window now.']] },
  { id: 'binder', name: 'Gudrun Boards', runs: 'binders', row: 'Books', hue: '#6a3f6e', need: 40, ask: 'She picks up one of your books, shuts it, and listens. “It’s not finished,” she says, “but it’s nearly stopped arguing.” She’s brought her own glue.', motto: 'It’ll hold.',
    tale: [['She doesn’t read them', 'Gudrun’s never read a book. She’ll tell you so. She knows what they weigh, and which ones want to fall open at a certain place, and she ties those a little tighter. “It’s their business,” she says.'],
      ['The warm one', 'There’s a book on her bench that she hasn’t put a cover on. It’s been there longer than she’s worked for you, which is hard to explain. She moves it when the sun comes round, so that it’s always in the warm.'],
      ['What was in it', 'You looked. You shouldn’t have. It’s about a girl who mends things, and can’t stop, because her father’s boat came apart on a calm day, at the seams, and nobody had checked. It ends in the middle of a stitch.'],
      ['Four chairs', 'The others know as well. One evening they’re all there when she comes back from lunch: Hester with the letters for a last page, Ignatius with the type warm in his hand, Brother Recto with a clean sheet and, in the corner, for once, the right number. “We thought we’d help you close it,” they said.'],
      ['It held', 'She put the cover on herself. It took all night. In the morning she opened it for the first time and read it, out loud, slowly, with one finger under the words. Then she carried it down to the harbour and set it on the water. It’s out there still. It’s a very good boat.']] },
];
export const MANAGER = Object.fromEntries(MANAGERS.map(m => [m.id, m])) as Record<HelperId, Manager>;
