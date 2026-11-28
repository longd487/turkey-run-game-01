// Gobble Dash — tuning constants. One place for every number that shapes
// how the escape feels, so a balance pass touches this file and no other.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 470;
export const TURKEY_X = 200;
export const GRAVITY = 2400;
export const JUMP_VELOCITY = -1050;
export const BASE_SPEED = 265;
export const MAX_SPEED = 430;
export const SPEED_PER_STAGE = 55;
export const WIN_DISTANCE_M = 1200;
export const PX_PER_M = 50;
export const START_LIVES = 3;
export const START_GAP = 150;
export const MAX_GAP = 300;
export const CATCH_GAP = 0;
export const CORN_SCORE = 25;
export const HAYSTACK_SCORE = 50;
export const STAGE_BONUS = 250;
export const STUMBLE_TIME = 0.6;
export const INVULN_TIME = 1.2;
export const DASH_TIME = 0.28;
export const DASH_COOLDOWN = 2.0;
export const DASH_BOOST = 260;
export const HIDE_TIME = 2.0;

// The three stretches of the run: farmyard, barn, kitchen. Each stage
// raises the speed and the spawn rate and unlocks new hazards.
export const STAGES = [
  {
    name: 'Farmyard',
    fromM: 0,
    speed: 265,
    spawnEvery: [0.95, 1.55],
    kinds: ['fence', 'haybale', 'puddle', 'corn', 'haystack'],
  },
  {
    name: 'Barn',
    fromM: 400,
    speed: 320,
    spawnEvery: [0.8, 1.35],
    kinds: ['fence', 'haybale', 'crate', 'knife', 'branch', 'puddle', 'corn', 'haystack'],
  },
  {
    name: 'Kitchen',
    fromM: 800,
    speed: 375,
    spawnEvery: [0.65, 1.15],
    kinds: ['crate', 'knife', 'oven', 'branch', 'puddle', 'corn', 'haystack'],
  },
];

// Sizes are in logical pixels. Height is what a jump must clear; a slide
// passes anything marked low.
export const OBSTACLE_DEFS = {
  fence: { w: 34, h: 46, low: true, score: 10 },
  haybale: { w: 56, h: 52, low: true, dashable: true, score: 15 },
  puddle: { w: 96, h: 10, low: true, slow: true, score: 5 },
  crate: { w: 52, h: 84, low: false, score: 20 },
  oven: { w: 132, h: 62, low: true, hot: true, score: 30 },
  knife: { w: 14, h: 58, low: true, falling: true, score: 25 },
  // The washing line hangs overhead: a standing turkey runs into the
  // sheet, a sliding turkey passes under it.
  branch: { w: 70, h: 64, low: false, hang: true, score: 20 },
};

export const CORN_W = 26;
export const HAYSTACK_W = 84;
