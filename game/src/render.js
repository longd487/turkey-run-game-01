// Gobble Dash — every pixel of the game, drawn in code. No image files:
// the turkey, the farmer, the farm and the kitchen are all canvas paths
// in one autumn palette, so the game ships nothing but its own source.
import { VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, PX_PER_M } from './config.js';

function skyGradient(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, top);
  g.addColorStop(0.6, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
}

function drawCloud(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff8ec';
  ctx.beginPath();
  ctx.arc(x, y, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 20 * s, y - 8 * s, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 44 * s, y, 18 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHills(ctx, offset, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = -100; x <= VIEW_W + 100; x += 10) {
    const px = x - (offset % 240);
    const y = GROUND_Y - 60 - Math.sin((x + offset) * 0.008) * 34 - Math.sin(x * 0.02) * 10;
    ctx.lineTo(px, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawBarn(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#a83c2a';
  ctx.fillRect(-70, -90, 140, 90);
  ctx.beginPath();
  ctx.moveTo(-80, -90);
  ctx.lineTo(0, -150);
  ctx.lineTo(80, -90);
  ctx.closePath();
  ctx.fillStyle = '#7e2a1e';
  ctx.fill();
  ctx.fillStyle = '#e8c84a';
  ctx.fillRect(-14, -46, 28, 46);
  ctx.strokeStyle = '#5e1f14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -46);
  ctx.lineTo(14, 0);
  ctx.moveTo(14, -46);
  ctx.lineTo(-14, 0);
  ctx.stroke();
  ctx.fillStyle = '#fff2c8';
  ctx.fillRect(-52, -78, 22, 22);
  ctx.fillRect(30, -78, 22, 22);
  ctx.restore();
}

function drawTree(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-6, -46, 12, 46);
  ctx.fillStyle = '#c96a1e';
  ctx.beginPath();
  ctx.arc(0, -62, 30, 0, Math.PI * 2);
  ctx.arc(-24, -44, 20, 0, Math.PI * 2);
  ctx.arc(24, -44, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.arc(-8, -72, 14, 0, Math.PI * 2);
  ctx.arc(14, -58, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintFarmyard(ctx, world) {
  skyGradient(ctx, '#7ec3e8', '#ffd9a0', '#ffb36b');
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath();
  ctx.arc(830, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  const dist = world.distanceM * PX_PER_M;
  drawCloud(ctx, 160 - (dist * 0.05) % 1100, 70, 1, 0.9);
  drawCloud(ctx, 560 - (dist * 0.05) % 1100, 120, 0.8, 0.8);
  drawCloud(ctx, 900 - (dist * 0.05) % 1100, 50, 0.7, 0.85);
  drawHills(ctx, dist * 0.25, '#8fae5a');
  drawBarn(ctx, 760 - ((dist * 0.45) % 1200), GROUND_Y, 1);
  drawTree(ctx, 120 - ((dist * 0.6) % 1100), GROUND_Y, 1);
  drawTree(ctx, 420 - ((dist * 0.6) % 1100), GROUND_Y, 0.8);
  drawHills(ctx, dist * 0.5, '#7a9a48');
}

function paintBarn(ctx, world) {
  skyGradient(ctx, '#5a4a8a', '#c96a5e', '#ff9e6b');
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(140, 76, 26, 0, Math.PI * 2);
  ctx.fill();
  const dist = world.distanceM * PX_PER_M;
  drawCloud(ctx, 300 - (dist * 0.05) % 1100, 90, 0.9, 0.7);
  drawHills(ctx, dist * 0.25, '#6b4a6e');
  drawBarn(ctx, 480 - ((dist * 0.45) % 1200), GROUND_Y, 1.35);
  drawTree(ctx, 820 - ((dist * 0.6) % 1100), GROUND_Y, 0.9);
  // Hay bales stacked by the barn door.
  ctx.fillStyle = '#d9a13c';
  for (const bx of [240, 700]) {
    const x = bx - ((dist * 0.8) % 1100);
    ctx.beginPath();
    ctx.arc(x, GROUND_Y - 18, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8761e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, GROUND_Y - 18, 18, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paintKitchen(ctx, world) {
  // Inside the farmhouse kitchen: warm wall, a glowing window, hanging
  // pots and a tiled floor the turkey sprints across.
  ctx.fillStyle = '#e8c9a0';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = '#d9b48f';
  ctx.fillRect(0, 0, VIEW_W, 26);
  const dist = world.distanceM * PX_PER_M;
  for (let i = 0; i < 4; i += 1) {
    const wx = 120 + i * 260 - ((dist * 0.3) % 260);
    ctx.fillStyle = '#7ec3e8';
    ctx.fillRect(wx, 70, 110, 130);
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.arc(wx + 78, 100, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a45';
    ctx.lineWidth = 6;
    ctx.strokeRect(wx, 70, 110, 130);
    ctx.beginPath();
    ctx.moveTo(wx + 55, 70);
    ctx.lineTo(wx + 55, 200);
    ctx.moveTo(wx, 135);
    ctx.lineTo(wx + 110, 135);
    ctx.stroke();
  }
  // Hanging copper pots.
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const px = 200 + i * 300 - ((dist * 0.2) % 300);
    ctx.beginPath();
    ctx.moveTo(px, 26);
    ctx.lineTo(px, 60);
    ctx.stroke();
    ctx.fillStyle = '#b87333';
    ctx.beginPath();
    ctx.arc(px, 84, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.arc(px - 6, 78, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintGround(ctx, world) {
  const kitchen = world.stageIndex === 2;
  if (kitchen) {
    ctx.fillStyle = '#c9a37e';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = '#b08a68';
    const dist = world.distanceM * PX_PER_M;
    for (let x = -((dist) % 80); x < VIEW_W; x += 80) {
      ctx.fillRect(x, GROUND_Y, 3, VIEW_H - GROUND_Y);
    }
    ctx.fillStyle = '#a87c5e';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 5);
    return;
  }
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = '#6da34a';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 12);
  const dist = world.distanceM * PX_PER_M;
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 2;
  for (let x = -((dist) % 90); x < VIEW_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 22);
    ctx.lineTo(x + 26, GROUND_Y + 22);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a9a48';
  for (let x = -((dist * 1.0) % 130); x < VIEW_W; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x + 5, GROUND_Y - 12);
    ctx.lineTo(x + 10, GROUND_Y);
    ctx.fill();
  }
}

function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 3);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a11e';
  for (let i = -1; i <= 1; i += 1) {
    ctx.fillRect(i * 5 - 1, -9, 2, 18);
  }
  ctx.fillStyle = '#4a8a3a';
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.lineTo(-14, 18);
  ctx.lineTo(-2, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHaystack(ctx, x, sparkle) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.fillStyle = '#e8b93c';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(10, -66, 42, -66);
  ctx.quadraticCurveTo(74, -66, 84, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9961e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(12 + i * 14, -8);
    ctx.quadraticCurveTo(16 + i * 14, -34, 12 + i * 14, -58);
    ctx.stroke();
  }
  if (sparkle) {
    ctx.fillStyle = '#fff2b0';
    ctx.beginPath();
    ctx.arc(42, -40, 4 + Math.sin(sparkle * 6) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(o.x, o.y + 6, 6, o.h - 6);
  ctx.fillRect(o.x + o.w - 6, o.y + 6, 6, o.h - 6);
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(o.x - 4, o.y + 8, o.w + 8, 8);
  ctx.fillRect(o.x - 4, o.y + 26, o.w + 8, 8);
}

function drawHaybale(ctx, o) {
  ctx.fillStyle = '#d9a13c';
  ctx.beginPath();
  ctx.arc(o.x + o.w / 2, o.y + o.h / 2, o.h / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8761e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(o.x + o.w / 2, o.y + o.h / 2, o.h / 2 - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(o.x + o.w / 2, o.y + o.h / 2, o.h / 2 - 16, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCrate(ctx, o) {
  ctx.fillStyle = '#b98a4e';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 3;
  ctx.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2);
  ctx.beginPath();
  ctx.moveTo(o.x, o.y);
  ctx.lineTo(o.x + o.w, o.y + o.h);
  ctx.moveTo(o.x + o.w, o.y);
  ctx.lineTo(o.x, o.y + o.h);
  ctx.stroke();
}

function drawOven(ctx, o, time) {
  ctx.fillStyle = '#3a3a3f';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#2a2a2e';
  ctx.fillRect(o.x + 8, o.y + 8, o.w - 16, 14);
  const flicker = 0.75 + Math.sin(time * 9 + o.x) * 0.25;
  ctx.fillStyle = `rgba(255, 123, 36, ${flicker})`;
  ctx.fillRect(o.x + 18, o.y + 26, o.w - 36, o.h - 34);
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath();
  ctx.moveTo(o.x + 26, o.y + o.h - 10);
  ctx.quadraticCurveTo(o.x + 40, o.y + 30, o.x + 54, o.y + o.h - 10);
  ctx.quadraticCurveTo(o.x + 68, o.y + 34, o.x + 82, o.y + o.h - 10);
  ctx.quadraticCurveTo(o.x + 96, o.y + 30, o.x + o.w - 26, o.y + o.h - 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#55555a';
  ctx.fillRect(o.x + o.w / 2 - 4, o.y - 16, 8, 16);
}

function drawKnife(ctx, o, time) {
  if (!o.stuck) {
    // Telegraph: a shadow and a warning marker where it will land.
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, GROUND_Y + 4, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', o.x + o.w / 2, GROUND_Y - 8);
  }
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
  if (!o.stuck) ctx.rotate(Math.sin(time * 2) * 0.12);
  else ctx.rotate(0.5);
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(-6, -28);
  ctx.lineTo(6, -28);
  ctx.lineTo(2, 14);
  ctx.lineTo(-2, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-4, -26, 2, 34);
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(-6, 14, 12, 14);
  ctx.restore();
}

function drawPuddle(ctx, o) {
  ctx.fillStyle = '#5a9ec9';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, GROUND_Y + 2, o.w / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8ec3e8';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2 - 14, GROUND_Y, o.w / 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBranch(ctx, o) {
  // A washing line strung between two posts, a sheet hanging from it.
  // The sheet's bottom edge is the hazard: slide under it.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(o.x, GROUND_Y);
  ctx.lineTo(o.x, o.y);
  ctx.moveTo(o.x + o.w, GROUND_Y);
  ctx.lineTo(o.x + o.w, o.y);
  ctx.stroke();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(o.x, o.y + 4);
  ctx.lineTo(o.x + o.w, o.y + 4);
  ctx.stroke();
  ctx.fillStyle = '#fff8ec';
  ctx.fillRect(o.x + 12, o.y + 4, o.w - 24, o.h - 8);
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(o.x + 12, o.y + o.h - 14, o.w - 24, 6);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(o.x + o.w / 2 - 8, o.y + 4, 4, 6);
  ctx.fillRect(o.x + o.w / 2 + 8, o.y + 4, 4, 6);
}

function drawObstacle(ctx, o, time) {
  if (o.kind === 'fence') drawFence(ctx, o);
  else if (o.kind === 'haybale') drawHaybale(ctx, o);
  else if (o.kind === 'crate') drawCrate(ctx, o);
  else if (o.kind === 'oven') drawOven(ctx, o, time);
  else if (o.kind === 'knife') drawKnife(ctx, o, time);
  else if (o.kind === 'branch') drawBranch(ctx, o);
  else if (o.kind === 'puddle') drawPuddle(ctx, o);
}

function drawTurkey(ctx, world) {
  const t = world.turkey;
  const hidden = world.hideTimer > 0;
  if (t.invuln > 0 && Math.floor(world.time * 12) % 2 === 0) return; // Flash while hurt.
  ctx.save();
  ctx.translate(t.x, t.y);
  if (hidden) ctx.globalAlpha = 0.45;
  const run = Math.sin(t.runPhase * 2);
  const sliding = t.sliding > 0;
  const squash = sliding ? 0.62 : 1 + Math.abs(run) * 0.04;

  // Tail fan.
  ctx.save();
  ctx.scale(1, squash);
  ctx.translate(-16, -30);
  const featherColors = ['#a34d2d', '#d99a4e', '#b5773a', '#8a5a2b', '#c96a1e'];
  featherColors.forEach((color, i) => {
    const angle = -0.9 + i * 0.42;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c84a';
    ctx.beginPath();
    ctx.arc(0, -44, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  // Body.
  ctx.save();
  ctx.scale(1, squash);
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -28, 24, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b5773a';
  ctx.beginPath();
  ctx.ellipse(6, -22, 16, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-4, -26, 13, 9, -0.4 + run * 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Head and neck.
  ctx.fillStyle = '#a86a35';
  ctx.fillRect(16, -52, 9, 26);
  ctx.fillStyle = '#e8a87c';
  ctx.beginPath();
  ctx.arc(21, -56, 10, 0, Math.PI * 2);
  ctx.fill();
  // Beak, wattle, eye.
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(29, -58);
  ctx.lineTo(40, -54);
  ctx.lineTo(29, -51);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(26, -46, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(24, -59, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Legs.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 3;
  const legSwing = t.onGround ? run * 9 : 4;
  ctx.beginPath();
  ctx.moveTo(-6, -6);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -6);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Dash streaks.
  if (t.dashing > 0) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-30 - i * 12, -20 - i * 10);
      ctx.lineTo(-58 - i * 12, -20 - i * 10);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFarmer(ctx, world) {
  const fx = TURKEY_X - world.gap;
  if (fx < -70) return; // Too far behind to see.
  const run = Math.sin(world.farmer.runPhase * 2);
  ctx.save();
  ctx.translate(fx, GROUND_Y);
  const reaching = world.farmer.reaching;
  // Legs.
  ctx.strokeStyle = '#2e5a88';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + run * 12, 0);
  ctx.moveTo(4, -34);
  ctx.lineTo(4 - run * 12, 0);
  ctx.stroke();
  // Body: plaid shirt and overalls.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-16, -72, 32, 40);
  ctx.strokeStyle = '#7e2a1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -58);
  ctx.lineTo(16, -58);
  ctx.moveTo(-16, -44);
  ctx.lineTo(16, -44);
  ctx.stroke();
  ctx.fillStyle = '#2e5a88';
  ctx.fillRect(-14, -46, 28, 16);
  // Head and straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -82, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c84a';
  ctx.beginPath();
  ctx.ellipse(0, -90, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -92, 10, Math.PI, 0);
  ctx.fill();
  // Angry eyes and moustache.
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(2, -86, 3, 3);
  ctx.fillRect(7, -86, 3, 3);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-2, -76, 12, 3);
  // Pitchfork, or reaching arms when close.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 3;
  if (reaching) {
    ctx.beginPath();
    ctx.moveTo(14, -64);
    ctx.lineTo(34, -58);
    ctx.moveTo(14, -56);
    ctx.lineTo(32, -46);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(16, -70);
    ctx.lineTo(30, -20);
    ctx.stroke();
    ctx.strokeStyle = '#9aa5ab';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, -20);
    ctx.lineTo(24, -34);
    ctx.moveTo(30, -20);
    ctx.lineTo(30, -36);
    ctx.moveTo(30, -20);
    ctx.lineTo(36, -34);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawScene(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);
  }
  if (world.stageIndex === 0) paintFarmyard(ctx, world);
  else if (world.stageIndex === 1) paintBarn(ctx, world);
  else paintKitchen(ctx, world);
  paintGround(ctx, world);

  for (const h of world.haystacks) drawHaystack(ctx, h.x, world.time);
  for (const c of world.corns) drawCorn(ctx, c.x, c.y, world.time * 3 + c.x);
  for (const o of world.obstacles) drawObstacle(ctx, o, world.time);
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  ctx.restore();
}
