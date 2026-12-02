[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Dhanzganz/makefun-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Dhanzganz/makefun-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpatch Hollow — a gardening game

A complete, original 2D gardening game that plays offline in a desktop browser
from its own files. No build step, no network requests, no libraries.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Click a bed to plant, water or harvest; press **Space** (or the End
Day button) to sleep and grow the garden overnight.

- **Plant** — pick a seed from the Seed Pouch (keys 1–6), click an empty bed.
- **Water** — the watering can (C) holds 8 waterings; refill at the well.
  Moist soil grows crops faster, and moisture carries between days.
- **Feed** — compost (B) enriches a bed permanently-ish: richer soil grows
  faster and pays more, until a harvest eats some of it.
- **Harvest** — the hand (H) picks ripe crops into the basket; sell them at
  the market stall. Each season has a **star crop** that sells for double
  all season — plant now for cash, or wait for the festival.
- **Seasons** — four seasons of seven days, with a Harvest Festival on day 7
  of each. Rain waters every bed for free; weeds sprout overnight and slow
  growth until pulled. Earn 500 coins in the year to become Master Gardener.

## Layout

- `game/index.html` — the page; `game/styles.css` — page chrome
- `game/src/main.js` — bootstrap, game loop, particles
- `game/src/config.js` — canvas size, layout, tuning, palette
- `game/src/crops.js` — the six crops: schedules, prices, stages
- `game/src/seasons.js` — seasons, calendar, weather, festival rules
- `game/src/state.js` — game state and the seeded RNG
- `game/src/garden.js` — planting, watering, weeding, compost, growth
- `game/src/economy.js` — buying seeds and compost, selling harvests
- `game/src/daycycle.js` — ending a day, overnight report, year rank
- `game/src/plants.js` — procedural plant drawing, crop by crop and stage
- `game/src/render.js` — everything on the canvas, plus hit zones
- `game/src/input.js` — mouse and keyboard, mapped to game actions
- `game/src/audio.js` — tiny WebAudio bleeps, no audio files
- `game/src/shots.js` — screenshot scenes, played with the real rules

## Screenshots

`?shot=cover|plant|harvest|festival` stages a scene by playing the real game
forward from a fresh, seeded game — the same code a player uses.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json`
with `buildDossier` from `vendor/makefun-game.ts` (the kit's copy, unchanged).
