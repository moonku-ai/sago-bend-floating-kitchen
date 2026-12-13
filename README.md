# sago-bend-floating-kitchen

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/moonku-ai/sago-bend-floating-kitchen/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/moonku-ai/sago-bend-floating-kitchen/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Sago Bend Floating Kitchen** — a complete fishing game on a bright mangrove river.
You run a coral lunch boat: read the order tickets pinned to the kitchen awning,
cast into the mangrove roots, the white sandbar or the deep channel, hook on the
bite, and fight each of the twelve river species on a tension line — hold to reel,
ease off before the line snaps, never let it go slack. Fill the kitchen orders
before sunset for tips, sell the rest of the creel at market, log every species
with its best weight, and spend the coins on rod, line, bait and creel upgrades
in the dockside shop. Weather fronts roll through, shadow fish drift under the
surface, and the whole day is tallied in the evening ledger.

Played with keyboard and mouse in a desktop browser, fully offline from static
files: no libraries, no network requests, all art drawn in canvas code and all
sound synthesised with Web Audio.

Controls: mouse aims · hold + release (or hold Space) casts · click / Space hooks
and reels · 1/2/3 change spot · B shop · L catch log · P pause · M mute.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand the entry in (copies `game/` and `screenshots/` to the output directory and
writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Staged screenshot scenes: `?shot=cover`, `?shot=bite`, `?shot=shop`,
`?shot=ledger` (add `&seed=N` for a deterministic river).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
