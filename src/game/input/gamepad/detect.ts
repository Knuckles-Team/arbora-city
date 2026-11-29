// GAME-INPUT-GAMEPAD-R001 — Detect a connected gamepad

/** Represents a connected gamepad with its mapping info. */
export interface ConnectedGamepad {
  /** Index of the gamepad. */
  index: number;
  /** Gamepad id / name. */
  id: string;
  /** Number of axes. */
  axisCount: number;
  /** Number of buttons. */
  buttonCount: number;
  /** Whether the gamepad is currently connected. */
  connected: boolean;
}

/**
 * Detect connected gamepads using the Gamepad API.
 * Returns an array of ConnectedGamepad descriptions.
 * Note: In a real browser, this uses navigator.getGamepads().
 * For testing, callers can mock this with a polyfill.
 */
export function detectGamepads(): ConnectedGamepad[] {
  // In the browser, navigator.getGamepads() returns a GamePadList.
  // Here we use a type-safe wrapper.
  if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
    const gamepads: readonly (Gamepad | null)[] | null = navigator.getGamepads();
    if (!gamepads) return [];
    return gamepads
      .map((gp, index) => {
        if (!gp) return null;
        return {
          index,
          id: gp.id || `Gamepad ${index}`,
          axisCount: gp.axes.length,
          buttonCount: gp.buttons.length,
          connected: gp.connected,
        };
      })
      .filter((gp): gp is ConnectedGamepad => gp !== null && gp.connected);
  }
  return [];
}

/** Check if any gamepad is connected. */
export function hasConnectedGamepad(): boolean {
  return detectGamepads().length > 0;
}

/** Check if a specific gamepad index is connected. */
export function isGamepadConnected(index: number): boolean {
  const gamepads = detectGamepads();
  return gamepads.some((gp) => gp.index === index);
}

/**
 * Get the number of connected gamepads.
 * Supports up to four gamepads.
 */
export function getGamepadCount(): number {
  return detectGamepads().length;
}
