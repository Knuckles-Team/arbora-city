// GAME-SETTINGS-VIDEO-R006 — Anti-aliasing toggle

/** Anti-aliasing techniques the renderer can use. */
export const AntiAliasMode = {
  Off: 'off',
  Fxaa: 'fxaa',
  Smaa: 'smaa',
  Taa: 'taa',
} as const;
export type AntiAliasMode = (typeof AntiAliasMode)[keyof typeof AntiAliasMode];

/** Internal AA state. */
interface AaState {
  mode: AntiAliasMode;
  onChange: ((mode: AntiAliasMode) => void) | null;
}

const state: AaState = {
  mode: AntiAliasMode.Fxaa,
  onChange: null,
};

/** Toggle anti-aliasing on or off. */
export function toggleAntiAlias(force?: boolean): boolean {
  const next = force !== undefined ? force : state.mode !== AntiAliasMode.Off;
  state.mode = next ? AntiAliasMode.Fxaa : AntiAliasMode.Off;
  state.onChange?.(state.mode);
  return next;
}

/** Set the anti-aliasing mode. */
export function setAaMode(mode: AntiAliasMode): AntiAliasMode {
  state.mode = mode;
  state.onChange?.(state.mode);
  return state.mode;
}

/** Get the current anti-aliasing mode. */
export function getAaMode(): AntiAliasMode {
  return state.mode;
}

/** Check if anti-aliasing is currently enabled. */
export function isAntiAliasEnabled(): boolean {
  return state.mode !== AntiAliasMode.Off;
}

/** Register a callback fired when AA changes. */
export function onAaChange(callback: (mode: AntiAliasMode) => void): void {
  state.onChange = callback;
}
