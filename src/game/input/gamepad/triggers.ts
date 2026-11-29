// GAME-INPUT-GAMEPAD-R004 — Read triggers

/** Represents the state of an analog trigger. */
export interface TriggerState {
  /** Current value: 0.0 (released) to 1.0 (fully pressed). */
  value: number;
  /** Whether the trigger is fully pressed. */
  fullyPressed: boolean;
  /** Whether the trigger was just pressed this frame. */
  justPressed: boolean;
  /** Whether the trigger was just released this frame. */
  justReleased: boolean;
}

/** Default trigger threshold for "fully pressed" detection. */
export const TRIGGER_FULL_THRESHOLD = 0.95;

/**
 * Read an analog trigger value from a gamepad.
 * @param value - Raw trigger value from the gamepad (0.0 to 1.0)
 * @param previousValue - Previous frame's value (for edge detection)
 * @param fullThreshold - Threshold for "fully pressed" detection
 * @returns TriggerState with current and edge information
 */
export function readTrigger(value: number, previousValue: number = 0, fullThreshold: number = TRIGGER_FULL_THRESHOLD): TriggerState {
  const clampedValue = Math.max(0.0, Math.min(1.0, value));
  const fullyPressed = clampedValue >= fullThreshold;
  const justPressed = !previousValue && clampedValue > 0;
  const justReleased = previousValue > 0 && clampedValue === 0;

  return {
    value: clampedValue,
    fullyPressed,
    justPressed,
    justReleased,
  };
}

/**
 * Read left and right trigger states from a gamepad.
 * @param gamepad - Gamepad object
 * @param previousState - Previous trigger state (for edge detection)
 * @returns { left: TriggerState, right: TriggerState }
 */
export function readTriggers(
  gamepad: Gamepad,
  previousState: { left: number; right: number } = { left: 0, right: 0 },
): { left: TriggerState; right: TriggerState } {
  const leftRaw = gamepad.buttons[6]?.value ?? 0;
  const rightRaw = gamepad.buttons[7]?.value ?? 0;

  const leftState = readTrigger(leftRaw, previousState.left);
  const rightState = readTrigger(rightRaw, previousState.right);

  return { left: leftState, right: rightState };
}

/**
 * Calculate the effective value from both triggers for asymmetrical input.
 * Returns a value between -1 and 1: negative = left dominant, positive = right dominant.
 */
export function calculateTriggerDelta(leftValue: number, rightValue: number): number {
  return rightValue - leftValue;
}

/**
 * Check if a trigger is partially pressed (between 0 and the full threshold).
 */
export function isTriggerPartial(value: number, fullThreshold: number = TRIGGER_FULL_THRESHOLD): boolean {
  return value > 0 && value < fullThreshold;
}
