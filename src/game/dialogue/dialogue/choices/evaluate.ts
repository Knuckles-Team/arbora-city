// CITY-NPC-R008.7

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
  // A state condition holds only when a game-state hook is wired; none is, so it never holds (no DOM global read).
  return false;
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
