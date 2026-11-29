// Lantern Brawl — everything drawn: the festival rooftop at night
// (indigo sky, stars, moon in open sky, distant roofs and pagoda,
// swaying paper lanterns, wooden floor), both fighters in every pose,
// lantern projectiles, sparks, fireworks, and the HUD with health,
// round pips, timer, meter and control hints.

import {
  CONTROLS, GROUND_Y, PALETTE, VIEW_H, VIEW_W,
} from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  draw(world) {
    const ctx = this.ctx;
    ctx.save();
    if (world.shake > 0) {
      const m = world.shake;
      ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    }
    this.drawStage(ctx, world);
    this.drawProjectiles(ctx, world);
    for (const f of world.fighters) this.drawFighter(ctx, world, f);
    this.drawParticles(ctx, world);
    this.drawFireworks(ctx, world);
    ctx.restore();
    this.drawHud(ctx, world);
    if (world.screen === 'title') this.drawTitle(ctx, world);
    if (world.screen === 'matchEnd') this.drawMatchEnd(ctx, world);
    if (world.banner) this.drawBanner(ctx, world);
    if (world.paused) this.drawPaused(ctx);
  }

  drawStage(ctx, world) {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);

    // Stars.
    for (const s of world.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(world.time * 1.4 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff6d8';
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }
    ctx.globalAlpha = 1;

    // Moon in open sky, well clear of the health bars.
    ctx.fillStyle = PALETTE.moonGlow;
    ctx.beginPath(); ctx.arc(1130, 200, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath(); ctx.arc(1130, 200, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(214, 196, 150, 0.7)';
    ctx.beginPath(); ctx.arc(1116, 190, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1144, 212, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1126, 216, 4, 0, Math.PI * 2); ctx.fill();

    // Distant rooftops and a pagoda, dark silhouettes.
    ctx.fillStyle = PALETTE.roofFar;
    ctx.beginPath();
    ctx.moveTo(0, 470); ctx.lineTo(150, 400); ctx.lineTo(300, 470);
    ctx.lineTo(520, 430); ctx.lineTo(760, 470); ctx.lineTo(980, 420);
    ctx.lineTo(1280, 470); ctx.lineTo(1280, GROUND_Y); ctx.lineTo(0, GROUND_Y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.roofNear;
    ctx.fillRect(880, 330, 150, 140);
    ctx.beginPath();
    ctx.moveTo(860, 335); ctx.lineTo(955, 285); ctx.lineTo(1050, 335);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(880, 290); ctx.lineTo(955, 250); ctx.lineTo(1030, 290);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(950, 232, 10, 22);

    // Paper lantern strings, swaying gently.
    for (const L of world.lanterns) {
      const sway = Math.sin(world.time * 1.1 + L.phase) * 7;
      const x = L.x + sway;
      const y = L.y + Math.sin(world.time * 0.9 + L.phase) * 3;
      ctx.strokeStyle = 'rgba(20, 12, 40, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(L.x - 60, L.y - 46); ctx.lineTo(L.x + 60, L.y - 46); ctx.stroke();
      ctx.fillStyle = PALETTE.lanternGlow;
      ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = L.red ? PALETTE.lanternRed : PALETTE.lanternOrange;
      ctx.beginPath(); ctx.ellipse(x, y, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 240, 200, 0.85)';
      ctx.fillRect(x - 9, y - 6, 18, 3);
      ctx.fillRect(x - 9, y + 3, 18, 3);
      ctx.fillStyle = '#3a1c10';
      ctx.fillRect(x - 5, y - 23, 10, 5);
    }

    // Wooden rooftop floor.
    const fg = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    fg.addColorStop(0, PALETTE.floorTop);
    fg.addColorStop(1, PALETTE.floorDark);
    ctx.fillStyle = fg;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = 'rgba(255, 220, 160, 0.10)';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
    ctx.strokeStyle = PALETTE.plankLine;
    ctx.lineWidth = 2;
    for (let x = 0; x <= VIEW_W; x += 106) {
      ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 8); ctx.lineTo(x - 14, VIEW_H); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, GROUND_Y + 62); ctx.lineTo(VIEW_W, GROUND_Y + 62); ctx.stroke();
    // Roof edge tiles.
    ctx.fillStyle = '#2e1f12';
    for (let x = 0; x < VIEW_W; x += 44) {
      ctx.beginPath(); ctx.arc(x + 22, GROUND_Y + 2, 12, 0, Math.PI); ctx.fill();
    }
  }

  drawProjectiles(ctx, world) {
    for (const pr of world.projectiles) {
      ctx.fillStyle = PALETTE.lanternGlow;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f59a2e';
      ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e84a3a';
      ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 7, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff0c8';
      ctx.fillRect(pr.x - 8, pr.y - 5, 16, 3);
      ctx.fillRect(pr.x - 8, pr.y + 2, 16, 3);
      ctx.fillStyle = '#ff5a2a';
      ctx.beginPath();
      ctx.moveTo(pr.x - 8, pr.y + 14);
      ctx.lineTo(pr.x, pr.y + 26 + Math.sin(world.time * 22) * 3);
      ctx.lineTo(pr.x + 8, pr.y + 14);
      ctx.closePath(); ctx.fill();
    }
  }

  drawParticles(ctx, world) {
    for (const p of world.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      // Spark cross.
      ctx.strokeStyle = '#fff6d8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p.x - p.size * 2.4, p.y); ctx.lineTo(p.x + p.size * 2.4, p.y);
      ctx.moveTo(p.x, p.y - p.size * 2.4); ctx.lineTo(p.x, p.y + p.size * 2.4);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  drawFireworks(ctx, world) {
    for (const fw of world.fireworks) {
      if (fw.t < fw.delay) continue;
      const age = fw.t - fw.delay;
      for (const part of fw.parts) {
        const life = Math.max(0, 1 - age / part.life);
        if (life <= 0) continue;
        const px = fw.x + Math.cos(part.a) * part.s * age;
        const py = fw.y + Math.sin(part.a) * part.s * age + 60 * age * age;
        ctx.globalAlpha = life;
        ctx.fillStyle = fw.color;
        ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  drawFighter(ctx, world, f) {
    const d = f.def;
    const flash = f.hitFlash > 0;
    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.state === 'ko') {
      this.drawKo(ctx, f, d);
      ctx.restore();
      return;
    }
    const dir = f.facing;
    ctx.scale(dir, 1);
    const bob = f.state === 'idle' ? Math.sin(world.time * 3 + (f.slot === 'p2' ? 2 : 0)) * 2 : 0;
    ctx.translate(0, -bob);
    if (d.id === 'kaji') this.drawFox(ctx, f, d, world);
    else this.drawHeron(ctx, f, d, world);
    if (flash) {
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-d.width / 2 - 8, -d.height - 16, d.width + 16, d.height + 20);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // Block guard arc, drawn unflipped so it always faces the attacker.
    if (f.state === 'block' || f.state === 'blockstun') {
      ctx.save();
      ctx.translate(f.x + f.facing * (f.width / 2 + 6), f.y - f.height * 0.55);
      ctx.strokeStyle = 'rgba(220, 235, 255, 0.9)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 34, f.facing > 0 ? -Math.PI / 2.6 : Math.PI - Math.PI / 2.6,
        f.facing > 0 ? Math.PI / 2.6 : Math.PI + Math.PI / 2.6);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(220, 235, 255, 0.35)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 34, f.facing > 0 ? -Math.PI / 2.6 : Math.PI - Math.PI / 2.6,
        f.facing > 0 ? Math.PI / 2.6 : Math.PI + Math.PI / 2.6);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawFox(ctx, f, d, world) {
    const w = d.width;
    const h = d.height;
    const crouch = f.state === 'block' || f.state === 'blockstun' || f.state === 'sweep';
    const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 10 : 0;
    const air = f.state === 'jump';
    const bodyH = crouch ? h * 0.62 : h;
    const top = -bodyH;
    // Tail, always visible behind.
    ctx.fillStyle = d.dark;
    ctx.beginPath();
    ctx.ellipse(-w / 2 - 6, -h * 0.42, 20, 11, air ? -0.9 : -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.cream;
    ctx.beginPath();
    ctx.ellipse(-w / 2 - 20, -h * 0.30, 9, 7, -0.45, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.fillStyle = d.dark;
    ctx.fillRect(-14 + legSwing, -18, 10, 18);
    ctx.fillRect(4 - legSwing, -18, 10, 18);
    // Body.
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.ellipse(0, top + bodyH * 0.45, w / 2 - 4, bodyH * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.cream;
    ctx.beginPath();
    ctx.ellipse(6, top + bodyH * 0.55, w / 2 - 14, bodyH * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head with pointed ears and snout.
    const hy = top + 2;
    ctx.fillStyle = d.color;
    ctx.beginPath(); ctx.arc(2, hy + 12, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, hy + 4); ctx.lineTo(-16, hy - 16); ctx.lineTo(-2, hy - 2); ctx.closePath();
    ctx.moveTo(8, hy + 2); ctx.lineTo(12, hy - 18); ctx.lineTo(18, hy + 2); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = d.cream;
    ctx.beginPath(); ctx.ellipse(12, hy + 16, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241408';
    ctx.beginPath(); ctx.arc(20, hy + 12, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241408';
    ctx.beginPath(); ctx.arc(8, hy + 10, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241408';
    ctx.beginPath(); ctx.arc(22, hy + 17, 2.2, 0, Math.PI * 2); ctx.fill();
    // Arms / attack poses.
    if (f.state === 'jab') {
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(8, -h * 0.55); ctx.lineTo(58, -h * 0.55); ctx.stroke();
      ctx.fillStyle = d.cream;
      ctx.beginPath(); ctx.arc(60, -h * 0.55, 8, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === 'sweep') {
      ctx.strokeStyle = d.dark;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(96, -8); ctx.stroke();
      ctx.fillStyle = d.cream;
      ctx.beginPath(); ctx.arc(98, -8, 7, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === 'lantern') {
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(8, -h * 0.55); ctx.lineTo(30, -h - 6); ctx.stroke();
      ctx.fillStyle = '#f59a2e';
      ctx.beginPath(); ctx.arc(32, -h - 10, 9, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === 'win') {
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(8, -h * 0.55); ctx.lineTo(26, -h - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -h * 0.55); ctx.lineTo(-26, -h - 22); ctx.stroke();
    } else if (f.state === 'hit') {
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(6, -h * 0.55); ctx.lineTo(-14, -h * 0.4); ctx.stroke();
    } else {
      // Guard arms.
      ctx.strokeStyle = d.dark;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(8, -h * 0.55); ctx.lineTo(24, -h * 0.42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -h * 0.48); ctx.lineTo(22, -h * 0.34); ctx.stroke();
    }
  }

  drawHeron(ctx, f, d, world) {
    const w = d.width;
    const h = d.height;
    const crouch = f.state === 'block' || f.state === 'blockstun' || f.state === 'sweep';
    const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 12 : 0;
    const bodyH = crouch ? h * 0.6 : h;
    const top = -bodyH;
    // Long thin legs.
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -h * 0.34); ctx.lineTo(-12 + legSwing, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -h * 0.34); ctx.lineTo(12 - legSwing, 0); ctx.stroke();
    // Tail feathers.
    ctx.fillStyle = d.dark;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 4, -h * 0.5);
    ctx.lineTo(-w / 2 - 26, -h * 0.28);
    ctx.lineTo(-w / 2 + 2, -h * 0.38);
    ctx.closePath(); ctx.fill();
    // Body: tall slim oval.
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.ellipse(0, top + bodyH * 0.42, w / 2 - 6, bodyH * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.cream;
    ctx.beginPath();
    ctx.ellipse(4, top + bodyH * 0.5, w / 2 - 14, bodyH * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    // Long S neck and head with beak.
    const neckTop = top + 4;
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(2, top + bodyH * 0.2);
    ctx.quadraticCurveTo(14, top + bodyH * 0.08, 10, neckTop);
    ctx.stroke();
    ctx.fillStyle = d.cream;
    ctx.beginPath(); ctx.arc(12, neckTop + 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.moveTo(12, neckTop - 12); ctx.lineTo(16, neckTop + 8); ctx.lineTo(8, neckTop + 8);
    ctx.closePath(); ctx.fill();
    // Beak.
    ctx.fillStyle = '#f59a2e';
    ctx.beginPath();
    ctx.moveTo(20, neckTop - 2); ctx.lineTo(44, neckTop + 3); ctx.lineTo(20, neckTop + 7);
    ctx.closePath(); ctx.fill();
    // Eye.
    ctx.fillStyle = '#10201e';
    ctx.beginPath(); ctx.arc(15, neckTop, 2.6, 0, Math.PI * 2); ctx.fill();
    // Wing arms / attack poses.
    if (f.state === 'jab') {
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(6, -h * 0.62); ctx.lineTo(56, -h * 0.62); ctx.stroke();
      ctx.fillStyle = d.light;
      ctx.beginPath(); ctx.ellipse(60, -h * 0.62, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === 'sweep') {
      ctx.strokeStyle = d.dark;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -h * 0.3); ctx.lineTo(108, -10); ctx.stroke();
      ctx.fillStyle = d.light;
      ctx.beginPath(); ctx.ellipse(112, -10, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === 'lantern') {
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(6, -h * 0.62); ctx.lineTo(28, -h - 4); ctx.stroke();
      ctx.fillStyle = '#f59a2e';
      ctx.beginPath(); ctx.arc(30, -h - 8, 9, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === 'win') {
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(6, -h * 0.62); ctx.lineTo(30, -h - 20); ctx.stroke();
      // Wing raised high.
      ctx.beginPath(); ctx.moveTo(-4, -h * 0.62); ctx.lineTo(-30, -h - 14); ctx.stroke();
    } else if (f.state === 'hit') {
      ctx.strokeStyle = d.color;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(4, -h * 0.62); ctx.lineTo(-16, -h * 0.5); ctx.stroke();
    } else {
      // Folded wing.
      ctx.strokeStyle = d.dark;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(4, -h * 0.62); ctx.lineTo(20, -h * 0.45); ctx.stroke();
    }
  }

  drawKo(ctx, f, d) {
    // Lying flat on the rooftop, head toward the winner.
    ctx.save();
    ctx.translate(0, -14);
    ctx.rotate(f.facing > 0 ? 0.06 : -0.06);
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, d.width * 0.95, d.height * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.cream;
    ctx.beginPath();
    ctx.ellipse(d.facing * 12, -2, d.width * 0.4, d.height * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head.
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.arc(d.facing * (d.width * 0.95), -4, 13, 0, Math.PI * 2);
    ctx.fill();
    if (d.id === 'kaji') {
      ctx.beginPath();
      ctx.moveTo(d.facing * (d.width * 0.95) - 8, -12);
      ctx.lineTo(d.facing * (d.width * 0.95) - 12, -26);
      ctx.lineTo(d.facing * (d.width * 0.95), -14);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f59a2e';
      ctx.beginPath();
      ctx.moveTo(d.facing * (d.width * 0.95) + 10, -10);
      ctx.lineTo(d.facing * (d.width * 0.95) + 16, -24);
      ctx.lineTo(d.facing * (d.width * 0.95) + 18, -8);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#f59a2e';
      ctx.beginPath();
      ctx.moveTo(d.facing * (d.width * 0.95) + 8, -8);
      ctx.lineTo(d.facing * (d.width * 0.95) + 30, -4);
      ctx.lineTo(d.facing * (d.width * 0.95) + 8, 0);
      ctx.closePath(); ctx.fill();
    }
    // Dizzy stars.
    ctx.fillStyle = '#ffd94a';
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.6;
      ctx.beginPath();
      ctx.arc(d.facing * (d.width * 0.95) + Math.cos(a) * 24, -26 + Math.sin(a) * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawHud(ctx, world) {
    const [p1, p2] = world.fighters;
    ctx.save();
    // Top panel.
    ctx.fillStyle = PALETTE.hudBack;
    ctx.fillRect(0, 0, VIEW_W, 96);
    ctx.fillStyle = 'rgba(143, 127, 208, 0.5)';
    ctx.fillRect(0, 96, VIEW_W, 2);

    this.drawHealthBar(ctx, 40, 26, 480, 26, p1, 'left');
    this.drawHealthBar(ctx, VIEW_W - 40 - 480, 26, 480, 26, p2, 'right');

    // Names.
    ctx.fillStyle = p1.def.color;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('P1 · KAJI', 40, 76);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '15px sans-serif';
    ctx.fillText('the Ember Fox', 150, 76);
    ctx.fillStyle = p2.def.color;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('UMI · P2', VIEW_W - 40, 76);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '15px sans-serif';
    ctx.fillText('the Tide Heron', VIEW_W - 190, 76);

    // Round pips.
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = i < p1.roundsWon ? '#ffd94a' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(52 + i * 26, 88, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < p2.roundsWon ? '#ffd94a' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(VIEW_W - 52 - i * 26, 88, 7, 0, Math.PI * 2); ctx.fill();
    }

    // Timer in a centre circle.
    ctx.fillStyle = '#14102e';
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(VIEW_W / 2, 48, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = world.timer <= 10 ? '#ff5a5a' : PALETTE.text;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(world.timer), VIEW_W / 2, 58);

    // Meter bars at the bottom corners.
    this.drawMeter(ctx, 40, VIEW_H - 44, p1);
    this.drawMeter(ctx, VIEW_W - 40 - 300, VIEW_H - 44, p2);

    // Control hints along the bottom centre.
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('P1: A/D move · W jump · S block · F jab · G sweep · H lantern', VIEW_W / 2, VIEW_H - 46);
    ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · J jab · K sweep · L lantern', VIEW_W / 2, VIEW_H - 26);
    ctx.fillText('Enter start · P pause · M mute · R restart', VIEW_W / 2, VIEW_H - 8);
    ctx.restore();
  }

  drawHealthBar(ctx, x, y, w, h, fighter, side) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    ctx.fillStyle = '#2a2140';
    ctx.fillRect(x, y, w, h);
    const frac = Math.max(0, fighter.health / 100);
    const low = fighter.health < 25;
    const fillW = Math.max(0, w * frac);
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    if (side === 'left') {
      grad.addColorStop(0, low ? '#ff2e2e' : fighter.def.color);
      grad.addColorStop(1, low ? '#ff7a7a' : fighter.def.light);
    } else {
      grad.addColorStop(0, low ? '#ff7a7a' : fighter.def.light);
      grad.addColorStop(1, low ? '#ff2e2e' : fighter.def.color);
    }
    ctx.fillStyle = grad;
    if (side === 'left') ctx.fillRect(x, y, fillW, h);
    else ctx.fillRect(x + w - fillW, y, fillW, h);
    // Damage ghost: the lost part stays pale briefly (simple: white edge).
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    if (low && Math.floor(Date.now() / 400) % 2 === 0) {
      ctx.fillStyle = '#ff5a5a';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LOW!', x + w / 2, y + h + 15);
    }
  }

  drawMeter(ctx, x, y, fighter) {
    const w = 300;
    const h = 14;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    ctx.fillStyle = '#241a3d';
    ctx.fillRect(x, y, w, h);
    const ready = fighter.meter >= 50;
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#f59a2e');
    grad.addColorStop(1, '#ffd94a');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w * Math.max(0, fighter.meter / 100), h);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = ready ? '#ffd94a' : PALETTE.textDim;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = fighter.slot === 'p1' ? 'left' : 'right';
    const labelX = fighter.slot === 'p1' ? x : x + w;
    ctx.fillText(ready ? 'LANTERN READY' : 'LANTERN', labelX, y - 8);
  }

  drawBanner(ctx, world) {
    const b = world.banner;
    if (!b) return;
    const t = Math.min(1, b.t * 4);
    const alpha = b.t > 2.0 ? Math.max(0, 1 - (b.t - 2.0) * 3) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(VIEW_W / 2, 250);
    ctx.scale(0.8 + 0.2 * t, 0.8 + 0.2 * t);
    ctx.font = 'bold 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#241408';
    ctx.strokeText(b.text, 0, 0);
    ctx.fillStyle = b.text === 'K.O.!' ? '#ff4a3a' : '#ffd94a';
    ctx.fillText(b.text, 0, 0);
    if (b.sub) {
      ctx.font = 'bold 26px sans-serif';
      ctx.lineWidth = 6;
      ctx.strokeText(b.sub, 0, 46);
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(b.sub, 0, 46);
    }
    ctx.restore();
  }

  drawTitle(ctx, world) {
    ctx.save();
    // Dim the stage a touch so the title reads.
    ctx.fillStyle = 'rgba(10, 8, 26, 0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 96px sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#241408';
    ctx.strokeText('LANTERN BRAWL', VIEW_W / 2, 170);
    const grad = ctx.createLinearGradient(VIEW_W / 2 - 380, 100, VIEW_W / 2 + 380, 170);
    grad.addColorStop(0, '#ff8a2a');
    grad.addColorStop(0.5, '#ffd94a');
    grad.addColorStop(1, '#6fe3d8');
    ctx.fillStyle = grad;
    ctx.fillText('LANTERN BRAWL', VIEW_W / 2, 170);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Kaji the Ember Fox  vs  Umi the Tide Heron', VIEW_W / 2, 212);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '20px sans-serif';
    ctx.fillText('A two-player rooftop duel at the night lantern festival — best of 3 rounds', VIEW_W / 2, 244);

    // HOW TO PLAY card, centre-bottom, clear of both fighters.
    const cw = 460;
    const ch = 210;
    const cx = VIEW_W / 2 - cw / 2;
    const cy = 300;
    ctx.fillStyle = 'rgba(12, 9, 30, 0.88)';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, cw, ch);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('HOW TO PLAY', VIEW_W / 2, cy + 32);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '17px sans-serif';
    ctx.textAlign = 'left';
    const rows = [
      'P1 — A/D move · W jump · S block · F jab · G sweep · H lantern',
      'P2 — ←/→ move · ↑ jump · ↓ block · J jab · K sweep · L lantern',
      'Lantern Toss needs 50 meter — meter grows when you hit,',
      'get hit, or block. First to 2 rounds wins the match.',
    ];
    rows.forEach((r, i) => ctx.fillText(r, cx + 18, cy + 64 + i * 26));
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 24px sans-serif';
    const blink = Math.floor(world.time * 2) % 2 === 0;
    if (blink) ctx.fillText('Press ENTER to start', VIEW_W / 2, cy + ch + 44);
    ctx.restore();
  }

  drawMatchEnd(ctx, world) {
    const winner = world.winner;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 26, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 72px sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#241408';
    const name = winner ? `${winner.def.name} WINS!` : 'DRAW';
    ctx.strokeText(name, VIEW_W / 2, 220);
    ctx.fillStyle = winner ? winner.def.color : PALETTE.text;
    ctx.fillText(name, VIEW_W / 2, 220);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '26px sans-serif';
    ctx.fillText(
      winner ? `${winner.def.name} ${winner.def.title} takes the match ${winner.roundsWon}–${(winner === world.p1 ? world.p2 : world.p1).roundsWon}` : 'Nobody takes the match',
      VIEW_W / 2, 268,
    );
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 24px sans-serif';
    const blink = Math.floor(world.time * 2) % 2 === 0;
    if (blink) ctx.fillText('Press ENTER for a rematch', VIEW_W / 2, 330);
    ctx.restore();
  }

  drawPaused(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 26, 0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
    ctx.font = '22px sans-serif';
    ctx.fillText('P or Esc to resume', VIEW_W / 2, VIEW_H / 2 + 44);
    ctx.restore();
  }
}
