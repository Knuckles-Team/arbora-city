// GAME-DIALOGUE-TREES-R002
// Start a dialogue with an NPC at a specific node.

import type { DialogueTreeDefinition, DialogueNode } from './define.js';

export interface DialogueInstance {
  treeId: string;
  currentNodeId: string;
  currentNode: DialogueNode | undefined;
  history: DialogueEntry[];
  state: DialogueState;
  isActive: boolean;
  startTime: number;
}

export interface DialogueEntry {
  nodeId: string;
  speaker: string;
  text: string;
  choices?: string[];
  timestamp: number;
}

export interface DialogueState {
  flags: Map<string, boolean>;
  variables: Map<string, unknown>;
  mood?: number;
  context?: Record<string, unknown>;
}

export function createDialogueState(): DialogueState {
  return {
    flags: new Map<string, boolean>(),
    variables: new Map<string, unknown>(),
  };
}

export function startDialogue(
  tree: DialogueTreeDefinition,
  startNodeId?: string,
): DialogueInstance {
  const nodeId = startNodeId ?? tree.rootNodeId;
  const node = tree.nodes.get(nodeId);

  if (!node) {
    throw new Error(`Dialogue node not found: ${nodeId}`);
  }

  return {
    treeId: tree.id,
    currentNodeId: nodeId,
    currentNode: node,
    history: [
      {
        nodeId,
        speaker: node.speaker,
        text: node.text,
        timestamp: Date.now(),
      },
    ],
    state: createDialogueState(),
    isActive: true,
    startTime: Date.now(),
  };
}

export function getActiveDialogueInstance(
  instance: DialogueInstance,
): DialogueInstance | undefined {
  if (!instance.isActive) return undefined;
  return instance;
}

export function endDialogue(instance: DialogueInstance): void {
  instance.isActive = false;
}

/** Whether a dialogue instance has ended (it is no longer active). */
export function isDialogueEnded(instance: DialogueInstance): boolean {
  return !instance.isActive;
}
