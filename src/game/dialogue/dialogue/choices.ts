// GAME-DIALOGUE-TREES-R003
// Present available dialogue choices to the player.

import type { DialogueInstance, DialogueState } from './start.js';
import type { DialogueChoice } from './define.js';

export function getAvailableChoices(
  instance: DialogueInstance,
  state: DialogueState,
): DialogueChoice[] {
  if (!instance.currentNode?.choices) return [];

  return instance.currentNode.choices.filter((choice) => {
    if (choice.used) return false;
    if (!choice.conditions) return true;
    return choice.conditions.every((cond) => cond.check(state));
  });
}

export function presentChoices(
  instance: DialogueInstance,
  state: DialogueState,
): string[] {
  const choices = getAvailableChoices(instance, state);
  return choices.map((c) => c.text);
}

export function hasAvailableChoices(
  instance: DialogueInstance,
  state: DialogueState,
): boolean {
  return getAvailableChoices(instance, state).length > 0;
}

export function choiceCount(instance: DialogueInstance, state: DialogueState): number {
  return getAvailableChoices(instance, state).length;
}
