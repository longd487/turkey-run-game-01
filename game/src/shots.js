// Gobble Dash — the screenshot scenes behind ?shot=title|farm|kitchen|
// escaped. Each one plays the real rules forward from a fresh world for a
// fixed stretch, steered by the autopilot, so the frame is what a real
// game reaches and the same seed always gives the same frame. If the
// autopilot cannot finish a scene, the scene falls back to the next seed,
// and the escaped scene falls back to the caught end screen.
import { createWorld, simulate, simulateTitle, startRun } from './world.js';
import { autopilotInput } from './input.js';

const STEP = 1 / 60;

// Step the world with the autopilot until `until` says stop or the run
// ends. Returns the world.
function runWithAutopilot(world, maxSteps, until) {
  for (let i = 0; i < maxSteps; i += 1) {
    if (until && until(world)) break;
    if (world.screen !== 'playing') break;
    simulate(world, STEP, autopilotInput(world), null);
  }
  return world;
}

function stageTitle() {
  const demo = createWorld(20261128);
  for (let i = 0; i < 180; i += 1) simulateTitle(demo, STEP);
  return demo;
}

function stageRun(targetM, wantWin) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const run = createWorld(20261128 + attempt * 7919);
    startRun(run);
    runWithAutopilot(run, 60 * 60 * 4, (w) => w.distanceM >= targetM);
    if (wantWin) {
      if (run.screen === 'escaped') return run;
      continue;
    }
    if (run.screen === 'playing' && run.distanceM >= targetM) {
      // Two more seconds so the frame settles mid-action.
      runWithAutopilot(run, 120, null);
      if (run.screen === 'playing') return run;
    }
  }
  return null;
}

function stageCaught() {
  const doomed = createWorld(7);
  startRun(doomed);
  const idle = { jumpPressed: false, dashPressed: false, down: false };
  for (let i = 0; i < 60 * 60; i += 1) {
    if (doomed.screen !== 'playing') break;
    simulate(doomed, STEP, idle, null);
  }
  return doomed;
}

// Set `world` to the named scene and return the world to draw. Any
// unknown name stages the title scene.
export function stageShot(world, name) {
  void world;
  if (name === 'title') return stageTitle();
  if (name === 'farm') return stageRun(40, false) ?? stageCaught();
  if (name === 'kitchen') return stageRun(830, false) ?? stageCaught();
  if (name === 'escaped') return stageRun(1200, true) ?? stageCaught();
  return stageTitle();
}
