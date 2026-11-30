// GAME-RENDERING-POSTPIPELINE-R003 — Pipeline toggle
// spec: GAME-RENDERING-POSTPIPELINE-R003

/** Pipeline toggle state. */
export interface PipelineToggleState {
  /** Whether the entire pipeline is enabled. */
  enabled: boolean;
  /** Whether individual effects can be toggled. */
  allowIndividualToggle: boolean;
}

const DEFAULT_STATE: PipelineToggleState = {
  enabled: true,
  allowIndividualToggle: true,
};

/** Reset state for testing. */
export function resetToggleStore(): void {
  _state = { ...DEFAULT_STATE };
}

let _state: PipelineToggleState = { ...DEFAULT_STATE };

/**
 * Toggle the entire post-processing pipeline on or off.
 * @param enabled - True to enable, false to disable.
 */
export function togglePipeline(enabled: boolean): void {
  _state.enabled = enabled;
}

/**
 * Toggle individual effect toggling.
 * @param enabled - Whether to allow individual effect toggles.
 */
export function toggleIndividualToggles(enabled: boolean): void {
  _state.allowIndividualToggle = enabled;
}

/**
 * Check if the pipeline is enabled.
 */
export function isPipelineEnabled(): boolean {
  return _state.enabled;
}

/**
 * Check if individual effects can be toggled.
 */
export function areIndividualTogglesEnabled(): boolean {
  return _state.allowIndividualToggle;
}

/**
 * Get the current toggle state.
 */
export function getPipelineToggleState(): PipelineToggleState {
  return { ..._state };
}

/**
 * Reset pipeline toggle state to defaults.
 */
export function resetPipelineToggles(): void {
  _state = { ...DEFAULT_STATE };
}
