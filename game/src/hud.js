// Gobble Dash — the HUD and the screens around the run: the score bar, the
// farmer-gap meter, stage banners, the title screen and both end screens.
// The scene itself lives in render.js; everything the player reads is here.
import { VIEW_W, VIEW_H, GROUND_Y, WIN_DISTANCE_M, START_LIVES } from './config.js';

const TITLE_FONT = 'Georgia, serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, filled, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = filled ? '#e84a5f' : 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.bezierCurveTo(-11, -3, -7, -12, 0, -6);
  ctx.bezierCurveTo(7, -12, 11, -3, 0, 7);
  ctx.fill();
  ctx.restore();
}

export function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(30, 20, 10, 0.55)';
  roundRect(ctx, 12, 10, VIEW_W - 24, 46, 10);
  ctx.fill();

  ctx.fillStyle = '#fff2c8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${Math.floor(world.score)}`, 26, 40);

  ctx.textAlign = 'center';
  ctx.fillText(
    `${Math.floor(world.distanceM)} m / ${WIN_DISTANCE_M} m to the forest`,
    VIEW_W / 2,
    40,
  );

  // Lives.
  for (let i = 0; i < START_LIVES; i += 1) {
    drawHeart(ctx, VIEW_W - 40 - i * 26, 33, i < world.lives);
  }

  // Farmer-gap meter: how close the farmer is behind the turkey.
  const barX = 26;
  const barY = 66;
  const barW = 220;
  const barH = 12;
  ctx.fillStyle = 'rgba(30, 20, 10, 0.55)';
  roundRect(ctx, barX - 6, barY - 6, barW + 12, barH + 28, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  roundRect(ctx, barX, barY, barW, barH, 6);
  ctx.fill();
  const frac = Math.max(0, Math.min(1, world.gap / 300));
  ctx.fillStyle = frac > 0.5 ? '#6da34a' : frac > 0.25 ? '#e8a13c' : '#c0392b';
  roundRect(ctx, barX, barY, barW * frac, barH, 6);
  ctx.fill();
  ctx.fillStyle = '#fff2c8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(world.gap < 70 ? 'THE FARMER IS RIGHT BEHIND YOU!' : 'Farmer gap', barX, barY + 26);

  // Stage banner.
  if (world.bannerTimer > 0 && world.banner) {
    const alpha = Math.min(1, world.bannerTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(30, 20, 10, 0.6)';
    const label = world.banner;
    ctx.font = 'bold 34px Georgia, serif';
    const w = ctx.measureText(label).width + 48;
    roundRect(ctx, (VIEW_W - w) / 2, 150, w, 58, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.fillText(label, VIEW_W / 2, 189);
    ctx.restore();
  }

  // Hide hint.
  if (world.hideTimer > 0) {
    ctx.fillStyle = '#fff2c8';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hidden in the hay — the farmer lost you!', VIEW_W / 2, 120);
  }

  // Controls hint, bottom left.
  ctx.fillStyle = 'rgba(30, 20, 10, 0.5)';
  roundRect(ctx, 12, VIEW_H - 34, 400, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#fff2c8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Space / click: jump    S: slide    Shift: dash    P: pause    M: mute', 22, VIEW_H - 17);
}

function panel(ctx, title, lines, accent, top = 90, height = 360) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8ec';
  roundRect(ctx, VIEW_W / 2 - 300, top, 600, height, 16);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  roundRect(ctx, VIEW_W / 2 - 300, top, 600, height, 16);
  ctx.stroke();
  ctx.fillStyle = '#5a3a1a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW_W / 2, top + 68);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#3a2a1a';
  let y = top + 115;
  for (const line of lines) {
    ctx.fillText(line, VIEW_W / 2, y);
    y += 30;
  }
  return y;
}

export function drawTitle(ctx, world) {
  panel(
    ctx,
    'GOBBLE DASH',
    [
      'Thanksgiving is coming — and you are the dinner.',
      'Run from the farmyard to the forest. Dodge the fences,',
      'the crates, the falling carving knives and the oven.',
      'Grab corn, hide in the golden hay, and do not let',
      'the farmer catch you.',
    ],
    '#e8a13c',
    70,
    410,
  );
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Press SPACE or click to run', VIEW_W / 2, 400);
  ctx.fillStyle = '#5a3a1a';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Space / click: jump    S: slide    Shift: dash', VIEW_W / 2, 432);
  if (world.best > 0) {
    ctx.fillStyle = '#8a6a45';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`Best score this session: ${Math.floor(world.best)}`, VIEW_W / 2, 462);
  }
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff2c8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Paused', VIEW_W / 2, VIEW_H / 2 - 10);
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Press P to keep running', VIEW_W / 2, VIEW_H / 2 + 30);
}

export function drawEnd(ctx, world, escaped) {
  const stats = [
    `Distance: ${Math.floor(world.distanceM)} m`,
    `Score: ${Math.floor(world.score)}`,
    `Corn eaten: ${world.stats.corns}    Jumps: ${world.stats.jumps}    Dashes: ${world.stats.dashes}`,
  ];
  if (escaped) {
    const y = panel(
      ctx,
      'ESCAPED!',
      [
        'You made it to the forest — no Thanksgiving dinner',
        'for the farmer this year. The whole flock cheers.',
        ...stats,
      ],
      '#6da34a',
    );
    void y;
  } else {
    const y = panel(
      ctx,
      'CAUGHT!',
      [
        'The farmer got you. The oven was already warm...',
        'Shake it off and run again — the forest is waiting.',
        ...stats,
      ],
      '#c0392b',
    );
    void y;
  }
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press R or click to run again', VIEW_W / 2, 420);
}
