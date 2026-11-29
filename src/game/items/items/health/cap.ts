// GAME-ITEMS-HEALTH-R005 — Block health above maximum
// spec: GAME-ITEMS-HEALTH-R005

export interface CapResult {
  clamped: boolean;
  before: number;
  after: number;
  capped: number;
}

/**
 * Clamp health to the maximum value.
 * Returns the clamped value and metadata about whether clamping occurred.
 */
export function clampHealth(current: number, maximum: number): CapResult {
  if (current > maximum) {
    return { clamped: true, before: current, after: maximum, capped: current - maximum };
  }
  if (current < 0) {
    return { clamped: true, before: current, after: 0, capped: current };
  }
  return { clamped: false, before: current, after: current, capped: 0 };
}

/**
 * Apply a heal amount clamped to max health.
 */
export function applyHealClamped(current: number, maximum: number, healAmount: number): number {
  return clampHealth(current + healAmount, maximum).after;
}

/**
 * Apply damage clamped to minimum 0.
 */
export function applyDamageClamped(current: number, maximum: number, damage: number): number {
  return clampHealth(current - damage, maximum).after;
}

/** Check if a health value is at the cap. */
export function isAtMaxHealth(current: number, maximum: number): boolean {
  return current >= maximum;
}

/** Check if health is critically low. */
export function isCritical(current: number, maximum: number, threshold: number = 0.25): boolean {
  return current <= maximum * threshold;
}
