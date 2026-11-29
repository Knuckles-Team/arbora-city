// GAME-ITEMS-CONSUMABLES-R005 — Limit how many consumable buffs can stack
// spec: GAME-ITEMS-CONSUMABLES-R005

import { type BuffState } from './use.js';

export interface StackCheckResult {
  canStack: boolean;
  currentStacks: number;
  maxStacks: number;
  effectId: string;
}

export interface StackApplyResult {
  success: boolean;
  newStacks: number;
  buff: BuffState;
  rejected: boolean;
}

/**
 * Check if a new buff can stack with an existing one.
 */
export function canStack(buff: BuffState, maxStacks: number): StackCheckResult {
  return {
    canStack: buff.currentStacks < maxStacks,
    currentStacks: buff.currentStacks,
    maxStacks,
    effectId: buff.effectId,
  };
}

/**
 * Apply stacking: increment stack count if under limit.
 * Returns the new buff state and whether it was accepted.
 */
export function applyStack(buff: BuffState, maxStacks: number): StackApplyResult {
  if (buff.currentStacks >= maxStacks) {
    return { success: false, newStacks: buff.currentStacks, buff, rejected: true };
  }

  const newBuff: BuffState = { ...buff, currentStacks: buff.currentStacks + 1 };
  return { success: true, newStacks: newBuff.currentStacks, buff: newBuff, rejected: false };
}

/**
 * Calculate total effective value of a stacked buff.
 * Effective value = stackValue * currentStacks.
 */
export function getStackedValue(buff: BuffState): number {
  return buff.value * buff.currentStacks;
}

/**
 * Check the stacking status of a specific effect in a buff map.
 */
export function getStackStatus(buffs: Map<string, BuffState>, effectId: string, maxStacks: number): StackCheckResult {
  const existing = buffs.get(effectId);
  if (!existing) {
    return { canStack: true, currentStacks: 0, maxStacks, effectId };
  }
  return canStack({ ...existing, effectId }, maxStacks);
}

/** Count total active stacks across all buff types. */
export function getTotalStacks(buffs: Map<string, BuffState>): number {
  let total = 0;
  for (const buff of buffs.values()) {
    total += buff.currentStacks;
  }
  return total;
}
