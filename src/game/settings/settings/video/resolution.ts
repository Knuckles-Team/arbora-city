// GAME-SETTINGS-VIDEO-R002 — Resolution setting

/** A screen resolution with width and height. */
export interface Resolution {
  width: number;
  height: number;
}

/** Common preset resolutions. */
export const PRESET_RESOLUTIONS: Resolution[] = [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 3840, height: 2160 },
];

/** Internal resolution state. */
interface ResolutionState {
  current: Resolution;
  scaling: number; // render scale 0.5 – 2.0
  onChange: ((resolution: Resolution, scaling: number) => void) | null;
}

const state: ResolutionState = {
  current: { width: 1920, height: 1080 },
  scaling: 1.0,
  onChange: null,
};

/** Set resolution to a preset value. Returns the applied resolution. */
export function setResolution(width: number, height: number): Resolution {
  // Clamp to reasonable bounds
  const clampedWidth = Math.max(320, Math.min(width, 7680));
  const clampedHeight = Math.max(240, Math.min(height, 4320));
  state.current = { width: clampedWidth, height: clampedHeight };
  state.onChange?.(state.current, state.scaling);
  return state.current;
}

/** Set resolution by index into the preset list. */
export function setPresetResolution(index: number): Resolution {
  if (index < 0 || index >= PRESET_RESOLUTIONS.length) {
    throw new Error(`Invalid preset index: ${index}`);
  }
  const res = PRESET_RESOLUTIONS[index];
  state.current = { ...res };
  state.onChange?.(state.current, state.scaling);
  return state.current;
}

/** Set render scale (0.5 to 2.0). */
export function setScaling(scaling: number): number {
  state.scaling = Math.max(0.5, Math.min(scaling, 2.0));
  state.onChange?.(state.current, state.scaling);
  return state.scaling;
}

/** Get the current resolution. */
export function getResolution(): Resolution {
  return state.current;
}

/** Get the current render scale. */
export function getScaling(): number {
  return state.scaling;
}

/** Register a callback fired when resolution changes. */
export function onResolutionChange(callback: (resolution: Resolution, scaling: number) => void): void {
  state.onChange = callback;
}
