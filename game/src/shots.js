// Lantern Brawl — deterministic screenshot scenes for ?shot=.
// Each scene sets the world to a fixed, readable state and then lets
// the normal render path draw it, so every screenshot is a real render
// of the game's own code. Scenes: title, clash, range, ko.

import { GROUND_Y, VIEW_W } from './config.js';
import { makeRng } from './random.js';

export const SHOT_NAMES = ['title', 'clash', 'range', 'ko'];

export function applyShot(world, name, seed) {
  world.seed = seed || 1;
  const rng = makeRng((seed || 1) * 1000 + 7);
  world.screen = 'fight';
  world.screenTime = 0;
  world.banner = null;
  world.paused = false;
  world.projectiles.length = 0;
  world.particles.length = 0;
  world.fireworks.length = 0;

  if (name === 'title') {
    world.screen = 'title';
    world.p1.reset(300);
    world.p2.reset(980);
    world.p1.state = 'idle';
    world.p2.state = 'idle';
    world.p1.facing = 1;
    world.p2.facing = -1;
    world.time = 1.2;
    return;
  }

  if (name === 'clash') {
    // Mid-fight: both healths down, Kaji's jab has just connected and
    // Umi is reeling — the white hit flash has already passed
    // (hitFlash 0) so the fighters read clearly, with sparks in the air.
    world.round = 1;
    world.timer = 41;
    world.p1.reset(540);
    world.p2.reset(720);
    world.p1.health = 71;
    world.p2.health = 62;
    world.p1.meter = 34;
    world.p2.meter = 28;
    world.p1.state = 'jab';
    world.p1.stateFrames = 8;
    world.p1.move = 'jab';
    world.p1.facing = 1;
    world.p2.state = 'hit';
    world.p2.stateFrames = 6;
    world.p2.hitstunFrames = 12;
    world.p2.hitFlash = 0;
    world.p2.facing = -1;
    world.p2.vx = 120;
    world.burst(648, GROUND_Y - 62, 18, '#ffd94a');
    world.burst(648, GROUND_Y - 62, 7, '#fff6d8');
    for (const p of world.particles) { p.life = 0.35 + rng() * 0.1; p.size *= 1.6; }
    return;
  }

  if (name === 'range') {
    // Umi's long sweep fully extended while Kaji's lantern flies —
    // the reach difference, and a READY meter, all in one frame.
    world.round = 2;
    world.timer = 33;
    world.p1.roundsWon = 1;
    world.p1.reset(430);
    world.p2.reset(760);
    world.p1.health = 84;
    world.p2.health = 57;
    world.p1.meter = 62;
    world.p2.meter = 18;
    world.p1.state = 'lantern';
    world.p1.stateFrames = 20;
    world.p1.move = 'lantern';
    world.p1.facing = 1;
    world.p2.state = 'sweep';
    world.p2.stateFrames = 13;
    world.p2.move = 'sweep';
    world.p2.facing = -1;
    world.projectiles.push({
      owner: world.p1,
      x: 560, y: GROUND_Y - 64,
      vx: 520, life: 1.2, r: 16,
    });
    return;
  }

  if (name === 'ko') {
    // Round over: K.O. banner, winner in win pose, loser lying flat
    // still inside the frame near the centre, fireworks overhead,
    // winner's health dented and a round pip lit.
    world.round = 1;
    world.timer = 12;
    world.p1.roundsWon = 1;
    world.p1.reset(560);
    world.p2.reset(700);
    world.p1.health = 64;
    world.p2.health = 0;
    world.p1.meter = 40;
    world.p2.meter = 12;
    world.p1.enterWin();
    world.p2.enterKo();
    world.p1.facing = 1;
    world.p2.facing = -1;
    world.screen = 'roundEnd';
    world.screenTime = 0.6;
    world.banner = { text: 'K.O.!', sub: 'KAJI takes the round', t: 0.4 };
    world.winner = null;
    world.roundWinner = world.p1;
    world.fireworks = [
      {
        x: 330, y: 150, t: 0.5, delay: 0,
        color: '#ffd94a',
        parts: Array.from({ length: 26 }, (_, i) => ({
          a: (i / 26) * Math.PI * 2, s: 90 + (i % 5) * 26, life: 1.1,
        })),
      },
      {
        x: 950, y: 120, t: 0.35, delay: 0,
        color: '#6fe3d8',
        parts: Array.from({ length: 26 }, (_, i) => ({
          a: (i / 26) * Math.PI * 2 + 0.3, s: 80 + (i % 4) * 30, life: 1.0,
        })),
      },
      {
        x: 640, y: 210, t: 0.2, delay: 0,
        color: '#ff7a5c',
        parts: Array.from({ length: 22 }, (_, i) => ({
          a: (i / 22) * Math.PI * 2 + 0.6, s: 70 + (i % 3) * 34, life: 0.9,
        })),
      },
    ];
    return;
  }

  // Unknown shot name: fall back to the title.
  applyShot(world, 'title', seed);
}
