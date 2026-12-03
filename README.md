# Compoundry

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tukangfitnah/compoundry-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tukangfitnah/compoundry-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A complete, original word game built for make.fun's [Build a Word Game People Want to Play bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100). Forge compound words from roots: SUN + LIGHT = SUNLIGHT, FIRE + FLY = FIREFLY. Complete the 12-word Lexicon in 3 tiers before your sparks or the daylight run out.

<sub>Entered on [make.fun](https://make.fun/?ref=tukangfitnah&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

## The wordplay

Most word games test how words are **spelled**. Compoundry tests whether you know which words the language actually **allows**. Every word in the Lexicon is a compound — two roots joined into one real word — but most pairs of the 16 roots are *not* words. SEA + LIGHT fizzles. SEA + STAR makes SEASTAR. The game is the hunt: which pairs does English bless, and which does it refuse?

## How to play

Serve `game/` with any static server and play in a desktop browser. No network requests, no build step. (Opening `game/index.html` directly from `file://` does not work — Chrome blocks ES modules over `file://` due to CORS.)

```
node serve.ts   # then open http://localhost:8080
```

- **Forge:** click two roots in the pantry (or press their hotkeys 1–0, Q–Y). The forge tries the pair at once.
- **Hint:** H — reveals the first root of a word you have not found (3 hints per game).
- **Restart:** R · **Mute:** M · **Clear:** C · **Start:** Enter / click.
- **Win:** forge all 12 target words — 4 per tier — before dusk (5:00) or before the sparks run out.
- **Score:** 100 pts per target word (+25 per streak step), +150 and +3 sparks for completing a tier, +50 for each of the 18 bonus words (SUNSET, MOONSET, RAINFALL, SNOWFALL, WINDFALL…), and +2 per second of daylight left when you win. A forge costs 1 spark; a success refunds 2.

## The systems

- **The Lexicon, in 3 visible tiers:** First Light, Wild Things, Master Forge — each tier shows its 4 words as they are found, with a progress bar for the whole 12.
- **Sparks economy:** 24 sparks to start; every attempt costs 1, every success refunds 2, tier completions pay +3. Guessing wildly runs the forge cold.
- **Daylight timer:** 5 minutes, shown as a sun clock in the top bar; the time left converts into bonus points on a win.
- **Streaks:** consecutive successes pay +25 more each step; one fizzle resets the chain.
- **Forge log:** every attempt, success, fizzle, hint and tier completion is logged in plain language, with the definition of each word you forge.
- **Feel:** ember-drift background, crucible flash on every forge, synthesized WebAudio chimes (forge arpeggio, fizzle buzz, tier fanfare, win/lose themes) — all synthesized, zero audio files.
- **Records that survive:** best score and best word count are saved locally and shown on the title screen.

## Determinism & screenshots

`?seed=N` fixes the pantry order and the hint order. `?shot=title|howto|play|win&seed=1` stages a scene from the real rules (the play and win shots forge real words through the same code path a player uses) and freezes it, so screenshots are reproducible from the same seed in the same environment: the same seed always gives the same frame.

## Files

- `game/` — the playable game (static files: `index.html` + `src/*.js`, no dependencies)
- `screenshots/` — 4 real renders of the game's own code (1280×480 JPEG)
- `shots.json` — the 4 screenshot queries (`?shot=title|howto|play|win&seed=1`) in file order
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` and writes `dossier.json` with the vendored make.fun library. Delete `out/` first if a previous run left one behind — main.ts copies into it without cleaning it, so a stale `out/` would ship old files.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged
- `serve.ts` — tiny static server for local play
