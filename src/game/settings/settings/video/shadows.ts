// GAME-SETTINGS-VIDEO-R005 — Shadow toggle

/** Shadow rendering modes. */
export const ShadowMode = {
  Off: 'off',
  Soft: 'soft',
  Hard: 'hard',
} as const;
export type ShadowMode = (typeof ShadowMode)[keyof typeof ShadowMode];

/** Internal shadow state. */
interface ShadowState {
  mode: ShadowMode;
  onChange: ((mode: ShadowMode) => void) | null;
}

const state: ShadowState = {
  mode: ShadowMode.Soft,
  onChange: null,
};

/** Toggle shadow rendering between on and off. */
export function toggleShadows(force?: boolean): boolean {
  const next = force !== undefined ? force : state.mode !== ShadowMode.Off;
  state.mode = next ? ShadowMode.Soft : ShadowMode.Off;
  state.onChange?.(state.mode);
  return next;
}

/** Set the shadow rendering mode. */
export function setShadowMode(mode: ShadowMode): ShadowMode {
  state.mode = mode;
  state.onChange?.(state.mode);
  return state.mode;
}

/** Get the current shadow mode. */
export function getShadowMode(): ShadowMode {
  return state.mode;
}

/** Check if shadows are currently enabled. */
export function areShadowsEnabled(): boolean {
  return state.mode !== ShadowMode.Off;
}

/** Register a callback fired when shadows change. */
export function onShadowChange(callback: (mode: ShadowMode) => void): void {
  state.onChange = callback;
}
