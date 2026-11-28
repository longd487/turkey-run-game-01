// Gobble Dash — a tiny seeded random generator (mulberry32) so a run can be
// replayed exactly from its seed. The screenshot scenes and the autopilot
// both lean on this: same seed, same farm, same frame.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one entry from a weighted list of [value, weight] pairs.
export function pickWeighted(rng, entries) {
  let total = 0;
  for (const [, weight] of entries) total += weight;
  let roll = rng() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return value;
  }
  return entries[entries.length - 1][0];
}

// A float between low and high, inclusive of low.
export function range(rng, low, high) {
  return low + rng() * (high - low);
}
