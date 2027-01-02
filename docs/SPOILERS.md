# STOP: full spoilers for the mystery

Close this file if you plan to play the game.

.
.
.
.
.
.
.
.
.
.
.
.
.
.
.
.
.
.
.
.

## The answer
Ines Vale, the night cleaner, burned the first library. She is on no payroll and no suspect list, because nobody thinks to count the cleaner.

**Why:** the library's books had begun to write themselves, and they wrote by reading their readers. People who finished a book didn't get up again. On the last evening 41 people were inside the books. A book that burns lets go of whoever it is holding, so she burned all of them, to let the readers out.

**The cost:** a fire needs one book left to let people out *through*. She held that one open from the inside. It is the book that was never found: 4,113 on the shelves, 4,112 burned. It is *The Ordinary Fire*, the first story the player ever types, and it has been her confession in plain sight since the first minute.

**The characters** are readers who got out through it, years late, a few at a time. That is what Forget does: the library loses its grip on them. They half remember having been read.

**The player** is not the arsonist. The player is the person who picked up the surviving book. It looked blank, because she had nothing left to write with. Each letter the player presses is one she can use. Each burn repeats what she did, and lets someone else out.

**The Last Page:** the last reader still inside is Ines. Her story has no ending because she couldn't write one from in there. The player writes it. She gets out. The book is then blank and truly the player's, which is why endless mode is The Author.

## Fairness rules
- Every clue is true. Nobody lies, though some people draw wrong conclusions.
- Red herrings: the lamplighter (fire), the binder (motive), the head librarian (insurance). Each is cleared by a later clue.
- A careful player can name her after clue 11.

## Clue trail
1. Assessor: 4,113 shelved, 4,112 burned.
2. Register: 41 in, none out, chairs warm, books open.
3. Lamplighter: suspected, but every lamp was found out and full.
4. Binder: had written complaining that books were arriving finished that nobody had sent.
5. Insurance: the head librarian gained nothing, the policy had lapsed.
6. Fire marks: it began in the middle of the reading room, in 41 places, one per table. The chairs were not touched.
7. Payroll: 12 staff. Keys issued: 13.
8. A mop and bucket in an inventory of saved items, still wet. Nobody claimed them.
9. A reader's letter, dated a week earlier: "I looked up and it was Thursday. The woman with the bucket had put a coat on me."
10. The register again: the same 41 names, each now with a time out. Years apart. Same handwriting.
11. The thirteenth key tag: "I.V., nights."
12. A carbon of the last order slip: matches, one box; 41 cups of tea.
13. The catalogue entry for the missing book: title The Ordinary Fire. Author: blank. Status: open.
14. Her note to the library: why she is doing it.
15. A margin in the player's own copy: thank you for the letters.
16. What is left inside: one chair, one coat, one person, waiting for a last line.

## The seventh genre
When all six genres reach level 50, "Library stories" appears: all six other rules at 80%, and everyone faster. Its three tales are about the player and the Helper. `LAST_GENRE` in `src/content/genres.ts`.

## The Deep Stacks
Three stories open once floor 10 is cleared: "The Stair That Went On" (clear another floor), "Lost Property" (clear a floor with an empty shelf place) and "The Smaller Library" (clear a floor with a cursed book open). The loose books on floors 5, 10, 15, 20, 25 and 30 are the hymnal, the primer, the atlas of one street, the diary, the hourglass and the book of debts, and then round again. Floor order is `FIRST` in `src/content/floors.ts`.
