// GAME-DIALOGUE-TREES-R007
// Check if dialogue choices are available based on conditions.

import type { DialogueCondition } from './define.js';
import type { DialogueState } from './start.js';

export function evaluateCondition(
  condition: DialogueCondition,
  state: DialogueState,
): boolean {
  return condition.check(state);
}

export function evaluateAllConditions(
  conditions: DialogueCondition[],
  state: DialogueState,
): boolean {
  return conditions.every((c) => evaluateCondition(c, state));
}

export function evaluateAnyCondition(
  conditions: DialogueCondition[],
  state: DialogueState,
): boolean {
  return conditions.some((c) => evaluateCondition(c, state));
}

export function filterValidConditions(
  conditions: DialogueCondition[],
  state: DialogueState,
): DialogueCondition[] {
  return conditions.filter((c) => evaluateCondition(c, state));
}

export function createCondition(
  type: string,
  checkFn: (state: DialogueState) => boolean,
): DialogueCondition {
  return { type, check: checkFn };
}

export function flagCondition(flagName: string): DialogueCondition {
  return {
    type: 'flag',
    check: (state: DialogueState) => state.flags.get(flagName) ?? false,
  };
}

export function variableCondition(
  varName: string,
  compareValue: unknown,
): DialogueCondition {
  return {
    type: 'variable',
    check: (state: DialogueState) => {
      const value = state.variables.get(varName);
      return value === compareValue;
    },
  };
}
