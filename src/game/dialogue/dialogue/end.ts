// GAME-DIALOGUE-TREES-R005
// End a dialogue conversation with an NPC.

import type { DialogueInstance } from './start.js';

export interface EndResult {
  success: boolean;
  duration: number;
  totalNodesVisited: number;
  totalChoicesSelected: number;
}

export function endDialogueConversation(instance: DialogueInstance): EndResult {
  const duration = Date.now() - instance.startTime;
  const totalChoicesSelected = instance.history.length - 1;

  instance.isActive = false;

  return {
    success: true,
    duration,
    totalNodesVisited: instance.history.length,
    totalChoicesSelected,
  };
}

export function isDialogueEnded(instance: DialogueInstance): boolean {
  return !instance.isActive;
}

export function getDialogueSummary(instance: DialogueInstance): {
  treeId: string;
  nodesVisited: number;
  duration: number;
  entries: DialogueEntry[];
} {
  return {
    treeId: instance.treeId,
    nodesVisited: instance.history.length,
    duration: Date.now() - instance.startTime,
    entries: instance.history,
  };
}
