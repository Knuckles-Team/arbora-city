// GAME-ITEMS-COOLDOWN-R002 — Display cooldown timer on HUD
// spec: GAME-ITEMS-COOLDOWN-R002

import { type ItemCooldown } from '../types.js';

export interface CooldownState {
  itemId: string;
  duration: number;
  remaining: number;
  interrupted: boolean;
  interruptible: boolean;
}

export interface CooldownDisplay {
  itemId: string;
  remaining: number; // seconds
  totalDuration: number;
  progress: number; // 0-1 fraction remaining
  visible: boolean;
  color: string;
  canUse: boolean;
  formattedTime: string;
}

/**
 * Build the HUD display state for an item cooldown.
 */
export function buildCooldownDisplay(cooldown: ItemCooldown): CooldownDisplay {
  const remaining = Math.max(0, cooldown.remaining);
  const progress = cooldown.duration > 0 ? remaining / cooldown.duration : 0;

  return {
    itemId: cooldown.itemId,
    remaining,
    totalDuration: cooldown.duration,
    progress,
    visible: remaining > 0,
    color: progress > 0.5 ? '#888888' : '#FF4444',
    canUse: remaining <= 0,
    formattedTime: formatTime(remaining),
  };
}

/**
 * Update remaining time by advancing clock.
 * Returns the updated cooldown state.
 */
export function tickCooldownForDisplay(
  cooldown: CooldownState,
  deltaTimeMs: number,
): CooldownState {
  const deltaTimeSec = deltaTimeMs / 1000;
  const newRemaining = Math.max(0, cooldown.remaining - deltaTimeSec);
  return { ...cooldown, remaining: newRemaining, interrupted: false };
}

/**
 * Format seconds to a readable string: "1:23" or "45s".
 */
export function formatTime(seconds: number): string {
  if (seconds < 60) {
    return `${Math.ceil(seconds)}s`;
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.ceil(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Update remaining time by advancing clock.
 * Returns the updated cooldown state.
 */
export function tickCooldown(cooldown: ItemCooldown, deltaTimeMs: number): ItemCooldown {
  const deltaTimeSec = deltaTimeMs / 1000;
  const newRemaining = Math.max(0, cooldown.remaining - deltaTimeSec);

  return { ...cooldown, remaining: newRemaining, interrupted: false };
}

/** Check if the cooldown has expired. */
export function isCooldownReady(cooldown: ItemCooldown): boolean {
  return cooldown.remaining <= 0;
}

/** Toggle visibility of the cooldown display. */
export function toggleCooldownVisibility(cooldown: ItemCooldown, visible: boolean): ItemCooldown {
  return { ...cooldown, interrupted: visible };
}
