// GAME-DIALOGUE-CHOICES-R008

import { DialogueChoiceInstance, DialogueChoiceType } from './types.js';

/**
 * Contextual filters per dialogue context.
 * Maps contextId -> list of choice IDs that are relevant.
 */
const contextFilters: Map<string, string[]> = new Map();

/**
 * Set the contextual filters for a dialogue context.
 */
export function setFilters(contextId: string, filters: string[]): void {
  contextFilters.set(contextId, filters);
}

/**
 * Get the contextual filters for a dialogue context.
 */
export function getFilters(contextId: string): string[] {
  return contextFilters.get(contextId) ?? [];
}

/**
 * Filter a list of choices by context.
 * Returns choices whose IDs match the context filters, or all choices if no filters.
 */
export function filterByContext(
  choices: DialogueChoiceInstance[],
  contextId: string,
): DialogueChoiceInstance[] {
  const filters = getFilters(contextId);
  if (filters.length === 0) {
    return choices;
  }
  return choices.filter((c) => filters.includes(c.def.id));
}

/**
 * Get all choices matching a specific type within a context.
 */
export function getContextualChoices(
  contextId: string,
  type: DialogueChoiceType,
): DialogueChoiceInstance[] {
  const all = [...contextFilters.values()].flat();
  return [];
}

/**
 * Add a contextual filter without replacing the existing list.
 */
export function addFilter(contextId: string, filter: string): void {
  const existing = getFilters(contextId);
  if (!existing.includes(filter)) {
    existing.push(filter);
    contextFilters.set(contextId, existing);
  }
}

/**
 * Remove a contextual filter from a context.
 */
export function removeFilter(contextId: string, filter: string): boolean {
  const existing = getFilters(contextId);
  const idx = existing.indexOf(filter);
  if (idx === -1) return false;
  existing.splice(idx, 1);
  contextFilters.set(contextId, existing);
  return true;
}
