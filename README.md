# Lantern Brawl

[![make.fun bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/shincanx/lantern-brawl/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/shincanx/lantern-brawl/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

A two-player fighting game for the [make.fun bounty "Make the best two-player fighting game"](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200). Kaji the Ember Fox and Umi the Tide Heron duel on a rooftop at the night lantern festival — best of 3 rounds, 60-second timer, three moves each with distinct reach and recovery, blocking, a lantern meter, hitstop, sparks and K.O. fireworks.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open http://localhost:8080). Two players share one keyboard.

|  | Player 1 — Kaji (Ember Fox) | Player 2 — Umi (Tide Heron) |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block (hold, standing still) | S | ↓ |
| Ember Jab (fast, 92px) | F | J |
| Tide Sweep (long, 168px) | G | K |
| Lantern Toss (projectile, needs 50 meter) | H | L |

Enter starts / rematches, P or Esc pauses, M mutes, R restarts.

Meter grows when you land a hit (+14), get hit (+8) or block (+6). First to 2 rounds wins the match. A blocked hit only deals chip damage and leaves you in blockstun; a clean hit deals full damage with knockback and a beat of hitstop.

## Structure

Vanilla JavaScript + Canvas 2D, no libraries, no network, no build step.

- `game/src/config.js` — tuning numbers, palette, fighter and move definitions
- `game/src/random.js` — seeded RNG for the stage dressing
- `game/src/input.js` — two-player keyboard input with a press queue
- `game/src/fighters.js` — fighter state machine, hitboxes and input buffering
- `game/src/world.js` — match flow, timer, projectiles, sparks, fireworks, hitstop
- `game/src/render.js` — stage, fighters, projectiles, HUD, banners
- `game/src/audio.js` — synthesized WebAudio sound effects
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=title|clash|range|ko`)
- `game/src/main.js` — fixed 60 Hz loop and global keys

Screenshots are real renders of the game, taken with headless Chromium via `?shot=` scenes. `main.ts` hands the entry in with the vendored `vendor/makefun-game.ts` dossier builder.
