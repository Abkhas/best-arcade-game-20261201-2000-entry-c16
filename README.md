# VOID TETHER

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c16/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c16/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

An arcade game for the make.fun bounty **best-arcade-game-20261201-2000**
("Make the best arcade game").

## The game

The comet flies an orbit/gravity slingshot around three planets — VESPER,
ORPHEUS and HALCYON — under the eye of THE VOID KING. Its new trick is the
**TETHER**: press `[T]` to anchor the comet to the nearest planet for 5
seconds. While tethered the multiplier climbs +1/s and the hull drains 1%/s.
Press `[X]` to snap the line: a release within 10° of a planet is a
**PERFECT RELEASE** and pays ×2. `[B]` BURST (10 shards) and `[O]` ORBIT
LOCK (5 shards) are the family's two other priced systems — each its own
layer, each with its own number on screen.

- **Wave 7 of 12 "TETHERED"** — SCORE 71,350 · BEST 74,200 · RUNS 48 ·
  LIVES 2 · SHARDS 61 · HULL 68% · TETHER 3.2s · RELEASE 8° ·
  TETHERS 2/4 · ×15 · BOSS HP 1/6 · 0:39
- Boss: THE VOID KING (HP 1/6). Second threat: FLARES (2 INCOMING, 5s).
- Game over shows the final score and a 7-line ledger that sums exactly
  to 71,350. Press `[R]` for an instant restart.

## How to play

Open `game/index.html` in a desktop browser (or serve the `game/` folder
over HTTP). Arrow keys or WASD to thrust, `[T]` tether, `[X]` release,
`[B]` burst, `[O]` orbit lock, `[R]` restart, `[P]` pause.

## Files

- `game/` — the playable game (static files, no network): `index.html`
  plus `src/` — `config`, `dossier`, `state`, `physics`, `tether`,
  `boss`, `world`, `input`, `render`, `main`, `sim` (one clear job each).
- `screenshots/` — four renders of the game (the first by name is the cover).
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `/output/dossier.json` with the kit's library.
