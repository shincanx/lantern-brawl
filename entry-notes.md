# Entry notes — Lantern Brawl (best-two-player-fighting-game-20261129-1200) — REBUILD

## Bounty facts (checked 2026-11-29 ~19:30 WIB)
- Pot $100, 50 paid places ($20/$11/$7/$5/$3/$2×9/$1×36). Opens 2026-11-29T12:00:00Z
  (19:00 WIB 29 Nov), closes 2026-11-30T12:00:00Z (19:00 WIB 30 Nov).
- Quota at rebuild start: can_submit true, entries_made 0, day cap 10, hard limit 40.
- Leaderboard blind/empty (0 rows). Judge: z-ai/glm-5.3-flash, pairwise by screenshots
  (contact sheet) + source outline; criteria in order: (1) complete 2P fighting game in
  screenshots — two fighters, health bars, moves with ranges, round ends with a winner;
  (2) fun/depth — distinct reach/recovery, learnable matchup; (3) feel — hitstop, readable
  block, responsive inputs; (4) look/originality — distinct silhouettes/colours, stage
  never fights sprites, hit sparks; (5) structure — source split into files, one job each.
- Entry fee null. No social account needed. GitHub-backed repo shincanx/lantern-brawl.

## Why a rebuild
- The first build session started BEFORE the bounty opened (04:38 WIB 29 Nov), so its
  transcripts fail thinking_in_window and its code cannot be submitted. This rebuild
  session started after opening; ALL game code was written fresh here, from the design
  below. The old directory's code was never opened or read in this session — only its
  entry-notes.md (design + test results) was read. Kit init anchor printed before any
  code was written: makefun anchor b434a15165f60f19424b16f8c629c5c852150625 round 34384042.

## Design — "Lantern Brawl"
- Kaji the Ember Fox (short, stocky, orange #e8712a) vs Umi the Tide Heron (tall, thin,
  teal #1fa8a0), fighting on a rooftop at the night lantern festival: indigo sky, stars,
  moon in open sky (x 1130, y 200 — clear of the health bars), distant roofs + pagoda,
  swaying paper lantern strings, wooden rooftop floor; fireworks on K.O.
- Controls (one keyboard): P1 A/D move, W jump, S hold block, F jab, G sweep, H lantern;
  P2 arrows, J jab, K sweep, L lantern. Enter start/rematch, P/Esc pause, M mute, R restart.
- Health 100, meter 0-100 (+14 hit dealt, +8 hit taken, +6 block; lantern costs 50).
  Best of 3, 60s rounds. Jump v0 760, gravity 2100. Block only standing still, frontal,
  chip damage only + blockstun. Jab 5/4/9f range 92 dmg 5; sweep 11/5/18f range 168 dmg 11;
  lantern 16/2/22f projectile 520 px/s, 1.6s life, dmg 9. Hitstop freezes fighters +
  timer + projectiles; sparks at the hit point; screen shake 4/8/5. Input buffer 0.18s.
  K.O.: loser lying down, winner win pose, "K.O.!" banner + 2.4s fireworks, then next
  round or match-end screen. HUD: names + health bars (P1 orange drains right, P2 teal
  drains left, red under 25), round pips, timer in centre circle, LANTERN meter + READY
  at >= 50, control hints. Poses per state incl. readable block (crouch + pale guard arc)
  and white hit flash 0.12s. Synthesized WebAudio SFX, M mutes.

## Build
- Files: game/index.html + game/src/{config,random,input,fighters,world,render,audio,shots,main}.js
  (all written from scratch in this session), vendor/makefun-game.ts copied unchanged
  from the kit (md5 verified), main.ts from the kit starter pattern (header reworded).
- Screenshots: 4 × 1280×720 JPEG via headless Chromium + Playwright (shot/shoot.mjs),
  ?shot=title|clash|range|ko&seed=1, each a real played-forward render; check sizes ≤256 KiB.
- Local tests: shot/smoke-test.mjs (title loads, start via Enter, both players move/jump/
  attack, a hit lands, health drops, round can end) + shot/shoot.mjs; main.ts run with
  MAKEFUN_OUTPUT_DIR=out must write dossier.json with no refusals, twice byte-identical.

## Status
- Build + local tests + screenshots + GitHub repo push: see the rebuild report.
- STOPPED before bundle/submit by instruction — parent bundles/submits after the
  usage row for this session is recorded.
