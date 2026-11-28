// Gobble Dash — the world: state, physics, spawning, collisions, the
// farmer chase, stages and scoring. Pure logic with no DOM access, so the
// same step function drives the live game, the autopilot and the
// deterministic screenshot scenes. One fixed step is simulate(world, dt,
// input, sfx); sfx may be null for a silent run.
import {
  VIEW_W,
  GROUND_Y,
  TURKEY_X,
  GRAVITY,
  JUMP_VELOCITY,
  BASE_SPEED,
  MAX_SPEED,
  SPEED_PER_STAGE,
  WIN_DISTANCE_M,
  PX_PER_M,
  START_LIVES,
  START_GAP,
  MAX_GAP,
  CATCH_GAP,
  CORN_SCORE,
  HAYSTACK_SCORE,
  STAGE_BONUS,
  STUMBLE_TIME,
  INVULN_TIME,
  DASH_TIME,
  DASH_COOLDOWN,
  DASH_BOOST,
  HIDE_TIME,
  STAGES,
  OBSTACLE_DEFS,
  CORN_W,
  HAYSTACK_W,
} from './config.js';
import { makeRng, pickWeighted, range } from './random.js';

const TURKEY_W = 46;
const TURKEY_H = 56;
const TURKEY_SLIDE_H = 30;
const FARMER_CATCH_UP = 3;

export function createWorld(seed = 20261128) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    screen: 'title',
    time: 0,
    distanceM: 0,
    score: 0,
    best: 0,
    lives: START_LIVES,
    gap: START_GAP,
    speed: BASE_SPEED,
    stageIndex: 0,
    banner: '',
    bannerTimer: 0,
    hideTimer: 0,
    dashCooldown: 0,
    inPuddle: false,
    spawnTimer: 1.2,
    shake: 0,
    turkey: {
      x: TURKEY_X,
      y: GROUND_Y,
      vy: 0,
      onGround: true,
      sliding: 0,
      dashing: 0,
      invuln: 0,
      stumble: 0,
      runPhase: 0,
    },
    obstacles: [],
    corns: [],
    haystacks: [],
    farmer: { runPhase: 0, reaching: false },
    stats: { jumps: 0, dashes: 0, smashed: 0, corns: 0, hides: 0 },
  };
}

export function stageOf(distanceM) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distanceM >= STAGES[i].fromM) index = i;
  }
  return index;
}

function turkeyBox(world) {
  const t = world.turkey;
  const h = t.sliding > 0 ? TURKEY_SLIDE_H : TURKEY_H;
  return { x: t.x - 14, y: t.y - h, w: TURKEY_W, h };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function spawnObstacle(world) {
  const stage = STAGES[world.stageIndex];
  const rng = world.rng;
  const weights = stage.kinds.map((kind) => {
    if (kind === 'corn') return [kind, 0.22];
    if (kind === 'haystack') return [kind, 0.07];
    return [kind, 1];
  });
  const kind = pickWeighted(rng, weights);
  const x = VIEW_W + range(rng, 40, 160);

  if (kind === 'corn') {
    const n = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i += 1) {
      world.corns.push({ x: x + i * 34, y: GROUND_Y - range(rng, 90, 170), taken: false });
    }
    return;
  }
  if (kind === 'haystack') {
    world.haystacks.push({ x, w: HAYSTACK_W, used: false });
    return;
  }

  const def = OBSTACLE_DEFS[kind];
  const obstacle = {
    kind,
    x,
    w: def.w,
    h: def.h,
    low: def.low,
    dashable: !!def.dashable,
    slow: !!def.slow,
    hot: !!def.hot,
    falling: !!def.falling,
    // A hanging obstacle (the washing line) floats above the ground: its
    // bottom edge sits just above a sliding turkey's head.
    y: kind === 'knife' ? -80 : def.hang ? GROUND_Y - 96 : GROUND_Y - def.h,
    vy: kind === 'knife' ? 0 : 0,
    stuck: false,
    ttl: kind === 'knife' ? 0 : Infinity,
    counted: false,
    hit: false,
  };
  world.obstacles.push(obstacle);

  // A corn arc over a jumpable obstacle rewards the jump.
  if (def.low && rng() < 0.5) {
    for (let i = 0; i < 3; i += 1) {
      world.corns.push({ x: x - 10 + i * 34, y: GROUND_Y - 150, taken: false });
    }
  }
}

function currentSpeed(world) {
  const stage = STAGES[world.stageIndex];
  let speed = Math.min(stage.speed, MAX_SPEED);
  if (world.turkey.stumble > 0) speed *= 0.55;
  if (world.turkey.dashing > 0) speed += DASH_BOOST;
  // A puddle slows the turkey while it wades through it (flagged by the
  // previous step's collision pass).
  if (world.inPuddle) speed *= 0.6;
  return speed;
}

function hurtTurkey(world, sfx) {
  const t = world.turkey;
  if (t.invuln > 0 || world.screen !== 'playing') return;
  world.lives -= 1;
  world.gap = Math.max(CATCH_GAP, world.gap - 30);
  t.stumble = STUMBLE_TIME;
  t.invuln = INVULN_TIME;
  world.shake = 0.35;
  if (sfx) sfx.hit();
  if (world.lives <= 0) endRun(world, 'caught', sfx);
}

function endRun(world, screen, sfx) {
  world.screen = screen;
  world.best = Math.max(world.best, world.score);
  if (sfx) {
    if (screen === 'escaped') sfx.win();
    else sfx.caught();
  }
}

export function startRun(world) {
  const seed = world.seed;
  const best = world.best;
  const fresh = createWorld(seed + 1);
  fresh.best = best;
  fresh.screen = 'playing';
  fresh.banner = STAGES[0].name;
  fresh.bannerTimer = 2.2;
  Object.keys(world).forEach((k) => delete world[k]);
  Object.assign(world, fresh);
}

// One fixed step. Input is the object from input.js (or the autopilot).
// sfx is { jump, dash, pickup, hide, hit, knife, shout, win, caught }
// or null for silence.
export function simulate(world, dt, input, sfx) {
  const t = world.turkey;
  const playing = world.screen === 'playing';
  world.time += dt;

  // Timers.
  if (t.stumble > 0) t.stumble -= dt;
  if (t.invuln > 0) t.invuln -= dt;
  if (t.sliding > 0) t.sliding -= dt;
  if (t.dashing > 0) t.dashing -= dt;
  if (world.dashCooldown > 0) world.dashCooldown -= dt;
  if (world.hideTimer > 0) world.hideTimer -= dt;
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.shake > 0) world.shake -= dt;

  // Jump, slide, dash.
  if (input.jumpPressed && t.onGround && playing) {
    t.vy = JUMP_VELOCITY;
    t.onGround = false;
    t.sliding = 0;
    world.stats.jumps += 1;
    if (sfx) sfx.jump();
  }
  if (input.down && t.onGround && playing) t.sliding = 0.45;
  if (input.dashPressed && world.dashCooldown <= 0 && playing) {
    t.dashing = DASH_TIME;
    world.dashCooldown = DASH_COOLDOWN;
    world.stats.dashes += 1;
    if (sfx) sfx.dash();
  }

  // Vertical physics.
  if (!t.onGround) {
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.onGround = true;
    }
  }

  // Speed, distance, score trickle.
  const speed = currentSpeed(world);
  world.speed = speed;
  t.runPhase += speed * dt * 0.055;
  if (playing) {
    world.distanceM += (speed * dt) / PX_PER_M;
    world.score += speed * dt * 0.06;
  }

  // The farmer: he runs a touch slower than a clean turkey, so a clean
  // run pulls away; every stumble lets him gain. While the turkey hides,
  // he stops and looks around.
  const farmerSpeed = speed * 0.985 + FARMER_CATCH_UP;
  if (world.hideTimer <= 0 && playing) {
    world.gap += (speed - farmerSpeed) * dt;
    world.gap = Math.min(MAX_GAP, Math.max(CATCH_GAP, world.gap));
  }
  world.farmer.runPhase += farmerSpeed * dt * 0.055;
  world.farmer.reaching = world.gap < 70;

  // Stage transitions.
  const nextStage = stageOf(world.distanceM);
  if (playing && nextStage !== world.stageIndex) {
    world.stageIndex = nextStage;
    world.score += STAGE_BONUS;
    world.banner = STAGES[nextStage].name;
    world.bannerTimer = 2.4;
    if (sfx) sfx.gobble();
  }

  // Spawning.
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnObstacle(world);
    const stage = STAGES[world.stageIndex];
    world.spawnTimer = range(world.rng, stage.spawnEvery[0], stage.spawnEvery[1]);
  }

  // Move everything left at the turkey's speed.
  const dx = speed * dt;
  for (const o of world.obstacles) {
    o.x -= dx;
    if (o.falling && !o.stuck) {
      o.vy += 2400 * dt;
      o.y += o.vy * dt;
      if (o.y >= GROUND_Y - o.h) {
        o.y = GROUND_Y - o.h;
        o.stuck = true;
        o.ttl = 1.4;
        if (sfx && playing) sfx.knife();
      }
    }
    if (o.stuck) o.ttl -= dt;
  }
  for (const c of world.corns) c.x -= dx;
  for (const h of world.haystacks) h.x -= dx;

  // Cull what scrolled past.
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80 && !(o.stuck && o.ttl <= 0));
  world.corns = world.corns.filter((c) => c.x > -40 && !c.taken);
  world.haystacks = world.haystacks.filter((h) => h.x + h.w > -80 && !h.used);

  if (!playing) return;

  // Collisions.
  const box = turkeyBox(world);
  let inPuddle = false;
  for (const o of world.obstacles) {
    if (o.hit) continue;
    if (o.falling && !o.stuck) continue; // Still in the air: no hitbox yet.
    const ob = { x: o.x, y: o.y, w: o.w, h: o.h };
    if (o.slow && overlaps(box, ob)) {
      inPuddle = true;
      continue;
    }
    if (overlaps(box, ob)) {
      if (t.dashing > 0 && o.dashable) {
        o.hit = true;
        world.stats.smashed += 1;
        world.score += 40;
        if (sfx) sfx.pickup();
        continue;
      }
      o.hit = true;
      hurtTurkey(world, sfx);
      if (world.screen !== 'playing') return;
    }
  }
  if (inPuddle) world.inPuddle = true;
  else world.inPuddle = false;

  // Corn pickups.
  for (const c of world.corns) {
    if (!c.taken && overlaps(box, { x: c.x - 8, y: c.y - 12, w: CORN_W, h: 24 })) {
      c.taken = true;
      world.score += CORN_SCORE;
      world.gap = Math.min(MAX_GAP, world.gap + 8);
      world.stats.corns += 1;
      if (sfx) sfx.pickup();
    }
  }

  // Haystack hides: run through golden hay to vanish for a moment.
  for (const h of world.haystacks) {
    if (!h.used && overlaps(box, { x: h.x, y: GROUND_Y - 64, w: h.w, h: 64 })) {
      h.used = true;
      world.hideTimer = HIDE_TIME;
      world.score += HAYSTACK_SCORE;
      world.stats.hides += 1;
      if (sfx) sfx.hide();
    }
  }

  // Passing an obstacle cleanly scores its value.
  for (const o of world.obstacles) {
    if (!o.counted && !o.hit && o.x + o.w < TURKEY_X - 60) {
      o.counted = true;
      world.score += OBSTACLE_DEFS[o.kind].score;
    }
  }

  // Win and lose.
  if (world.distanceM >= WIN_DISTANCE_M) {
    endRun(world, 'escaped', sfx);
    return;
  }
  if (world.gap <= CATCH_GAP) {
    if (sfx) sfx.shout();
    endRun(world, 'caught', sfx);
  }
}

// The demo that plays behind the title screen: a turkey running through
// the farmyard with the farmer far behind, never caught, never ending.
export function simulateTitle(world, dt) {
  const demoInput = {
    jumpPressed: false,
    dashPressed: false,
    down: false,
  };
  const ahead = world.obstacles
    .filter((o) => !o.falling && o.x > TURKEY_X && o.x < TURKEY_X + 260)
    .sort((a, b) => a.x - b.x)[0];
  if (ahead && world.turkey.onGround && ahead.x - TURKEY_X < 150) {
    demoInput.jumpPressed = true;
  }
  const screen = world.screen;
  world.screen = 'playing';
  simulate(world, dt, demoInput, null);
  world.screen = screen;
  world.lives = START_LIVES;
  world.gap = Math.max(world.gap, 120);
  world.distanceM = world.distanceM % 120;
  world.score = 0;
}
