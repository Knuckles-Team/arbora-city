// GAME-DIALOGUE-TREES-R001
// Define a dialogue tree with nodes and connections.
import type { DialogueState } from './start.js';


export interface DialogueNode {
  id: string;
  text: string;
  speaker: string;
  choices?: DialogueChoice[];
  actions?: DialogueAction[];
  conditions?: DialogueCondition[];
  nextNodeId?: string;
  tags?: string[];
}

export interface DialogueChoice {
  id: string;
  text: string;
  nextNodeId: string;
  conditions?: DialogueCondition[];
  actions?: DialogueAction[];
  rarity?: DialogueRarity;
  contextTags?: string[];
  used?: boolean;
}

export interface DialogueAction {
  type: string;
  target?: string;
  params?: Record<string, unknown>;
}

export interface DialogueCondition {
  type: string;
  check: (state: DialogueState) => boolean;
  params?: Record<string, unknown>;
}

export const DialogueRarity = {
  Common: 'common',
  Uncommon: 'uncommon',
  Rare: 'rare',
  Epic: 'epic',
} as const;
export type DialogueRarity = (typeof DialogueRarity)[keyof typeof DialogueRarity];

export interface DialogueTreeDefinition {
  id: string;
  name: string;
  rootNodeId: string;
  nodes: Map<string, DialogueNode>;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

export function createDialogueTree(
  id: string,
  name: string,
  rootNodeId: string,
): DialogueTreeDefinition {
  return {
    id,
    name,
    rootNodeId,
    nodes: new Map<string, DialogueNode>(),
  };
}

export function addDialogueNode(
  tree: DialogueTreeDefinition,
  node: DialogueNode,
): void {
  tree.nodes.set(node.id, node);
}

export function getDialogueNode(
  tree: DialogueTreeDefinition,
  nodeId: string,
): DialogueNode | undefined {
  return tree.nodes.get(nodeId);
}
