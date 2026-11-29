// Lantern Brawl — one fighter: position, velocity, health, meter and
// the state machine (idle, walk, jump, block, jab, sweep, lantern, hit,
// blockstun, ko, win). Attacks run on frame counts at 60 Hz; an attack
// only lands once, during its active frames, against the opponent's
// hurtbox. Presses made while busy are buffered for 0.18 s.

import {
  BUFFER_SECONDS, GRAVITY, GROUND_Y, HIT_FLASH_SECONDS,
  LANTERN_COST, MOVES, VIEW_W,
} from './config.js';

export const FRAME = 1 / 60;

export class Fighter {
  constructor(def, slot) {
    this.def = def;
    this.slot = slot; // 'p1' | 'p2'
    this.roundsWon = 0;
    this.reset(def.startX);
  }

  reset(x) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.def.facing;
    this.state = 'idle';
    this.stateFrames = 0;
    this.health = 100;
    this.meter = 0;
    // roundsWon is match state, not round state: startMatch zeroes it,
    // and reset (called each round) must leave it alone.
    this.move = null;
    this.moveHasHit = false;
    this.hitFlash = 0;
    this.buffered = null; // { action, until }
    this.walkPhase = 0;
    this.koLaid = false;
  }

  get width() { return this.def.width; }
  get height() { return this.def.height; }
  get onGround() { return this.y >= GROUND_Y; }
  get busy() {
    return ['jab', 'sweep', 'lantern', 'hit', 'blockstun', 'ko', 'win'].includes(this.state);
  }

  hurtbox() {
    const crouch = this.state === 'block' || this.state === 'sweep';
    const h = crouch ? this.height * 0.62 : this.height;
    return {
      x: this.x - this.width / 2,
      y: this.y - h,
      w: this.width,
      h,
    };
  }

  // The striking limb's reach box, only while the move is active.
  attackBox() {
    if (!this.move) return null;
    const def = MOVES[this.move];
    const f = this.stateFrames;
    if (f < def.startup || f >= def.startup + def.active) return null;
    const reach = def.range;
    const h = this.move === 'sweep' ? 34 : 30;
    const y = this.move === 'sweep' ? this.y - 34 : this.y - this.height * 0.62;
    return {
      x: this.facing > 0 ? this.x + this.width / 2 - 6 : this.x - this.width / 2 + 6 - reach,
      y, w: reach, h,
    };
  }

  face(opponent) {
    if (this.state === 'ko' || this.state === 'win') return;
    this.facing = opponent.x >= this.x ? 1 : -1;
  }

  startMove(action) {
    const def = MOVES[action];
    if (!def) return false;
    if (action === 'lantern' && this.meter < LANTERN_COST) return false;
    if (action === 'lantern') this.meter -= LANTERN_COST;
    this.move = action;
    this.moveHasHit = false;
    this.state = action;
    this.stateFrames = 0;
    this.vx = 0;
    return true;
  }

  takeHit(moveDef, blocked) {
    if (blocked) {
      this.health = Math.max(0, this.health - moveDef.chip);
      this.state = 'blockstun';
      this.stateFrames = 0;
      this.blockstunFrames = moveDef.blockstun;
      this.hitFlash = 0;
    } else {
      this.health = Math.max(0, this.health - moveDef.damage);
      this.state = 'hit';
      this.stateFrames = 0;
      this.hitstunFrames = moveDef.hitstun;
      this.hitFlash = HIT_FLASH_SECONDS;
      this.vx = 0;
    }
  }

  buffer(action, nowSeconds) {
    this.buffered = { action, until: nowSeconds + BUFFER_SECONDS };
  }

  update(dt, input, opponent, nowSeconds) {
    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.state === 'ko' || this.state === 'win') {
      this.stateFrames++;
      return;
    }

    // Buffered attack fires the moment the fighter is free again.
    if (this.buffered && nowSeconds > this.buffered.until) this.buffered = null;
    if (!this.busy && this.buffered) {
      const action = this.buffered.action;
      this.buffered = null;
      if (this.startMove(action)) return;
    }

    const attacks = input.takeAttacks(this.slot);
    for (const press of attacks) {
      if (this.busy) { this.buffer(press.action, nowSeconds); break; }
      if (this.startMove(press.action)) break;
    }

    switch (this.state) {
      case 'idle':
      case 'walk': {
        this.face(opponent);
        const axis = input.moveAxis(this.slot);
        const blocking = input.isHeld(this.slot, 'block') && this.onGround;
        if (blocking && axis === 0) {
          this.state = 'block';
          this.stateFrames = 0;
          this.vx = 0;
          break;
        }
        if (input.takeJump(this.slot) && this.onGround) {
          this.vy = -this.def.jumpSpeed;
          this.state = 'jump';
          this.stateFrames = 0;
          break;
        }
        if (axis !== 0) {
          this.state = 'walk';
          this.walkPhase += dt * 11;
          this.vx = axis * this.def.walkSpeed;
          // Never walk through the opponent: keep a body gap.
          const nextX = this.x + this.vx * dt;
          const gap = (this.width + opponent.width) / 2 + 4;
          if (Math.abs(nextX - opponent.x) < gap && this.onGround && opponent.onGround) {
            this.vx = 0;
          } else {
            this.x = nextX;
          }
        } else {
          this.state = 'idle';
          this.vx = 0;
        }
        this.stateFrames++;
        break;
      }
      case 'jump': {
        const axis = input.moveAxis(this.slot);
        this.x += axis * this.def.walkSpeed * 0.55 * dt;
        this.vy += GRAVITY * dt;
        this.y += this.vy * dt;
        if (this.y >= GROUND_Y) {
          this.y = GROUND_Y;
          this.vy = 0;
          this.state = 'idle';
          this.stateFrames = 0;
        } else {
          this.stateFrames++;
        }
        break;
      }
      case 'block': {
        this.vx = 0;
        const stillBlocking = input.isHeld(this.slot, 'block') && this.onGround;
        const axis = input.moveAxis(this.slot);
        if (!stillBlocking || axis !== 0) {
          this.state = 'idle';
          this.stateFrames = 0;
        } else {
          this.stateFrames++;
        }
        break;
      }
      case 'jab':
      case 'sweep':
      case 'lantern': {
        const def = MOVES[this.move];
        this.stateFrames++;
        const total = def.startup + def.active + def.recovery;
        if (this.stateFrames >= total) {
          this.move = null;
          this.state = 'idle';
          this.stateFrames = 0;
        }
        break;
      }
      case 'hit': {
        this.stateFrames++;
        this.x += this.vx * dt;
        this.vx *= 0.86;
        if (this.stateFrames >= (this.hitstunFrames || 12)) {
          this.state = 'idle';
          this.stateFrames = 0;
          this.vx = 0;
        }
        break;
      }
      case 'blockstun': {
        this.stateFrames++;
        this.x += this.vx * dt;
        this.vx *= 0.86;
        if (this.stateFrames >= (this.blockstunFrames || 8)) {
          this.state = 'idle';
          this.stateFrames = 0;
          this.vx = 0;
        }
        break;
      }
      default:
        this.stateFrames++;
        break;
    }

    // Stay on the stage.
    const half = this.width / 2;
    this.x = Math.max(half + 24, Math.min(VIEW_W - half - 24, this.x));
  }

  enterKo() {
    this.state = 'ko';
    this.stateFrames = 0;
    this.move = null;
    this.koLaid = true;
    this.vx = 0;
    this.vy = 0;
  }

  enterWin() {
    this.state = 'win';
    this.stateFrames = 0;
    this.move = null;
    this.vx = 0;
    this.vy = 0;
  }
}
