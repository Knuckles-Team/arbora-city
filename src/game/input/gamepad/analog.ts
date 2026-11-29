// GAME-INPUT-GAMEPAD-R003 — Read analog sticks

/** Represents the state of an analog stick. */
export interface AnalogStickState {
  /** X position: -1.0 (left) to 1.0 (right). */
  x: number;
  /** Y position: -1.0 (up) to 1.0 (down) in game coordinates. */
  y: number;
  /** Magnitude of the stick deflection: 0.0 to 1.0. */
  magnitude: number;
  /** Whether the stick is within the dead zone (considered neutral). */
  isNeutral: boolean;
}

/** Default dead zone threshold for analog sticks. */
export const DEFAULT_ANALOG_DEAD_ZONE = 0.15;

/**
 * Read analog stick values from a gamepad, applying dead zone filtering.
 * @param axisIndex - The axis index to read (0 = left stick X, 1 = left stick Y, etc.)
 * @param value - Raw axis value from the gamepad (-1.0 to 1.0)
 * @param deadZone - Dead zone threshold (default: 0.15)
 * @returns AnalogStickState with filtered value
 */
export function readAnalogStick(axisIndex: number, value: number, deadZone: number = DEFAULT_ANALOG_DEAD_ZONE): AnalogStickState {
  const clampedValue = Math.max(-1.0, Math.min(1.0, value));
  const magnitude = Math.abs(clampedValue);
  const isNeutral = magnitude < deadZone;
  const deadZoneValue = isNeutral ? 0 : clampedValue;

  return {
    x: axisIndex % 2 === 0 ? deadZoneValue : 0,
    y: axisIndex % 2 === 1 ? -deadZoneValue : 0,
    magnitude,
    isNeutral,
  };
}

/**
 * Read a pair of stick values (X and Y) from a gamepad.
 * @param gamepad - Gamepad object with axes array
 * @param stickIndex - Which stick to read (0 = left, 1 = right)
 * @param deadZone - Dead zone threshold
 * @returns Combined X/Y stick state
 */
export function readStickPair(gamepad: Gamepad, stickIndex: number, deadZone: number = DEFAULT_ANALOG_DEAD_ZONE): { x: number; y: number; magnitude: number; isNeutral: boolean } {
  const baseAxis = stickIndex * 2;
  const xRaw = gamepad.axes[baseAxis] ?? 0;
  const yRaw = gamepad.axes[baseAxis + 1] ?? 0;

  const xFiltered = Math.abs(xRaw) < deadZone ? 0 : Math.max(-1.0, Math.min(1.0, xRaw));
  const yFiltered = Math.abs(yRaw) < deadZone ? 0 : Math.max(-1.0, Math.min(1.0, yRaw));

  const magnitude = Math.sqrt(xFiltered * xFiltered + yFiltered * yFiltered);
  const isNeutral = magnitude === 0;

  return { x: xFiltered, y: -yFiltered, magnitude, isNeutral };
}

/**
 * Check if an analog stick is active (outside dead zone).
 */
export function isStickActive(value: number, deadZone: number = DEFAULT_ANALOG_DEAD_ZONE): boolean {
  return Math.abs(value) >= deadZone;
}

/**
 * Get the direction vector from a stick pair.
 */
export function getStickDirection(x: number, y: number): { dx: number; dy: number } {
  const length = Math.sqrt(x * x + y * y);
  if (length === 0) return { dx: 0, dy: 0 };
  return { dx: x / length, dy: y / length };
}
