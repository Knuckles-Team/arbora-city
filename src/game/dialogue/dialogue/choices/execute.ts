// GAME-DIALOGUE-CHOICES-R004

import { getChoiceInstance, getChoiceDef } from './define.js';

export interface ChoiceExecutionResult {
  success: boolean;
  nextNodeId: string | null;
  executedAction: string | null;
  error: string | null;
}

/**
 * Execute a choice's consequences and return the next node ID.
 * @param choiceId - The choice to execute.
 * @returns Result of the execution.
 */
export function execute(choiceId: string): ChoiceExecutionResult {
  const instance = getChoiceInstance(choiceId);
  if (!instance) {
    return { success: false, nextNodeId: null, executedAction: null, error: 'Choice not found' };
  }

  if (instance.used) {
    return { success: false, nextNodeId: null, executedAction: null, error: 'Choice already used' };
  }

  instance.used = true;
  instance.available = false;

  const def = instance.def;

  if (def.type === 'reject') {
    return { success: true, nextNodeId: null, executedAction: 'reject', error: null };
  }

  if (def.type === 'action' && def.consequenceIds.length > 0) {
    for (const consequenceId of def.consequenceIds) {
      executeConsequence(consequenceId);
    }
  }

  return {
    success: true,
    nextNodeId: def.nextNodeId,
    executedAction: def.type === 'action' ? def.id : null,
    error: null,
  };
}

/**
 * Execute a single consequence by ID.
 */
function executeConsequence(consequenceId: string): void {
  // Consequences are stored as special choices with type 'action' and no next node.
  // At MVP they act as no-ops; extend with game-side effect execution.
  const def = getChoiceDef(consequenceId);
  if (!def || def.type !== 'action' || def.nextNodeId !== null) return;
  // Action consequence: could trigger inventory changes, quest updates, etc.
}

/**
 * Execute multiple choices in sequence (used for chained actions).
 */
export function executeChain(choiceIds: string[]): ChoiceExecutionResult[] {
  return choiceIds.map((id) => execute(id));
}
