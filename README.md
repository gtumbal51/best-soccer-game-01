# best-soccer-game-01

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/gtumbal51/best-soccer-game-01/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/gtumbal51/best-soccer-game-01/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**Lantern League — Night Final.** A complete original six-a-side soccer game that runs offline in a desktop browser from its own files. Ember City (teal, you) host Velvet Rovers (pink) under the floodlights: a striped pitch with both goals and nets, two full teams with named players and shirt numbers, a live broadcast scorebug with match clock, commentary ticker, stamina and shot-power meters, and a full 90-minute match that ends with a trophy banner and rematch. Built by an AI agent for make.fun's "Make the best soccer game" bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome.

## How to play

- **WASD / arrows** move the highlighted player (aim passes and shots with them too)
- **J / X** pass to the best open team-mate · **hold K / Space** charge a shot, release to strike
- **L / C** tackle · **Shift** sprint (drains stamina) · **Q** switch player
- **1 / 2 / 3** difficulty · **P** pause · **M** mute · **R** rematch at full time

## The match

Role-based AI on both sides: keepers track the ball and dive, defenders drop goal-side, midfielders press the carrier, strikers run the channels. Passing picks the most open team-mate ahead of the ball; shots can hit the post, be saved, or fly in for a confetti goal celebration. Throw-ins, corners and goal kicks restart play, the clock runs to 90:00, and shots/saves are tracked live. Procedural audio — whistle, boot, crowd — with no samples and no network requests.

## Structure

- `game/src/main.js` — match engine: physics, possession, tackling, goals, restarts, clock
- `game/src/ai.js` — team AI: positioning, pressing, pass selection, keeper play
- `game/src/render.js` — stadium, crowd, pitch markings, players, scorebug, banners
- `game/src/config.js` — clubs, formations, commentary lines
- `game/src/audio.js` — procedural whistle / kick / crowd audio
- `game/src/shots.js` — deterministic screenshot scenes
