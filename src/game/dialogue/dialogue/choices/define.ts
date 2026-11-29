// GAME-DIALOGUE-CHOICES-R001

import { DialogueChoiceDef, DialogueChoiceInstance, DialogueChoiceType, ChoiceRarity } from './types.js';

const choiceRegistry: Map<string, DialogueChoiceDef> = new Map();
const instanceRegistry: Map<string, DialogueChoiceInstance> = new Map();

/**
 * Register a new dialogue choice definition.
 * @param def - The choice definition to register.
 * @returns The registered definition, or null if an ID conflict exists.
 */
export function defineChoice(def: DialogueChoiceDef): DialogueChoiceDef | null {
  if (choiceRegistry.has(def.id)) {
    return null;
  }
  choiceRegistry.set(def.id, { ...def });
  return { ...def };
}

/**
 * Look up a choice definition by ID.
 */
export function getChoiceDef(id: string): DialogueChoiceDef | undefined {
  return choiceRegistry.get(id);
}

/**
 * Remove a choice definition from the registry.
 */
export function removeChoice(id: string): boolean {
  choiceRegistry.delete(id);
  instanceRegistry.delete(id);
  return true;
}

/**
 * Get all registered choice definitions.
 */
export function getAllChoices(): DialogueChoiceDef[] {
  return [...choiceRegistry.values()];
}

/**
 * Create a new instance of a choice for dialogue playback.
 */
export function createChoiceInstance(choiceId: string): DialogueChoiceInstance | null {
  const def = choiceRegistry.get(choiceId);
  if (!def) return null;
  const instance: DialogueChoiceInstance = {
    def,
    available: true,
    used: false,
    contextualFilters: [],
  };
  instanceRegistry.set(choiceId, instance);
  return instance;
}

/**
 * Get an existing choice instance by ID.
 */
export function getChoiceInstance(id: string): DialogueChoiceInstance | undefined {
  return instanceRegistry.get(id);
}

/**
 * Check if a choice definition exists.
 */
export function hasChoice(id: string): boolean {
  return choiceRegistry.has(id);
}

/**
 * Count total registered choices.
 */
export function choiceCount(): number {
  return choiceRegistry.size;
}
