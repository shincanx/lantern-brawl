// Lantern Brawl — the match: screens (title / intro / fight / round end /
// match end), the round timer, best-of-3 rounds, lantern projectiles,
// hit sparks, K.O. fireworks, hitstop and screen shake, and the hit
// resolution that turns an attack box overlapping a hurtbox into
// damage, meter, knockback and a frozen beat of hitstop.

import {
  FIGHTERS, GROUND_Y, HIT_FLASH_SECONDS, LANTERN_COST,
  METER_GAIN, MOVES, PROJECTILE_LIFE, PROJECTILE_RADIUS,
  PROJECTILE_SPEED, ROUNDS_TO_WIN, ROUND_TIME, VIEW_W,
} from './config.js';
import { Fighter, FRAME } from './fighters.js';
import { makeRng, range } from './random.js';

export const SCREENS = ['title', 'intro', 'fight', 'roundEnd', 'matchEnd'];

export class World {
  constructor(sound) {
    this.sound = sound;
    this.rng = makeRng(20261129);
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: this.rng() * VIEW_W, y: this.rng() * 300,
        r: 0.6 + this.rng() * 1.5, tw: this.rng() * Math.PI * 2,
      });
    }
    this.lanterns = [];
    for (let i = 0; i < 7; i++) {
      this.lanterns.push({
        x: 120 + i * 170 + this.rng() * 40, y: 300 + this.rng() * 60,
        phase: this.rng() * Math.PI * 2, red: this.rng() > 0.5,
      });
    }
    this.fighters = [
      new Fighter(FIGHTERS[0], 'p1'),
      new Fighter(FIGHTERS[1], 'p2'),
    ];
    this.screen = 'title';
    this.screenTime = 0;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.timerAccum = 0;
    this.hitstopFrames = 0;
    this.shake = 0;
    this.shakeMax = 0;
    this.projectiles = [];
    this.particles = [];
    this.fireworks = [];
    this.banner = null; // { text, sub, t }
    this.time = 0;
    this.paused = false;
    this.winner = null;
    this.roundWinner = null;
    this.introStep = 0;
    this.seed = 1;
  }

  get p1() { return this.fighters[0]; }
  get p2() { return this.fighters[1]; }

  startMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.winner = null;
    this.startRound();
  }

  startRound() {
    this.p1.reset(FIGHTERS[0].startX);
    this.p2.reset(FIGHTERS[1].startX);
    this.projectiles.length = 0;
    this.particles.length = 0;
    this.fireworks.length = 0;
    this.timer = ROUND_TIME;
    this.timerAccum = 0;
    this.hitstopFrames = 0;
    this.shake = 0;
    this.banner = { text: `ROUND ${this.round}`, sub: 'First to 2 rounds', t: 0 };
    this.screen = 'intro';
    this.screenTime = 0;
    this.introStep = 0;
    this.roundWinner = null;
  }

  // Fixed-step update, called at 60 Hz from main.js.
  update(input, nowSeconds) {
    this.time += FRAME;
    if (this.paused) return;
    if (this.screen === 'title' || this.screen === 'matchEnd') {
      this.updateParticles(FRAME);
      this.updateFireworks(FRAME);
      return;
    }
    if (this.screen === 'intro') {
      this.screenTime += FRAME;
      this.updateParticles(FRAME);
      if (this.screenTime > 0.55 && this.introStep === 0) {
        this.banner = { text: 'FIGHT!', sub: '', t: 0 };
        this.introStep = 1;
        this.sound.roundStart();
      }
      if (this.screenTime > 1.25) {
        this.screen = 'fight';
        this.screenTime = 0;
        this.banner = null;
      }
      return;
    }
    if (this.screen === 'roundEnd') {
      this.screenTime += FRAME;
      this.updateParticles(FRAME);
      this.updateFireworks(FRAME);
      if (this.banner) this.banner.t += FRAME;
      if (this.screenTime > 2.4) {
        if (this.winner) {
          this.screen = 'matchEnd';
          this.screenTime = 0;
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }

    // Fight screen.
    if (this.hitstopFrames > 0) {
      this.hitstopFrames--;
      this.updateParticles(FRAME);
      if (this.banner) this.banner.t += FRAME;
      return;
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - FRAME * 26);

    // Timer ticks in whole seconds, only while fighting.
    this.timerAccum += FRAME;
    if (this.timerAccum >= 1) {
      this.timerAccum -= 1;
      this.timer = Math.max(0, this.timer - 1);
      if (this.timer === 0) {
        this.endRoundByTime();
        return;
      }
    }

    for (const f of this.fighters) f.face(f === this.p1 ? this.p2 : this.p1);
    this.p1.update(FRAME, input, this.p2, nowSeconds);
    this.p2.update(FRAME, input, this.p1, nowSeconds);

    this.spawnLanterns();
    this.updateProjectiles();
    this.resolveHits();
    this.updateParticles(FRAME);
    this.updateFireworks(FRAME);
    if (this.banner) this.banner.t += FRAME;
  }

  spawnLanterns() {
    for (const f of this.fighters) {
      if (f.state === 'lantern' && f.stateFrames === MOVES.lantern.startup + 1 && !f.lanternSpawned) {
        f.lanternSpawned = true;
        this.projectiles.push({
          owner: f,
          x: f.x + f.facing * (f.width / 2 + 18),
          y: f.y - f.height * 0.6,
          vx: f.facing * PROJECTILE_SPEED,
          life: PROJECTILE_LIFE,
          r: PROJECTILE_RADIUS,
        });
        this.sound.lantern();
      }
      if (f.state !== 'lantern') f.lanternSpawned = false;
    }
  }

  updateProjectiles() {
    for (const pr of this.projectiles) {
      pr.x += pr.vx * FRAME;
      pr.life -= FRAME;
    }
    // Lanterns cancel each other out mid-air.
    for (let i = 0; i < this.projectiles.length; i++) {
      for (let j = i + 1; j < this.projectiles.length; j++) {
        const a = this.projectiles[i];
        const b = this.projectiles[j];
        if (a.owner !== b.owner && Math.abs(a.x - b.x) < 28 && Math.abs(a.y - b.y) < 28) {
          this.burst(a.x, a.y, 14, '#ffb066');
          a.life = 0;
          b.life = 0;
        }
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < VIEW_W + 40);
  }

  resolveHits() {
    for (const attacker of this.fighters) {
      const defender = attacker === this.p1 ? this.p2 : this.p1;
      if (!attacker.move || attacker.moveHasHit) continue;
      if (attacker.move === 'lantern') continue; // lanterns hit as projectiles
      const box = attacker.attackBox();
      if (!box) continue;
      const hurt = defender.hurtbox();
      if (!overlaps(box, hurt)) continue;
      attacker.moveHasHit = true;
      this.applyHit(attacker, defender, MOVES[attacker.move], box, hurt);
      if (defender.health <= 0) this.endRound(attacker, defender);
    }
    // Projectile hits.
    for (const pr of this.projectiles) {
      const defender = pr.owner === this.p1 ? this.p2 : this.p1;
      const hurt = defender.hurtbox();
      if (pr.x + pr.r < hurt.x || pr.x - pr.r > hurt.x + hurt.w) continue;
      if (pr.y + pr.r < hurt.y || pr.y - pr.r > hurt.y + hurt.h) continue;
      pr.life = 0;
      const def = MOVES.lantern;
      this.applyHit(pr.owner, defender, def, { x: pr.x - 8, y: pr.y - 8, w: 16, h: 16 }, hurt);
      if (defender.health <= 0) this.endRound(pr.owner, defender);
    }
    this.projectiles = this.projectiles.filter((p) => p.life > 0);
  }

  applyHit(attacker, defender, moveDef, box, hurt) {
    const blocked = defender.state === 'block'
      && defender.onGround
      && Math.sign(defender.facing) === Math.sign(attacker.x - defender.x || attacker.facing);
    const hitX = Math.max(box.x, hurt.x);
    const hitY = box.y + box.h / 2;
    defender.takeHit(moveDef, blocked);
    if (blocked) {
      defender.vx = Math.sign(defender.x - attacker.x || 1) * 90;
      defender.meter = Math.min(100, defender.meter + METER_GAIN.onBlock);
      attacker.meter = Math.min(100, attacker.meter + 4);
      this.burst(hitX, hitY, 8, '#9fb7ff');
      this.sound.block();
    } else {
      defender.vx = Math.sign(defender.x - attacker.x || 1) * moveDef.knockback;
      defender.meter = Math.min(100, defender.meter + METER_GAIN.onHitTaken);
      attacker.meter = Math.min(100, attacker.meter + METER_GAIN.onHitDealt);
      this.burst(hitX, hitY, 16, '#ffd94a');
      this.burst(hitX, hitY, 6, '#fff6d8');
      if (moveDef === MOVES.sweep) this.sound.sweep();
      else this.sound.hit();
    }
    this.hitstopFrames = moveDef.hitstop;
    this.shake = moveDef.shake;
    this.shakeMax = moveDef.shake;
  }

  endRoundByTime() {
    if (this.p1.health === this.p2.health) {
      // Draw: replay the round, no win awarded.
      this.roundWinner = null;
      this.banner = { text: 'DRAW', sub: 'Round replayed', t: 0 };
      this.screen = 'roundEnd';
      this.screenTime = 0;
      return;
    }
    const winner = this.p1.health > this.p2.health ? this.p1 : this.p2;
    const loser = winner === this.p1 ? this.p2 : this.p1;
    this.finishRound(winner, loser, 'TIME UP');
  }

  endRound(winner, loser) {
    this.finishRound(winner, loser, 'K.O.!');
  }

  finishRound(winner, loser, label) {
    this.roundWinner = winner;
    winner.roundsWon++;
    loser.enterKo();
    winner.enterWin();
    this.projectiles.length = 0;
    this.banner = { text: label, sub: `${winner.def.name} takes the round`, t: 0 };
    this.screen = 'roundEnd';
    this.screenTime = 0;
    this.sound.ko();
    this.launchFireworks(5);
    if (winner.roundsWon >= ROUNDS_TO_WIN) this.winner = winner;
  }

  launchFireworks(n) {
    const rng = makeRng((this.seed * 7919 + this.round * 131 + Date.now() % 100000) >>> 0);
    for (let i = 0; i < n; i++) {
      this.fireworks.push({
        x: 200 + rng() * (VIEW_W - 400),
        y: 90 + rng() * 220,
        t: 0,
        delay: rng() * 1.2,
        color: ['#ffd94a', '#ff7a5c', '#6fe3d8', '#ff9ad5', '#ffb066'][i % 5],
        parts: Array.from({ length: 26 }, () => ({
          a: rng() * Math.PI * 2, s: 60 + rng() * 190, life: 0.7 + rng() * 0.6,
        })),
      });
    }
  }

  burst(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const a = this.rng() * Math.PI * 2;
      const s = 90 + this.rng() * 320;
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
        life: 0.28 + this.rng() * 0.25, max: 0.5, color,
        size: 2 + this.rng() * 3.5,
      });
    }
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  updateFireworks(dt) {
    for (const fw of this.fireworks) {
      if (fw.t < fw.delay) { fw.t += dt; continue; }
      fw.t += dt;
    }
    this.fireworks = this.fireworks.filter((fw) => fw.t < fw.delay + 1.4);
  }
}

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
