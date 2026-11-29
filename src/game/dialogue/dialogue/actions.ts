// GAME-DIALOGUE-TREES-R008
// Execute actions when entering a dialogue node.

import type { DialogueAction } from './define.js';
import type { DialogueState } from './start.js';

export interface ActionResult {
  actionType: string;
  success: boolean;
  result?: unknown;
  error?: string;
}

export function executeAction(
  action: DialogueAction,
  state: DialogueState,
): ActionResult {
  try {
    switch (action.type) {
      case 'setFlag': {
        if (!action.target) {
          return { actionType: action.type, success: false, error: 'Missing target flag' };
        }
        state.flags.set(action.target, true);
        return { actionType: action.type, success: true, result: { flag: action.target } };
      }
      case 'setVariable': {
        if (!action.target || !action.params) {
          return { actionType: action.type, success: false, error: 'Missing target or params' };
        }
        state.variables.set(action.target, action.params.value);
        return { actionType: action.type, success: true, result: { variable: action.target } };
      }
      case 'triggerEvent': {
        return { actionType: action.type, success: true, result: { event: action.target, params: action.params } };
      }
      default: {
        return { actionType: action.type, success: true, result: null };
      }
    }
  } catch (err) {
    return {
      actionType: action.type,
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export function executeActions(
  actions: DialogueAction[],
  state: DialogueState,
): ActionResult[] {
  return actions.map((action) => executeAction(action, state));
}

export function executeNodeActions(
  actions: DialogueAction[] | undefined,
  state: DialogueState,
): ActionResult[] {
  if (!actions || actions.length === 0) return [];
  return executeActions(actions, state);
}
