// GAME-DIALOGUE-CHOICES-R002

import { DialogueChoiceInstance, MAX_VISIBLE_CHOICES } from './types.js';
import { getChoiceInstance } from './define.js';
import { evaluate } from './evaluate.js';
import { isDisabled } from './disable.js';
import { applyRarity, shouldDisplay } from './rarity.js';
import { getFilters } from './contextual.js';

/**
 * Get all available choices for the current dialogue context.
 * @param contextId - The dialogue context identifying the current conversation.
 * @returns List of available (non-used, non-disabled) choices.
 */
export function getAvailableChoices(contextId: string): DialogueChoiceInstance[] {
  const filters = getFilters(contextId);
  const available: DialogueChoiceInstance[] = [];

  for (const instance of instanceRegistryValues()) {
    if (!isAvailable(instance, contextId, filters)) continue;
    available.push(instance);
  }

  return available.slice(0, MAX_VISIBLE_CHOICES);
}

/**
 * Check if a specific choice is available for display.
 */
export function isChoiceAvailable(choiceId: string): boolean {
  const instance = getChoiceInstance(choiceId);
  if (!instance) return false;
  return !instance.used && !isDisabled(choiceId) && evaluate(instance.def.conditionIds) && shouldDisplay(instance.def.rarity);
}

/**
 * Count available choices.
 */
export function availableChoiceCount(contextId: string): number {
  return getAvailableChoices(contextId).length;
}

function isAvailable(instance: DialogueChoiceInstance, contextId: string, filters: string[]): boolean {
  if (instance.used) return false;
  if (!evaluate(instance.def.conditionIds)) return false;
  if (isDisabled(instance.def.id)) return false;
  if (!instance.def.conditionIds.every((id) => applyRarity(instance.def.rarity, contextId))) return false;
  if (instance.def.type !== 'dialogue') return true;
  return filters.includes(instance.def.id) || filters.length === 0;
}

function instanceRegistryValues(): DialogueChoiceInstance[] {
  return [...instanceRegistry.values()];
}

// Module-level instance registry reference (mirrors define.ts for test isolation)
declare global {
  // eslint-disable-next-line no-var
  var __dialogueChoiceInstances__: Map<string, DialogueChoiceInstance>;
}
const instanceRegistry = globalThis.__dialogueChoiceInstances__ || new Map<string, DialogueChoiceInstance>();
if (!globalThis.__dialogueChoiceInstances__) {
  globalThis.__dialogueChoiceInstances__ = instanceRegistry;
}
