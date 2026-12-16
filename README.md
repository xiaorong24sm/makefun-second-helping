# SECOND HELPING

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xiaorong24sm/makefun-second-helping/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xiaorong24sm/makefun-second-helping/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**The chef swapped it. Catch it before the critic tastes.**

A spot-the-difference game about twin plated dishes. Two servings of the same
course sit side by side, but the chef secretly swapped ingredients on the
right-hand plate. Click a swap on either plate to ring it and name it —
`MISSING BASIL`, `EXTRA OLIVE`, `SAUCE SWOOSH FLIPPED`. Click wrong and the
critic takes a bite: the bite meter drains, and in timed modes you also lose
8 seconds. The steam rises identically over both plates and is **not** a swap —
clicking it costs a bite too. Spare the steam.

Built for the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

## How to play

- **Click / tap** a difference on either plate. Found swaps get a ring, a
  check badge and a label chip on both plates.
- **Wrong click** = the critic takes a bite (5 bites and the plate is sent
  back), your combo streak resets, and timed modes lose 8 seconds.
- **Hint** costs 150 points and pulses a ring around one unfound swap.
- **Combo**: consecutive finds build a streak; every 3 streak steps raise the
  score multiplier up to x4. Each find pays 100 x multiplier.
- **Keys**: `H` hint, `P` pause, `R` restart course, `Esc` back to menu.

## Modes

- **Lunch Rush** — timed courses (45s + 9s per swap), bites also count.
- **Critic's Table** — no clock; five bites and the critic sends it back.
- **Banquet** — all 36 courses in order with one running score.

## Content

- **36 courses** in **6 menus** — Orchard, Bakery, Grill, Garden, Cheese
  Room, Dessert Cart — each with its own tablecloth, palette, dish
  components and serving temperature.
- **222 swaps** in total, 5–8 per course, across **12 swap kinds**: missing
  ingredient, extra ingredient, recolored, resized, moved, turned, count
  change, sauce direction, table card text, utensil sides, garnish shape,
  and temperature tag. Courses are generated from fixed seeds, so every
  course is the same dish every time you sit down to it.
- **108 recipe cards** to collect: 3 stamps per course — Clean Plate (zero
  wrong clicks), No Hints, and Critic Fooled (combo streak of 4+).
- A **course atlas** (6 menus x 6 courses with stamps and progress bars) and
  a **swap codex** (all 12 kinds with before/after icons and mastery bars).
- Progress, stamps, unlocks and mastery are saved in `localStorage`.

## Running it

The game is static files under `game/` with no build step and no network
requests: serve the folder with any static HTTP server (or open
`game/index.html` in desktop Chrome) and play. All art is procedural canvas
drawing and all sounds are WebAudio synthesis — there are no image, font or
audio files.

`main.ts` is the entry program: it copies `game/` and `screenshots/` into
`$MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json` using
`buildDossier` from `vendor/makefun-game.ts`.

Screenshot staging: `game/index.html?shot=cover|atlas|codex|settlement`
renders the four staged states used for `screenshots/`.

## License

MIT — see `LICENSE`.
