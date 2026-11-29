// GAME-AUDIO-MUTE-R003 — Show mute indicator on HUD

/** Mute indicator state. */
export interface MuteIndicatorState {
  visible: boolean;
  icon: string;
  label: string;
}

const DEFAULT_INDICATOR: MuteIndicatorState = {
  visible: false,
  icon: '',
  label: '',
};

/** Current mute indicator state. */
let indicatorState: MuteIndicatorState = { ...DEFAULT_INDICATOR };

/**
 * Create the mute indicator based on the current mute state.
 * @param muted — whether audio is muted
 */
export function updateIndicator(muted: boolean): void {
  indicatorState = {
    visible: true,
    icon: muted ? '🔇' : '🔊',
    label: muted ? 'Audio Muted' : 'Audio Unmuted',
  };
}

/**
 * Show the mute indicator.
 */
export function showIndicator(): void {
  indicatorState.visible = true;
}

/**
 * Hide the mute indicator.
 */
export function hideIndicator(): void {
  indicatorState.visible = false;
}

/**
 * Get the current indicator state.
 */
export function getIndicatorState(): MuteIndicatorState {
  return { ...indicatorState };
}

/**
 * Check whether the indicator is currently visible.
 */
export function isIndicatorVisible(): boolean {
  return indicatorState.visible;
}
