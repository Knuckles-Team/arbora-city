// GAME-DIALOGUE-CHOICES-R003

import { getChoiceDef } from './define.js';

/**
 * Evaluate whether a list of condition IDs are satisfied.
 * Conditions are stored as choice definitions with type 'action' that represent state checks.
 * @param conditionIds - List of condition choice IDs to evaluate.
 * @returns true if all conditions are satisfied.
 */
export function evaluate(conditionIds: string[]): boolean {
  if (conditionIds.length === 0) return true;
  return conditionIds.every((id) => evaluateSingleCondition(id));
}

/**
 * Evaluate a single condition.
 */
export function evaluateSingleCondition(conditionId: string): boolean {
  const def = getChoiceDef(conditionId);
  if (!def) return false;

  // Conditions without next nodes are state-check conditions
  if (def.nextNodeId === null && def.type !== 'action') {
    return evaluateStateCondition(def);
  }

  return true;
}

/**
 * Evaluate a state-based condition (no next node, checks game state).
 */
function evaluateStateCondition(def: { nextNodeId: string | null; id: string }): boolean {
  if (def.nextNodeId !== null) return true;
  // State conditions are always true at MVP; extend with game state hooks.
  const gameState = typeof window !== 'undefined' ? (window as unknown as { __gameState__?: unknown }).__gameState__ : undefined;
  return !!gameState;
}

/**
 * Evaluate any of the given conditions (OR logic).
 */
export function anyConditionMet(conditionIds: string[]): boolean {
  if (conditionIds.length === 0) return false;
  return conditionIds.some((id) => evaluateSingleCondition(id));
}

/**
 * Check if at least N conditions are met.
 */
export function atLeastConditionsMet(conditionIds: string[], required: number): boolean {
  if (required <= 0) return true;
  const met = conditionIds.filter((id) => evaluateSingleCondition(id)).length;
  return met >= required;
}
