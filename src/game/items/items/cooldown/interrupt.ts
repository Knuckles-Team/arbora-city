// GAME-ITEMS-COOLDOWN-R003 — Interrupt cooldown on damage
// spec: GAME-ITEMS-COOLDOWN-R003

import { type ItemCooldown } from '../types.js';

export interface InterruptResult {
  interrupted: boolean;
  remainingBefore: number;
  remainingAfter: number;
}

/**
 * Interrupt an active item cooldown when the player takes damage.
 * Reduces the remaining cooldown time based on the interrupt intensity.
 */
export function interruptOnDamage(
  cooldown: ItemCooldown,
  damageTaken: number,
): InterruptResult {
  if (cooldown.remaining <= 0) {
    return { interrupted: false, remainingBefore: 0, remainingAfter: 0 };
  }

  // Damage-interruptible cooldowns lose a portion of remaining time
  if (!cooldown.interruptible) {
    return { interrupted: false, remainingBefore: cooldown.remaining, remainingAfter: cooldown.remaining };
  }

  // Interrupt intensity: each point of damage removes 0.5s from cooldown
  const interruptAmount = damageTaken * 0.5;
  const remainingBefore = cooldown.remaining;
  const remainingAfter = Math.max(0, remainingBefore - interruptAmount);

  return {
    interrupted: remainingAfter < remainingBefore,
    remainingBefore,
    remainingAfter,
  };
}

/**
 * Completely reset a cooldown (no more remaining time).
 */
export function resetCooldown(cooldown: ItemCooldown): ItemCooldown {
  return { ...cooldown, remaining: 0, interrupted: false };
}

/**
 * Set a cooldown on an item.
 */
export function setCooldown(
  itemId: string,
  durationSeconds: number,
  interruptible: boolean = true,
): ItemCooldown {
  return {
    itemId,
    duration: durationSeconds,
    startTime: Date.now(),
    remaining: durationSeconds,
    interrupted: false,
    interruptible,
  };
}
