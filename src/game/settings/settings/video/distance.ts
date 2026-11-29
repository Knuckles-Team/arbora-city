// GAME-SETTINGS-VIDEO-R004 — Render distance setting

/** Internal render distance state. */
interface DistanceState {
  value: number; // number of tiles to render from player
  onChange: ((value: number) => void) | null;
}

const state: DistanceState = {
  value: 40, // default middle-range
  onChange: null,
};

/** Minimum and maximum allowed render distance in tiles. */
const MIN_DISTANCE = 10;
const MAX_DISTANCE = 100;

/** Set the render distance in tiles. Returns the applied value. */
export function setRenderDistance(tiles: number): number {
  const clamped = Math.max(MIN_DISTANCE, Math.min(tiles, MAX_DISTANCE));
  state.value = clamped;
  state.onChange?.(state.value);
  return state.value;
}

/** Get the current render distance. */
export function getRenderDistance(): number {
  return state.value;
}

/** Register a callback fired when render distance changes. */
export function onRenderDistanceChange(callback: (value: number) => void): void {
  state.onChange = callback;
}
