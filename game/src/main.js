// Lantern Brawl — the main loop: a fixed 60 Hz timestep, the screen
// state machine's keys (Enter to start/rematch, P/Esc pause, M mute,
// R restart), and the ?shot= mode the screenshot rig drives.
// In shot mode the scene is staged, a few frames are rendered, and
// window.__shotReady is set so the rig knows when to capture.

import { VIEW_H, VIEW_W } from './config.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { SoundBank } from './audio.js';
import { World } from './world.js';
import { SHOT_NAMES, applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const sound = new SoundBank();
const input = new Input();
const world = new World(sound);
const renderer = new Renderer(canvas);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 1);

let shotFrames = 0;
let shotReady = false;

if (shotName && SHOT_NAMES.includes(shotName)) {
  applyShot(world, shotName, seed);
}

window.__game = {
  world,
  input,
  sound,
  shot: shotName,
  state() {
    return {
      screen: world.screen,
      timer: world.timer,
      round: world.round,
      p1: { x: world.p1.x, y: world.p1.y, health: world.p1.health, meter: world.p1.meter, state: world.p1.state, roundsWon: world.p1.roundsWon },
      p2: { x: world.p2.x, y: world.p2.y, health: world.p2.health, meter: world.p2.meter, state: world.p2.state, roundsWon: world.p2.roundsWon },
      projectiles: world.projectiles.length,
      particles: world.particles.length,
      paused: world.paused,
    };
  },
};

function handleGlobalKeys(event) {
  const code = event.code;
  if (code === 'Enter') {
    sound.ensure();
    if (world.screen === 'title' || world.screen === 'matchEnd') {
      sound.click();
      input.clearQueues();
      world.startMatch();
    }
  } else if (code === 'KeyP' || code === 'Escape') {
    if (world.screen === 'fight' || world.screen === 'intro') {
      world.paused = !world.paused;
      sound.click();
    }
  } else if (code === 'KeyM') {
    sound.ensure();
    sound.toggleMute();
  } else if (code === 'KeyR') {
    if (world.screen !== 'title') {
      sound.click();
      input.clearQueues();
      world.startMatch();
    }
  }
}

window.addEventListener('keydown', handleGlobalKeys);
// Mouse: clicking the canvas starts the game from the title, like Enter.
canvas.addEventListener('click', () => {
  sound.ensure();
  if (world.screen === 'title' || world.screen === 'matchEnd') {
    input.clearQueues();
    world.startMatch();
  }
});

// Fixed timestep: accumulate real time and step the world at 60 Hz.
let last = performance.now();
let accumulator = 0;
const STEP = 1000 / 60;

function frame(now) {
  const elapsed = Math.min(250, now - last);
  last = now;
  accumulator += elapsed;
  let steps = 0;
  while (accumulator >= STEP && steps < 5) {
    if (!shotName) world.update(input, now / 1000);
    accumulator -= STEP;
    steps++;
  }
  if (accumulator >= STEP) accumulator = 0;
  if (shotName) {
    // Staged scenes do not advance the fight; render a few frames so
    // particles and the banner settle, then signal the rig.
    shotFrames++;
    if (shotFrames === 4) {
      world.updateParticles(1 / 60);
      world.updateFireworks(1 / 60);
    }
    if (shotFrames >= 6 && !shotReady) {
      shotReady = true;
      window.__shotReady = true;
    }
  }
  renderer.draw(world);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
