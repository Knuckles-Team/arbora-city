// GAME-DIALOGUE-TREES-R004
// Follow a dialogue branch to the next node based on the player's choice.

import type { DialogueInstance, DialogueEntry } from './start.js';
import type { DialogueTreeDefinition } from './define.js';

export interface BranchResult {
  success: boolean;
  currentNodeId?: string;
  currentNode?: { text: string; speaker: string };
  error?: string;
}

export function followBranch(
  instance: DialogueInstance,
  tree: DialogueTreeDefinition,
  choiceId: string,
): BranchResult {
  const node = instance.currentNode;
  if (!node) {
    return { success: false, error: 'No current node' };
  }

  const choice = node.choices?.find((c) => c.id === choiceId);
  if (!choice) {
    return { success: false, error: `Choice not found: ${choiceId}` };
  }

  const nextNodeId = choice.nextNodeId;
  const nextNode = tree.nodes.get(nextNodeId);

  if (!nextNode) {
    return { success: false, error: `Target node not found: ${nextNodeId}` };
  }

  instance.currentNodeId = nextNodeId;
  instance.currentNode = nextNode;
  instance.history.push({
    nodeId: nextNodeId,
    speaker: nextNode.speaker,
    text: nextNode.text,
    choices: nextNode.choices?.map((c) => c.id),
    timestamp: Date.now(),
  });

  // Mark choice as used
  if (choice) {
    choice.used = true;
  }

  return {
    success: true,
    currentNodeId: nextNodeId,
    currentNode: {
      text: nextNode.text,
      speaker: nextNode.speaker,
    },
  };
}

export function getDialoguePath(
  instance: DialogueInstance,
): string[] {
  return instance.history.map((entry) => entry.nodeId);
}
