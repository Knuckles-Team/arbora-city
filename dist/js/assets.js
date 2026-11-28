// Startup-verified pinned asset bytes, shared between the verifier
// (js/main.js) and the 3D renderer so each pinned file is fetched exactly
// once on load (ACITY-R013 + ACITY-R018). Generated assets admitted in
// phase 3 are pinned the same way and ride the same cache.

const verified = new Map();

export function pinBytes(path, buf) {
  verified.set(path, buf);
}

export function pinnedBytes(path) {
  return verified.get(path) ?? null;
}
