// GAME-RENDERING-SHADOWS-R008 — Shadow toggle
// spec: GAME-RENDERING-SHADOWS-R008

/** Shadow system state. */
export interface ShadowToggleState {
  /** Whether all shadows are enabled. */
  enabled: boolean;
  /** Whether individual object casting is enabled. */
  castEnabled: boolean;
  /** Whether individual surfaces receive shadows. */
  receiveEnabled: boolean;
  /** Whether cascades are enabled. */
  cascadesEnabled: boolean;
  /** Whether filtering is applied. */
  filteringEnabled: boolean;
}

const DEFAULT_STATE: ShadowToggleState = {
  enabled: true,
  castEnabled: true,
  receiveEnabled: true,
  cascadesEnabled: true,
  filteringEnabled: true,
};

let _state: ShadowToggleState = { ...DEFAULT_STATE };

/**
 * Toggle all shadows on or off.
 * @param enabled - True to enable all shadows, false to disable.
 */
export function toggleAllShadows(enabled: boolean): void {
  _state.enabled = enabled;
  _state.castEnabled = enabled;
  _state.receiveEnabled = enabled;
  _state.cascadesEnabled = enabled;
  _state.filteringEnabled = enabled;
}

/**
 * Toggle individual shadow casting.
 * @param enabled - True to enable casting, false to disable.
 */
export function toggleShadowCasting(enabled: boolean): void {
  _state.castEnabled = enabled;
}

/**
 * Toggle shadow receiving on surfaces.
 * @param enabled - True to enable receiving, false to disable.
 */
export function toggleShadowReceiving(enabled: boolean): void {
  _state.receiveEnabled = enabled;
}

/**
 * Toggle shadow cascades.
 * @param enabled - True to enable cascades, false to disable.
 */
export function toggleShadowCascades(enabled: boolean): void {
  _state.cascadesEnabled = enabled;
}

/**
 * Toggle shadow filtering.
 * @param enabled - True to enable filtering, false to disable.
 */
export function toggleShadowFiltering(enabled: boolean): void {
  _state.filteringEnabled = enabled;
}

/**
 * Check if shadows are globally enabled.
 */
export function areShadowsEnabled(): boolean {
  return _state.enabled;
}

/**
 * Check if individual casting is enabled.
 */
export function isCastingEnabled(): boolean {
  return _state.enabled && _state.castEnabled;
}

/**
 * Check if shadow receiving is enabled.
 */
export function isReceivingEnabled(): boolean {
  return _state.enabled && _state.receiveEnabled;
}

/**
 * Get the full toggle state.
 */
export function getShadowToggleState(): ShadowToggleState {
  return { ..._state };
}

/**
 * Reset all toggle settings to defaults.
 */
export function resetShadowToggles(): void {
  _state = { ...DEFAULT_STATE };
}
