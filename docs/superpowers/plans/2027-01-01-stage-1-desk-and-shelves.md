# Stage 1: Desk and Shelves, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** A playable first stage: write, burn, keep endings, bind pairs, and always see four goals.

**Architecture:** `src/core` is a pure rules engine (no DOM, no clock, no randomness) used by the game, time away and the simulator. `src/content` is data. `src/ui` draws state and calls core actions. `src/sim` plays the core with scripted players.

**Tech stack:** TypeScript, Vite, Vitest, break_infinity.js, Playwright (preinstalled), self-hosted fonts.

**Spec:** `SPEC.md`

## Global constraints
- Every rule is a list of small pieces `{kind, ...numbers}` scaled by one strength. Editions raise it, ordinary binding multiplies it by 0.6.
- IDs are permanent. Unknown saved fields and IDs are kept.
- The save holds sections for all tabs from version 1.
- Away time: 50% for 8 h, 25% to 24 h, 10% after that. A negative clock change adds nothing.
- No spoilers outside `docs/SPOILERS.md`.

## Design decisions made here
- Words, pages and books are running totals. Lower stages feed higher ones (5 letters a word, 60 words a page) and each helper adds directly to its own stage.
- General bonuses apply to helpers and presses only, never to what flows in from below, so they don't compound four times.
- `advance(state, seconds)` steps from event to event, so one large step matches many small ones.
- While the shelf is being arranged the library is paused. Time away during that is banked and spent when the new library starts.
- A new edition needs a library of a minimum size, so tiny burns can't be farmed for editions.

## Review focus
1. Closing the game while arranging the shelf: nothing is lost, and away time is banked.
2. Importing rubbish or a half-copied code: a clear message, current game untouched.
3. Both Moth and One Kind rules left over from a previous library: the new library is never stuck with no move.
4. Holding the button while the tab loses focus: pressing stops.
5. A month away with a strong shelf: finite numbers, and loads in under a second.

## Tasks
- [ ] **1. Engine, numbers, saves, away time.** `src/core/{num,types,state,engine,rules,save}.ts`. Tests: `tests/engine.test.ts`, `tests/save.test.ts`: pressing 5 times gives 1 word; coarse and fine time agree within 2%; save round trip is identical; damaged save falls back to a backup; unknown fields survive; version 0 sample upgrades; month away is finite and fast.
- [ ] **2. Desk.** Helpers, candle purposes, reveals. Tests: each candle position beats the others at its own purpose.
- [ ] **3. Burn and Shelves.** `src/core/shelves.ts`, `src/content/{endings,tree}.ts`. Tests: one test per ending for earning it and one for what its rule does; Scorched Pile; editions; refunds only at a burn.
- [ ] **4. Binding.** `src/content/pairs.ts`. Tests: one per special pair; ordinary pairs at 60%; unbinding returns both; bound volumes can't be bound.
- [ ] **5. Next up.** `src/core/goals.ts`. Tests: every size has a goal from first purchase on; pins persist until done.
- [ ] **6. Interface, stories, clues, fire, sound.** `src/ui/*`, `index.html`. Browser test `e2e/play.cjs` at phone and computer sizes.
- [ ] **7. Simulator and tuning.** `src/sim/*`, `npm run sim`. Casual and active, three skill levels, days 1-4; every pair, then a search for the strongest shelves.
- [ ] **8. Test panel and publishing workflow.** `?test` uses its own save. Stop for playtest.
