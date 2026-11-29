// Lantern Brawl — keyboard input for two players on one keyboard,
// plus the one-shot press queue the fighter state machine consumes.
// Held keys are read every frame; presses are queued once per keydown
// (with key repeat filtered out) so a tap during another move is not lost.

import { KEYS } from './config.js';

const ATTACK_KEYS = ['jab', 'sweep', 'lantern'];

export class Input {
  constructor() {
    this.held = new Set();
    // One press queue per player: [{ action, at }] in arrival order.
    this.queue = { p1: [], p2: [] };
    this.jumpPressed = { p1: false, p2: false };
    this.anyKey = false;
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  playerFor(code) {
    if (Object.values(KEYS.p1).includes(code)) return 'p1';
    if (Object.values(KEYS.p2).includes(code)) return 'p2';
    return null;
  }

  actionFor(player, code) {
    const map = KEYS[player];
    for (const [action, key] of Object.entries(map)) {
      if (key === code) return action;
    }
    return null;
  }

  onKeyDown(event) {
    const code = event.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
      event.preventDefault();
    }
    this.anyKey = true;
    if (event.repeat) return;
    this.held.add(code);
    const player = this.playerFor(code);
    if (!player) return;
    const action = this.actionFor(player, code);
    if (!action) return;
    if (action === 'jump') {
      this.jumpPressed[player] = true;
    } else if (ATTACK_KEYS.includes(action)) {
      this.queue[player].push({ action, at: performance.now() });
    }
  }

  onKeyUp(event) {
    this.held.delete(event.code);
  }

  isHeld(player, action) {
    return this.held.has(KEYS[player][action]);
  }

  // Movement axis for a player: -1 left, 0 still, +1 right.
  moveAxis(player) {
    const left = this.isHeld(player, 'left') ? 1 : 0;
    const right = this.isHeld(player, 'right') ? 1 : 0;
    return right - left;
  }

  takeJump(player) {
    const pressed = this.jumpPressed[player];
    this.jumpPressed[player] = false;
    return pressed;
  }

  takeAttacks(player) {
    const taken = this.queue[player];
    this.queue[player] = [];
    return taken;
  }

  clearQueues() {
    this.queue.p1.length = 0;
    this.queue.p2.length = 0;
    this.jumpPressed.p1 = false;
    this.jumpPressed.p2 = false;
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }
}
