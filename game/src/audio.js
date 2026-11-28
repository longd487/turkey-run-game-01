// Gobble Dash — every sound is synthesised with WebAudio, so the game
// ships no audio files and plays with the network off. The context is
// created lazily on the first user gesture (browsers block audio before
// that) and every call is a no-op until then, so headless runs never crash.
let ctx = null;
let muted = false;
let musicTimer = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
}

export function setMuted(value) {
  muted = value;
  if (muted) stopMusic();
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, slideTo, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, lowpass, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t0);
}

// The turkey's own voice: a quick two-syllable gobble.
export function gobble() {
  tone(320, 0.09, 'square', 0.12, 180);
  tone(420, 0.12, 'square', 0.12, 240, 0.09);
  tone(300, 0.08, 'square', 0.1, 200, 0.2);
}

export function jumpSound() {
  tone(280, 0.16, 'sine', 0.14, 620);
}

export function dashSound() {
  noiseBurst(0.18, 0.16, 2400);
  tone(180, 0.14, 'sawtooth', 0.07, 420);
}

export function pickupSound() {
  tone(880, 0.09, 'sine', 0.12);
  tone(1318, 0.12, 'sine', 0.12, undefined, 0.07);
}

export function hideSound() {
  tone(523, 0.12, 'triangle', 0.1);
  tone(659, 0.12, 'triangle', 0.1, undefined, 0.1);
  tone(784, 0.18, 'triangle', 0.1, undefined, 0.2);
}

export function hitSound() {
  noiseBurst(0.22, 0.28, 900);
  tone(140, 0.25, 'sawtooth', 0.18, 60);
}

export function knifeSound() {
  tone(1800, 0.3, 'sine', 0.05, 300);
}

export function farmerShout() {
  tone(110, 0.35, 'sawtooth', 0.16, 90);
  tone(98, 0.3, 'sawtooth', 0.14, 70, 0.15);
}

export function winFanfare() {
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.14, undefined, i * 0.11));
}

export function caughtSound() {
  const notes = [392, 370, 349, 311];
  notes.forEach((n, i) => tone(n, 0.3, 'triangle', 0.13, undefined, i * 0.22));
}

// A light banjo-ish pluck loop that starts once the run begins.
export function startMusic() {
  if (!ctx || muted || musicTimer !== null) return;
  const pattern = [392, 0, 523, 0, 659, 0, 523, 392, 330, 0, 392, 0, 523, 587, 0, 0];
  let step = 0;
  musicTimer = setInterval(() => {
    if (muted) return;
    const note = pattern[step % pattern.length];
    step += 1;
    if (note) tone(note, 0.14, 'triangle', 0.045);
  }, 150);
}

export function stopMusic() {
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
