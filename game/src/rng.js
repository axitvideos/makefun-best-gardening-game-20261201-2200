// Sunpatch Garden — small deterministic random helpers.
// One seeded stream drives the whole 28-day forecast, so a fresh game
// always opens under the same sky and the screenshots never surprise us.

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    // Integer in [0, count).
    int(count) {
      return Math.floor(next() * count);
    },
    // True with probability p (0..1).
    chance(p) {
      return next() < p;
    },
    // One element of a non-empty array.
    pick(items) {
      return items[Math.floor(next() * items.length)];
    },
    // A value in [min, max).
    range(min, max) {
      return min + next() * (max - min);
    },
  };
}

// A stable 32-bit hash of a short string, for deriving per-plot seeds.
export function hashString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
