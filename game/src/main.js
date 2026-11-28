// Gobble Dash — boot and the game loop. The screen state machine lives
// here: title, playing, paused, caught, escaped. The world simulation
// lives in world.js, the drawing in render.js and hud.js, the sounds in
// audio.js — this file only wires them together and steps time.
import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, simulate, simulateTitle, startRun } from './world.js';
import { createInput, bindInput, consumeEdges } from './input.js';
import { drawScene } from './render.js';
import { drawHud, drawTitle, drawPaused, drawEnd } from './hud.js';
import { stageShot } from './shots.js';
import * as audio from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW_W * dpr);
  canvas.height = Math.round(VIEW_H * dpr);
  // Letterbox the 16:9 game inside the window instead of stretching it.
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

let world = createWorld(20261128);
const input = createInput();
bindInput(canvas, input);

const sfx = {
  jump: () => audio.jumpSound(),
  dash: () => audio.dashSound(),
  pickup: () => audio.pickupSound(),
  hide: () => audio.hideSound(),
  hit: () => audio.hitSound(),
  knife: () => audio.knifeSound(),
  shout: () => audio.farmerShout(),
  gobble: () => audio.gobble(),
  win: () => audio.winFanfare(),
  caught: () => audio.caughtSound(),
};

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

let last = performance.now();
let accumulator = 0;
const STEP = 1 / 60;

function frame(now) {
  const elapsed = Math.min((now - last) / 1000, 0.1);
  last = now;

  if (input.mutePressed) {
    audio.setMuted(!audio.isMuted());
  }

  if (world.screen === 'title') {
    if (input.anyPressed || input.mousePressed) {
      audio.ensureAudio();
      audio.gobble();
      audio.startMusic();
      startRun(world);
      announce('The run begins. Jump the fences, dodge the knives, reach the forest.');
    } else {
      simulateTitle(world, elapsed);
    }
  } else if (world.screen === 'playing') {
    if (input.pausePressed) {
      world.screen = 'paused';
      announce('Paused.');
    } else {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        simulate(world, STEP, input, sfx);
        consumeEdges(input);
        accumulator -= STEP;
        if (world.screen !== 'playing') break;
      }
      if (world.screen === 'escaped') {
        audio.stopMusic();
        announce(`Escaped! You reached the forest with ${Math.floor(world.score)} points.`);
      } else if (world.screen === 'caught') {
        audio.stopMusic();
        announce(`Caught by the farmer after ${Math.floor(world.distanceM)} metres.`);
      }
    }
  } else if (world.screen === 'paused') {
    if (input.pausePressed || input.anyPressed) {
      world.screen = 'playing';
      announce('Running again.');
    }
  } else if (world.screen === 'caught' || world.screen === 'escaped') {
    if (input.restartPressed || input.mousePressed || input.anyPressed) {
      audio.ensureAudio();
      audio.gobble();
      audio.startMusic();
      startRun(world);
      announce('The run begins. Jump the fences, dodge the knives, reach the forest.');
    }
  }
  consumeEdges(input);

  drawFrame();
  requestAnimationFrame(frame);
}

function drawFrame() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  else if (world.screen === 'paused') {
    drawHud(ctx, world);
    drawPaused(ctx);
  } else if (world.screen === 'caught') drawEnd(ctx, world, false);
  else if (world.screen === 'escaped') drawEnd(ctx, world, true);
  else drawHud(ctx, world);
}

announce('Gobble Dash. Press space or click to run from the farmer.');

// Screenshot mode: ?shot=title|farm|kitchen|escaped stages one frozen
// frame of the real game and draws it once, for the entry's screenshots.
const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) {
  world = stageShot(world, shotName);
  drawFrame();
  document.title = `Gobble Dash — shot ${shotName}`;
} else {
  requestAnimationFrame(frame);
}
