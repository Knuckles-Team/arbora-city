// GAME-INPUT-GAMEPAD-R005 — Trigger vibration

/** Vibration effect parameters. */
export interface VibrationEffect {
  /** Duration of the vibration in milliseconds. */
  duration: number;
  /** Left motor strength: 0.0 (off) to 1.0 (full). */
  leftStrength: number;
  /** Right motor strength: 0.0 (off) to 1.0 (full). */
  rightStrength: number;
  /** Start delay in milliseconds. */
  delay: number;
}

/** Default vibration effect for feedback. */
export const DEFAULT_VIBRATION: VibrationEffect = {
  duration: 300,
  leftStrength: 0.5,
  rightStrength: 0.5,
  delay: 0,
};

/** Simple vibration effect for impact feedback. */
export const IMPACT_VIBRATION: VibrationEffect = {
  duration: 100,
  leftStrength: 1.0,
  rightStrength: 0.0,
  delay: 0,
};

/** Continuous vibration for engine rumble. */
export const ENGINE_RUMBLE: VibrationEffect = {
  duration: 1000,
  leftStrength: 0.3,
  rightStrength: 0.3,
  delay: 0,
};

/**
 * Trigger vibration on a connected gamepad.
 * Supports double vibration for extended effects.
 * Returns false if the gamepad is not connected or does not support vibration.
 */
export function triggerVibration(
  gamepad: Gamepad,
  effect: VibrationEffect = DEFAULT_VIBRATION,
): boolean {
  // Check if the gamepad supports vibration via GamepadHapticActuator.
  if (!gamepad.vibrationActuator) return false;

  // Use setEffect for the primary vibration.
  try {
    gamepad.vibrationActuator.setEffect('dual-rumble', {
      duration: effect.duration,
      strongMagnitude: effect.rightStrength,
      weakMagnitude: effect.leftStrength,
    }).catch(() => {
      // Some browsers don't support setEffect; try simple vibration.
    });
  } catch {
    // Fallback: try simple vibrate if setEffect is not available.
    if ('vibrate' in gamepad) {
      try {
        (gamepad as any).vibrate(0, effect.leftStrength, effect.duration);
      } catch {
        // No vibration support.
      }
    }
  }

  return true;
}

/**
 * Trigger a simple single-motor vibration.
 */
export function triggerSimpleVibration(gamepad: Gamepad, strength: number, duration: number): boolean {
  return triggerVibration(gamepad, {
    duration,
    leftStrength: strength,
    rightStrength: 0,
    delay: 0,
  });
}

/**
 * Clear all vibration effects on a gamepad.
 */
export function clearVibration(gamepad: Gamepad): boolean {
  if (!gamepad.vibrationActuator) return false;
  try {
    gamepad.vibrationActuator.reset?.();
    return true;
  } catch {
    return false;
  }
}
