// Gobble Dash — keyboard and mouse input. The game reads a plain state
// object each step (held keys plus edge-triggered presses), so the same
// simulation can be driven by a real player or by the autopilot in shots.
import { GRAVITY, JUMP_VELOCITY } from './config.js';
export function createInput() {
  return {
    up: false,
    down: false,
    dash: false,
    jumpPressed: false,
    dashPressed: false,
    anyPressed: false,
    pausePressed: false,
    mutePressed: false,
    restartPressed: false,
    mouseX: 0,
    mouseY: 0,
    mousePressed: false,
  };
}

// Edge-triggered presses are consumed by the simulation once per step;
// call this at the end of each step so a press never fires twice.
export function consumeEdges(input) {
  input.jumpPressed = false;
  input.dashPressed = false;
  input.anyPressed = false;
  input.pausePressed = false;
  input.mutePressed = false;
  input.restartPressed = false;
  input.mousePressed = false;
}

// Bind the listeners to a canvas element and a state object. Returns a
// cleanup function. Arrow keys and space are captured so the page never
// scrolls while the game runs.
export function bindInput(canvas, input) {
  function onKeyDown(event) {
    const code = event.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
      input.up = true;
      input.jumpPressed = true;
      input.anyPressed = true;
    }
    if (code === 'ArrowDown' || code === 'KeyS') {
      input.down = true;
      input.anyPressed = true;
    }
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyD') {
      input.dash = true;
      input.dashPressed = true;
      input.anyPressed = true;
    }
    if (code === 'Enter') input.anyPressed = true;
    if (code === 'KeyP') input.pausePressed = true;
    if (code === 'KeyM') input.mutePressed = true;
    if (code === 'KeyR') input.restartPressed = true;
  }

  function onKeyUp(event) {
    const code = event.code;
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') input.up = false;
    if (code === 'ArrowDown' || code === 'KeyS') input.down = false;
    if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyD') input.dash = false;
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = event.clientX - rect.left;
    input.mouseY = event.clientY - rect.top;
    input.mousePressed = true;
    input.anyPressed = true;
    input.jumpPressed = true;
  }

  function onPointerMove(event) {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = event.clientX - rect.left;
    input.mouseY = event.clientY - rect.top;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);

  return function unbind() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
  };
}

// A scripted input for deterministic replays: the autopilot answers the
// same questions a player would, from the world state alone.
export function autopilotInput(world) {
  const input = createInput();
  const turkey = world.turkey;
  const tx = turkey.x;
  const ahead = world.obstacles
    .filter((o) => o.x + o.w > tx - 10 && o.x < tx + 320)
    .sort((a, b) => a.x - b.x)[0];
  if (!ahead) return input;
  const gap = ahead.x - tx;
  if (ahead.kind === 'puddle') return input; // Puddles are safe to run through.
  if (ahead.kind === 'branch') {
    // The washing line hangs overhead: slide under it.
    if (gap < 170) input.down = true;
    return input;
  }
  if (ahead.falling && !ahead.stuck) return input; // No hitbox while it falls.
  // Already dashing at a smashable bale: ride the dash through it.
  if (turkey.dashing > 0 && ahead.dashable) return input;
  // Smash a hay bale with a dash when close and the dash is ready.
  if (ahead.dashable && world.dashCooldown <= 0 && gap < 100) {
    input.dashPressed = true;
    return input;
  }
  // Jump so the obstacle passes under the turkey while its feet are
  // above the obstacle's top: the feet clear height h between the two
  // roots of |v|*t - g*t^2/2 = h, so the jump must start when the gap is
  // at most speed * t2 - width - a margin, and after the obstacle is
  // still ahead of the turkey's chest.
  const vJump = Math.abs(JUMP_VELOCITY);
  const disc = vJump * vJump - 2 * GRAVITY * ahead.h;
  const t2 = disc > 0 ? (vJump + Math.sqrt(disc)) / GRAVITY : 0.8;
  const trigger = Math.max(36, world.speed * t2 - ahead.w - 24);
  if (turkey.onGround && gap <= trigger && gap > 30) input.jumpPressed = true;
  return input;
}
