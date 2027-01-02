# The Last Library: Spec

Status: **waiting for approval**. No code is written until this is approved.

Decisions marked **(you)** came from the brief or the interview. Decisions marked **(my call)** were filled in to complete the design; change any of them. All numbers are starting values that the simulator will tune. The pacing targets in section 9 are what stay fixed.

## 1. What it is

A single-player browser incremental game about writing, burning and rewriting a library. It opens on a blank page with one button that writes a letter. It takes about a month of short visits to finish, then continues as an endless mode.

**The heart of the game (you):** choosing and combining story endings that change how you play.

**It has failed if:**
- an ending is only a bigger number
- the best thing to do is wait
- a new tab adds chores instead of removing them
- an update damages a save
- missing a day feels like a punishment

**Not included:** accounts, cloud saves, multiplayer, purchases, ads, leaderboards, streaks, analytics.

## 2. The Desk

### Writing
- Each press writes one letter of a real story onto the page. Holding the button presses about 5 times a second, so nobody has to hammer it. (my call)
- 5 letters make a word, words fill a page, pages fill a book. Each book in a library is longer than the last.
- Totals are never drained. Finished words also collect as **Words, the Desk's only spending currency**. (my call)
- Words hire helpers, who add to their own stage: Quills (letters), Typesetters (words), Scribes (pages), Binders (books).
- As writing speeds up, the text blurs into lines of ink and finished pages stack up. Finished stories can be reread in Shelves.

### The candle (you)
You have one candle. The stage it lights runs about 3 times faster, and the other stages continue at normal speed. Simply lighting the slowest stage would become automatic, so each position also has its own purpose (my call):

| Candle on | Extra effect | Good for |
|---|---|---|
| Letters | Each press is worth far more | Active bursts |
| Words | Builds Vocabulary, a bonus that grows until you burn | Long libraries and time away |
| Pages | Books grow thicker: slower, but worth more Ash | A rich burn |
| Books | Books close sooner | Reaching endings and story goals quickly |

The candle can also be snuffed out.

### Stories show their own hints (my call)
A story whose ending you haven't earned appears on the page with its last lines missing. The story itself hints at what will finish it. After you've seen it three times, Shelves adds a plainer hint.

## 3. Burn and Shelves

**Opens:** when the first library holds 5 books, at about 20 minutes. After that, you can burn any library that has at least one finished book. **Currency:** Ash, from the number and thickness of books burned.

### What a burn does
1. The library burns. Words, helpers, Vocabulary and books are lost.
2. You keep **one** story. Any other endings you earned wait in the Scorched Pile, so a solved puzzle never has to be solved twice. (my call)
3. If there is nothing new to keep, you reinforce an ending you own with a new edition, up to 5, which strengthens its rule. No burn is wasted. (my call)
4. You rearrange the shelf. It stays fixed until the next burn.

### Slots and binding
- The shelf starts with 1 slot and grows to about 5 through the Ash skill tree.
- **Binding (you)** opens the first time the shelf is full and you own a spare ending. Two books share one slot.
  - Ordinary pair: both rules work at 60% strength.
  - Special pair: both work at full strength, **plus a new rule** and a short story.
- You can undo a binding at any burn. Both books come back.
- A bound volume cannot be bound again.
- The first 12 endings have 11 special pairs (one in six). The full game has about 30. Keeping one in six for all 30 endings would mean over 70 hand-written pairs, which is too many to do well.

### The first 12 endings

| # | Story | Earned by | Rule |
|---|---|---|---|
| 1 | The Ordinary Fire | Burning for the first time | Some of your helpers walk out of each fire with you |
| 2 | The Insistent Hand | 500 presses in one library | Each press also pushes the lit stage forward |
| 3 | The House With No Hands | Finishing a book without pressing | Helpers speed up while you don't press; one press breaks the spell |
| 4 | The Faithful Moth | Writing 3 books without moving the candle | The candle can't move, but burns brighter every minute |
| 5 | The Restless Light | Finishing one book after lighting all four stages | The candle is dimmer, but each stage it leaves keeps glowing for a while |
| 6 | The Dark Chapter | Finishing a book with the candle out | Unlit stages run fast and the lit one slows |
| 7 | Unfinished | Burning with a book at least 90% written | Your open book survives the fire and gains value with each one it survives |
| 8 | The Short Goodbye | Burning within 5 minutes of starting a library | The first 5 minutes race; after that everything drags |
| 9 | The Book That Would Not Close | Finishing a book 4 times the usual thickness | Books never close by themselves; you choose when, and longer ones pay extra |
| 10 | The Miser's Dictionary | Holding 10 times the price of your cheapest helper | Unspent Words speed up writing |
| 11 | A Staff of One | Finishing 3 books with one kind of helper | You can hire only one kind, but they work at every stage |
| 12 | The Locked Door | Returning after at least an hour away | Time away also fills a lamp with oil, which you spend on bursts |

Every rule has one number that editions raise and ordinary binding lowers.

Three sample special pairs; the rest stay secret:
- **Moth + Restless Light:** two candles, one fixed and one that wanders.
- **Insistent Hand + House With No Hands:** something presses the button for you while you sit still.
- **Unfinished + The Book That Would Not Close:** one book, left open through many libraries.

**Ash skill tree:** about 15 nodes in three branches: Kindling (faster starts), Spines (slots and binding) and Embers (Ash and editions). Refunds are free at a burn.

## 4. Forget and Characters

**Opens:** about day 3. **Currency:** Memories.

- Each Forget offers two or three people from stories you've kept, and you take one. There are about 10 in all.
- They fill jobs that automate earlier tabs: hiring helpers, moving the candle by a plan you set, burning when a condition you set is met, and restoring saved shelf layouts.
- **Habits and pairings (you):** each person has one habit that helps in some jobs and hurts in others, and some react to whoever works beside them.
- Each has a 4-part storyline that advances through work. Finishing it changes their habit.
- No moods, tiredness or upkeep.
- Automatic burns never make a choice for you. New endings go to the Scorched Pile.

## 5. Unwrite and the Forbidden Wing

**Opens:** about day 10. **Currency:** Whispers.

- About 10 cursed books, chosen during a burn and active **until the next burn (you)**. Burning early always gets you out.
- Each has a big bonus, a real drawback and a challenge. Beating the challenge gives a permanent reward and a mystery clue.
- Up to 3 can be open together, which multiplies both bonuses and trouble.
- The Wing takes over Characters chores: after later resets, staff return to their jobs by themselves.

## 6. Last Page and The Author

**Opens:** about day 30. **Currency:** Authority.

- The Last Page resolves the mystery and ends the story. Endless mode follows.
- **Decrees (you):** you write each new library's rules as a sentence built from clauses. Example: "In this library, *candles* *never move*, but *books* *write in pairs*."
- Helpful clauses must be paid for with harsh ones. Impossible or contradictory decrees are refused, with a reason.
- Each finished library raises the difficulty and unlocks clauses, from about 30. Difficulty has no upper limit.

## 7. Rules shared by all resets

**What survives (you).** Endings, editions, special pairs, stories, clues and storylines are never lost. Currencies, skill trees and extra shelf slots from tabs *below* the reset return to zero, then recover much faster because the new tab automates them.

**How often (my call).** In the first month, about 50-80 burns, 6-10 Forgets, 3-4 Unwrites and one Last Page.

**No single locked door (my call).** Each big reset opens when you meet **any 3 of 5** conditions, such as total Ash, endings collected, special pairs found, a complete story set or one giant book. If one route stalls, another works.

**Tabs help each other:**

| Finishing this | Helps with |
|---|---|
| A new ending | A new person to meet, and progress on a story set |
| A story set | A Desk shortcut, or a cursed book found early |
| A character storyline | A hint for a special pair |
| A cursed book challenge | More binding strength, and a clue |
| A mystery clue | A new ending condition |

**What you see (you).** Only what is usable now, plus one hint of the next reset. Tabs don't appear until they're earned.

## 8. The "Next up" panel

- One row for each size: Minutes, Today, This week, Long term. Each shows a name, a progress bar and a tap that takes you there.
- It appears after your first purchase, so the opening screen stays one page and one button.
- It suggests the goal nearest completion and prefers a different tab when the current one is slowing.
- You can pin one goal per row. A pin stays until it's done or removed.
- "Today" and "This week" describe size only. Nothing expires.
- If a goal is out of reach at the current speed, the panel suggests a different approach, such as an untried pair.

## 9. Pacing

- **Casual:** 4 visits a day of 6 minutes. **Active:** 2 hours a day, as 4 visits of 30 minutes.

| Milestone | Casual | Active |
|---|---|---|
| First Burn | 15-25 minutes of play | 15-25 minutes of play |
| Forget | day 2.5-4 | day 1-2 |
| Unwrite | day 9-12 | day 4-6 |
| Last Page | day 26-34 | day 12-15 |

**Time away (you):** 50% speed for the first 8 hours, 25% until 24 hours, then 10% with no limit. You return to a short letter about what happened and always something to decide. If the device clock goes backwards, no time is added and nothing is lost.

**Combo limit (you):** a great combo may be about 10 times faster than an ordinary shelf at the same point, or save about a day. Anything stronger, or any loop that feeds itself, is a bug.

### Content by days, for a casual player

| | Days 1-3 | Days 3-10 | Days 10-30 | Total |
|---|---|---|---|---|
| Endings | 10 | 8 | 12 | 30 |
| Special pairs | 3 | 9 | 18 | 30 |
| Character scenes | 0 | 12 | 28 | 40 |
| Cursed books | 0 | 0 | 10 | 10 |
| Story sets | 0 | 2 | 6 | 8 |
| Mystery clues | 2 | 3 | 11 | 16 |

Days 10-30 average about four new things a day, and a clue about every two days. Progress unlocks clues, not the calendar.

## 10. Story, look and sound

- Original stories of 40-120 words, with endings of one or two sentences. About 125 written pieces in all. Short, strange, funny, a bit eerie.
- **The mystery (you: "surprise me").** The answer and clue trail will be fixed before any clue is written, in `docs/SPOILERS.md`. It will be fair, solvable before the reveal and not a dream. **Don't open that file.** Chat and commit messages will stay spoiler-free.
- Warm paper, dark ink, candlelight that visibly falls on the lit stage.
- **Burning:** 4-6 seconds. Fire crosses the page, letters lift off as sparks and the saved story stays whole. It can be skipped, and is shorter on later burns.
- Soft pen and fire sounds, off until you turn them on. (my call)
- Works on phone and computer, by touch, mouse or keyboard. Respects the device's reduced-motion setting, and never relies on colour alone.

## 11. Saves

Designed for every tab from the first release (you).

- One save with a version number and a section for each tab, including tabs not built yet.
- Every ending, person, book and clue has a permanent ID that is never reused. Unknown IDs are kept, not deleted.
- Each format change ships with an upgrade step. A sample save from **every** published version is kept, and tests must load them all.
- Autosaves every 10 seconds, on important actions and when you leave. Three rolling backups, plus one before each upgrade.
- A damaged save falls back to the newest good backup and says so.
- Export gives a code to copy or a file. Import checks it, shows what's inside and backs up the current save first.
- If the game is open in two browser tabs, only the newest one saves.
- The test save is stored separately and can never overwrite the real one.

**Risk:** saves live in the browser. Safari, including on iPhone, can delete a site's data after about 7 days of browser use without visiting it. The game will ask for protected storage, suggest adding it to the Home Screen, and occasionally offer a backup. Clearing browser data still deletes the save, so an export is the only full protection. Phone and computer saves don't sync.

## 12. How it's built

| Approach | For | Against |
|---|---|---|
| **TypeScript, plain web page, canvas for page and fire (chosen, my call)** | Small and quick to load; the simulator can run the real rules | More interface code by hand |
| React or similar | Handy for panels | Extra weight for constantly changing numbers; the page still needs canvas |
| Game engine such as Phaser | Strong effects | Poor for text and accessibility; heavy on phones |

- **Rules are separate from the screen.** One rules engine serves the game, time away and the simulator.
- **Rules are small reusable pieces,** each with an adjustable strength. Endings, habits, curses and decrees all use them, so the Author can recombine them.
- **Big numbers:** `break_infinity.js`, which handles numbers up to about 10^(9 quadrillion), behind one small module so it can be replaced. Saved as text.
- **Tools:** Vite to build, Vitest for rules, Playwright for the real page at phone and computer sizes.
- **Publishing:** GitHub Pages, updated only when a stage passes its tests.

## 13. The simulator

It plays the real rules as a casual and an active player, at three skill levels: careless, sensible and combo-hunting.

It reports:
- when each milestone in section 9 happens
- any stretch over **10 minutes of active play** with nothing to buy, finish or decide
- any day with nothing new: an ending, pair, scene, curse, clue, set or skill branch
- combos over the limit, and self-feeding loops
- endings, people or curses that are never worth choosing
- walls with fewer than two ways past them

To stop it cheating, repeat purchases of the same helper don't count as "something to decide", and a choice counts only if at least two options are reasonable.

**What it can't tell us:** whether a hint is clear, a story lands or the game is fun. Its guess at how quickly people solve endings is an assumption until you playtest.

It runs after each stage for the days that exist so far, and for the full month once all tabs are built.

## 14. Build order

Each step is tested before the next one starts. **Every stage ends with a stop for your playtest**, and the next starts only when you say so.

**Stage 1: Desk and Shelves**
1. Rules engine, big numbers, saves, time away
2. The Desk: writing, helpers, candle
3. Burn, Shelves, 12 endings, Ash tree
4. Binding and 11 special pairs
5. "Next up" panel
6. Stories, first 2 clues, look, burning, sound
7. Simulator for days 1-4, then tuning
8. Publish with the test panel. **Stop.**

In this stage, Forget appears only as a hint. Endings 11 and 12 are expected after day 3 for a casual player.

**Stage 2: Characters**, with 8 more endings and days 3-10. **Stop.**
**Stage 3: Forbidden Wing**, with the last 10 endings and days 10-30. **Stop.**
**Stage 4: The Author**, the ending and endless mode. **Stop.**
**Stage 5: Full-month simulation**, fixes and final polish.

**Test panel (you):** a special link opens a separate test save with faster time and jumps to key days. Your real save carries on through every stage.

### Stage 1 is done when
- a new player sees one page and one button, and writes a word within 10 seconds
- all 12 endings and 11 special pairs can be earned in the real rules, and each changes the best way to play
- the first burn lands at 15-25 minutes for both simulated players
- there is no dead stretch over 10 minutes in days 1-4, and no combo over the limit
- saves survive reload, export and import, damage, and an upgrade from a sample older save
- a long absence gives nearly the same result (within 2%) whether calculated in large or small steps
- it runs smoothly at phone and computer sizes

## 15. Main risks

| Risk | Response |
|---|---|
| Endings turn into multipliers | Each must change the simulator's best strategy, or it's redesigned |
| Conditions feel obscure | Incomplete stories hint first; plainer hints follow |
| The candle has one right answer | The simulator checks that every position is best some of the time |
| Combos multiply beyond testing | Test every pair, then search for strong full shelves |
| Days 10-30 run thin | Content counts above are minimums; the simulator lists empty days |
| The reader gets tired | Stories stay short, can be skipped, and are kept for later |
| The month takes too long to test | Test panel for speed, real save for feel |

## As built
Small changes made while building, and why.

- **Saving a story needs a library of a certain size,** growing from 5 books to at most 18 as you own more. Without it, one-minute libraries were the fastest way to play. Smaller fires send endings to the Scorched Pile.
- **Books grow faster in length from the twelfth on,** which keeps power from running away.
- **Each Forget also asks you to beat your last one.** It evens out lucky shelves.
- **Cursed books stay open until you light a fire yourself,** so the Fire job doesn't close them. The three worst arrive at the second Unwrite.
- **A cursed or decreed library can always be burned after five minutes,** and opens with a little money if you couldn't otherwise start.
- **New: "Bank the embers",** an ash upgrade with no end, from the first Forget.

- **Everything on screen is drawn in code:** covers, portraits, rooms, textures and the fire, with no image files. "Calmer fire" in the menu, or a device set to reduce motion, turns the moving parts down. Slow phones get a softer fire instead of a jerky one.

### Burnt pages (replaced two-word titles)
- 24 very short stories with words burnt out of them, three open at a time. Gaps grow from two to five (91 in all). Each page shows its bonus before you start, and a clue for every missing word.
- From the third fire on, words survive the flames: 24 in all, one to three a fire depending on the library's size. A gap uses one copy up.
- The first word from a fire is always one the pinned page lacks. Words take four hours each to char and six will wait, so automatic fires can't rush the pages and a day away loses nothing. A casual player restores about one page a day.
- Each restored story keeps one word's rule, at 40% of full voice, for good and all at once. After all 24, spare words ink a story again: each coat costs one more word and adds less, up to half as strong again.
- Words and pages stay through every reset. A word you have run out of still counts as found, in the garden too.
- Older saves keep their words, and the titles that were always books arrive restored.

### Readers (added later)
- From the fourth fire, with four stories saved, strangers knock and describe a story without naming it. There is one for each story.
- The right story comes back after 20 minutes of library time with a note in its margin, and is a tenth stronger for good. A wrong guess earns a hint and a short wait, until the next book is finished.
- Every third caller wants one of the open burnt pages. They have it the moment it is whole, and they leave ash.
- Nobody leaves unless sent away, so nothing can be missed.

### The Town (added later)
- Opens at the fifth fire, to the left of the Desk (swipe right, or the Town tab). Every finished book pays its own number in lamplight.
- Six buildings on eight plots: School (letters, words), Paper Mill (pages), Bindery (books), Chandler's (the candle), Fire Station (ash) and Inn (time away). Ten levels each, and they get bigger at 4 and 7.
- Neighbours help or hinder each other. The story in the first place on the shelf puts a house behind the first plot, and so on, and each story helps one kind of building. So a new shelf makes a new best street.
- Buildings move only between fires. At a fire the story houses fold flat; when the next library opens they pop up again. The weather follows the kind of story there's most of.
- Code: `core/town.ts`, `content/town.ts`, `ui/town.ts`, `ui/townart.ts`. The town makes the climb about a quarter faster; the night train gives the time back.

### The Night Train (added later)
- The reset above Unwrite. After the first Unwrite a platform appears at the far left end of the street, with four lamps. The first needs an Unwrite in this town; the others need any three of: building levels, readers helped here, cursed books beaten, editions held.
- Boarding: choose 1 of 3 powers, for good. Ash, memories, whispers, what they bought, runaways and the town stay behind. Stories, editions, pairs, charred words, people, notes, beaten curses and powers travel.
- Places cycle: Lantern Street, the Harbour (a tide: two minutes in every six, everyone is 75% faster), the Hill (books after the eighth are worth 8% more ash each), the Woods (2% faster a minute, up to double). Each has its own look, library and favoured plots.
- Ten powers: Two Desks, Twin Fire, The Understudy Library, The Fireproof Shelf, The Slow Burn, The Phoenix Book, Books That Write Books, The Cat, Runaway Characters, The Blank Book. Eleven pairs of them do something extra together.
- Old towns become postcards, and about once an hour of game time one of them writes, with lamplight and a little ash.
- The Last Page now needs three trips. The train keeps running afterwards (four libraries by decree instead of an Unwrite).
- From the first trip, Forget needs four signs instead of three, each town's climb starts low and gets steeper, and the longer a town waits the less Forget asks for, so nobody gets stuck.
- Simulated: about ten days a town for a casual player. The ending is at day 30 to 34 (active: about day 12), and powers are still arriving at day 60.
- Books kept by the Fireproof Shelf are only books: they don't count towards cursed books, endings, editions or decrees.
- Code: `core/rail.ts`, `core/powers.ts`, `content/rail.ts`, `ui/train.ts`, `ui/railart.ts`.

Simulated month (several random seeds; `npm run sim` repeats it):

| | Casual | Active |
|---|---|---|
| First Burn | 14-24 min | 21-26 min |
| First Forget | day 2.3-4.5 | day 1.3-1.5 |
| First Unwrite | day 12-16 (careless: 30) | day 4-6 |
| Last Page | day 26-31 (careless: after 34) | day 7-10 |
| Quiet stretches over 10 min | none | 0-2 |

**Known gaps.** Active players finish earlier than the day 12-15 target. The best of 220 random shelves makes more ash than a typical one by about 2 times on day 4, 25 on day 10, 80 on day 20 and 16 on day 27, so a great find can be worth more than the 10 times planned. `npx vite-node src/sim/combos.ts day10` repeats the check.

### Ash creatures (added later)
- They open at the third fire, which always leaves an egg. Only fires you light yourself leave anything.
- Ten creatures. Each has one way to be found for certain (`CALL` in `core/pets.ts`), shown as a riddle on the Pets page and as plain words after 12 fires. Any fire can also leave one by luck, and the odds rise with every fire that doesn't.
- When one is nearly or fully earned, the flame changes to that creature's colour on the burn button, in the burn question and in the fire.
- There's room for three eggs at once, all warming together (asked for by the player), and each one found takes longer than the last; its wait is settled when it's found (3 minutes to 50 hours of work). The phoenix's egg is separate and hatches in the third fire around it. Every fire you light warms an ordinary egg by up to a tenth of its wait (in full from five books), and a grown garden plant can be tucked round each: 3× as fast, or 5× for warm plants, for as long as the plant took to grow.
- One creature sits on the desk and helps. It can be swapped between libraries. Only creatures on the desk grow.
- Each has one level bar, up to 50, and levels up from its own thing (`FOOD` in `core/pets.ts`), plus a little for every hour on the desk:
  mouse, helpers hired; crab, books carried out of fires; moth, books finished while the candle isn't on Books; octopus, presses; worm, books eaten; snail, how long the library stood; fox, books in the rush; owl, hours away; toad, books stamped; phoenix, fires and train trips.
- Things that come in hundreds count by the square root within a library, so no creature runs away from the others.
- It gets bigger at level 10 and is grown at 20. Levels 30, 40 and 50 each climb one rarity. Every level makes it a little stronger: 50% at 1, 100% at 20, 145% at 50. At Rare it learns a second trick.
- With the worm on the desk you can hand it your newest book. It loses that book's ash.
- Saves from before levels are converted to the level that matches their size and rarity.
- A grown creature can eat a fifth-edition story, which you keep, and then obeys that story's rule at half strength, or three quarters for its four favourites.
- Creatures survive every reset. They're never hungry, sad or lost.
- Code: `content/pets.ts`, `core/pets.ts`, `ui/pets.ts`, `ui/petart.ts`. Tests: `tests/pets.test.ts`, `e2e/pets.cjs`.

### Fusions (added later)
- They open after the first train trip, for any two creatures at level 20. Between libraries they can be put together or parted, and nothing is lost.
- A pair takes one place on the desk. Each half works at 80% strength and keeps its second trick and its eaten story. Both halves grow from either one's thing.
- Ten pairs are special, with their own body, name and a third ability that wakes when both halves are Rare (`content/fusions.ts`). Each creature is in exactly two. They show as shapes with hints once both halves are grown.
- The other 35 pairs ride on one another and take their name from both: whoever is chosen first does the carrying.
- Code: `content/fusions.ts`, `core/pets.ts`, `ui/fusionart.ts`, `ui/pets.ts`.

### Explanations (added later)
- Anything with a name or a number explains itself: rest the mouse on it, reach it with the keyboard, or press and hold on a phone. Things that aren't buttons explain themselves on a tap. Explaining never triggers the thing.
- The **?** at the top turns every tap into a question until it's tapped again.
- The menu has "How things work", listing only what the player has met. Nothing in it gives away what comes later.
- Explanations show live numbers. For the candle that's without → with, and looking never moves it.
- A lit row keeps its rate or timer and adds the candle's multiplier. With the candle on Pages the timer allows for the book growing as it's written.
- Code: `ui/tips.ts`. Tests: `tests/tips.test.ts`, `e2e/tips.cjs`.

### Kinds of story (added later)
- The 30 stories fall into six genres of five, each with two stories from the start: ghost, sea, office, love, mystery, tall. From the second fire you choose one before each library, and every book in it is that kind.
- Each genre has one rule while it's chosen. None of them ever makes anybody slower.
- Finished books level their own genre for good; deeper books count for more, and books from libraries nobody watched count for a quarter. At levels 5, 10, 25 and 50, 10%, 20%, 35% and 50% of the rule works in every library.
- Rewards for the lowest of the six: at 5 everyone is twice as fast, at 10 a library can blend a second genre at 60%, at 25 the genre left alone longest works by itself at 50%, at 50 something is revealed (see SPOILERS.md).
- Each creature and each building has a favourite genre: the creature makes it level a quarter faster, and the building is in a better mood.
- Every second book is one of the genre's own short tales once its main stories are familiar, so pages don't repeat.
- Older saves get credit for the books they remember, up to level 15.
- Pace for a casual player: all six at 5 by about day 3, at 10 by about day 10, at 25 around day 21 to 30. Late targets were raised with the garden and the managers so the ending stays a little over a month away (simulated: days 29, 37 and 39).
- Code: `content/genres.ts`, `core/genres.ts`, `ui/genres.ts`, `ui/genreart.ts`. Tests: `tests/genres.test.ts`, `e2e/genres.cjs`.

### The garden (rebuilt January 2027: the player had stopped caring for the beds, and found them too much upkeep)
- Where the pets live when they aren't on the desk. Nothing in it needs looking after. It runs on real time, including while closed.
- A pet out there learns (60 XP an hour as shown, against 200 on the desk), brings something about once an hour (ink, lamplight, ash or buttons, depending on the pet) and helps dig for new plants. Each one also warms the eggs 30% faster.
- Six homes, each suiting two or three pets, paid for in buttons and improved up to level 10. Pets move in by themselves. At home they're 1.75 times as fast, rising to 4 times. Two places each, three from level 5.
- Six pairs get on especially well when they share a home: a quarter faster, and after 24 hours together they make a keepsake with a permanent bonus.
- All 52 plants stand for good and give their bonus. Words come up by themselves. The other 28 are dug up in order once both parents are growing (12, 60 and 200 hours of digging, shared by everybody). When they're all up, the garden blooms again and again, each time a fifth stronger.
- Ink pours itself when it matches the kind of story being written (3 times as fast). With no kind chosen, the fullest pours (twice as fast).
- Saves from before keep every plant, all ink and every pressing, and get some buttons for the work.
- Code: `content/garden.ts`, `content/homes.ts`, `core/garden.ts`, `ui/garden.ts`, `ui/gardenart.ts`, `ui/yardart.ts`.

### The Deep Stacks (January 2027)
- A staircase under the library, found after the second night train. It never runs out of floors, and no reset or train takes a floor back.
- Each floor is one library written under a strange rule (twelve rules; two at once from floor 16). Choose to go down and the next library is written there. The Author's decree doesn't reach it, and isn't used up.
- To clear a floor, finish a number of books in one library. The number comes from the best library in this town: about 60% of it on floor 1, all of it by floor 8, and a little more until floor 31, with a minimum that grows slowly. It's settled as soon as you reach the floor, never climbs afterwards, and drops 3% a day, so nobody is ever stuck. A train keeps three quarters of the best.
- Clearing lifts the rule at once and the library carries on. Coming back up costs nothing. The Fire desk waits while a library is on a floor.
- Every floor gives something for good: speed, ash, a brighter candle or cheaper helpers. Every fifth has a cursed book off its chain as its rule and a bigger gift: a fourth pet on the desk (5), three new stories (10), another shelf place (15), then stronger stories.
- Simulated pace for a casual player: about eight floors in the first day, then from half a day to several days each.
- Floor order and IDs are permanent, because saves only hold how many are done. Code: `content/floors.ts`, `core/below.ts`, `ui/below.ts`.

### Managers (asked for by the player)
- One for each row: Hester Blott (quills), Ignatius Sorts (typesetters), Brother Recto (scribes), Gudrun Boards (binders). From the second fire, each turns up after enough of their helpers have been hired in all (200, 150, 100, 40).
- They hire for their row while the game's open, dearest helpers first, and can each be switched off, since some endings need you not to hire.
- Every helper hired teaches their manager. Each level makes the row 3% faster; levels 5, 10, 20 and 40 improve the hiring and tell another part of their story. The four stories meet in Gudrun's.
- Code: `content/managers.ts`, `core/managers.ts`, `ui/managers.ts`.

### Finding special pairs
- When you arrange the shelf you're told how many undiscovered pairs you own. Choose a story, and three others lean; one of them is its partner.

### Rooms (agreed with the player, January 2027)
- Screens become places you look into, in a lit storybook style. You click the things themselves. Rooms show names and key numbers; a click opens a side panel with the details, and anything ready glows. The tabs stay, and the view slides through the building between rooms.
- **The Desk** is one tidy block in the middle of the room (the player found the first version clunky and hard to read). The page stands on the left with Write and Burn side by side under it. Beside it is a cabinet of four storeys, one for each kind of work, always in order from the top: candle, workers, number and speed, hire button. What's next is a row of four notes underneath. Window, door, kept stories and the fireplace stand around the block, and everything on it lines up.
- More workers sit in each storey as you hire (up to six stand for a crowd, with the exact number on the button). Click a storey to bring the candle there.
- **Every other room** is one picture that fits the window without scrolling. Things in it carry a name and a number; pressing one opens only that, in a panel beside it (`src/ui/places.ts`). Your desk comes along as a slim bar at the bottom.
- **Shelves** is a wall of cases: press a place to fill it, or the case of stories to see them all. **Characters** has a desk for each job and a bench for whoever's free. **The Wing** has a lectern per book. **The Author** has the decree and the words you know. **The Town** is the whole street at once, with a panel for whatever you press.
- The room grows: dust sheets come off, lamps, a cabinet and keepsakes turn up. Nothing in it gives away what's coming. After a fire it's scorched for about eight minutes, less when somebody sweeps up. The window has the town's weather.
- Light is painted into the picture rather than worked out while you play, so rooms stay smooth on a modest computer. Movement is gentle, and stops for the calm setting or a computer set to reduced motion. If a room stays under 40 frames a second for six seconds, people stop swaying.
- A press counts for whatever was under the mouse when it went down, even if that moved or was redrawn before it came up.

### Computer first (the player's decision, January 2027)
- Phones are no longer a target: the game has outgrown them. New screens are designed for a computer. What already works on a phone stays, but it isn't a reason to hold anything back.
- From 1200 px wide: the desk has a third column with the garden (beds and inks you can pour) and the pet and egg. In every other room the desk comes along as a bar at the bottom.
- Keys: Space writes, Q W E R hire, 1 to 9 change rooms.
- The rows show what really comes in, presses made for you included. Presses by whoever has the Writing desk feed the octopus just like yours.
- The old Hiring job is the Overseer (same job id, so saves carry over): managers keep hiring while you're away and learn up to 3× as fast, and everyone works a little quicker. It hires in person for rows without a manager, and leaves rows alone whose manager was told to stop.
- Earning a creature's egg needs only what its card says (one finished book at least, no hidden minimum). If several are earned at once the rarest comes first. The card says what's in the way: an unfinished book, a full nest, or another egg in line.
- The desk has one place for a creature, a second once 3 are met and a third at 6. A fused pair takes one place. All of them help at full strength and each grows only from its own food. A free place can be filled at any time; swapping and sending home happen between libraries.
- A special pair you've found has a + button that puts both stories on the shelf together between libraries: into an empty place, or joining whichever of them is already up there alone. It never breaks up another bound pair.
- A book's length stops at 1e300 times the usual, because an endless one would be worth nothing.
- A manager told to stop is left alone by the Overseer and by any pet that hires.
- The Fire job burns by itself when the library reaches a number of books, a number of minutes, or a share of the best fire since the last Forget, whichever the player picks, and can be told to hold. Shelves puts the shelf back and opens the next library straight away, after any fire, including one the player lights by hand (the burn window also offers to stop at the shelves instead). There is no hidden minimum age: the fire is lit at the number shown, and the desk says so when somebody's habit makes them early. Locked desks say what the job does and which memory opens it.
