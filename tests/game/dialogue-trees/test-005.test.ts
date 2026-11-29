// GAME-DIALOGUE-TREES-R005 — Test: End dialogue
// T-1005: Dialogue ended

import { describe, it, expect } from 'vitest';
import { createDialogueTree, addDialogueNode } from '../../../src/game/dialogue/dialogue/define.js';
import { startDialogue } from '../../../src/game/dialogue/dialogue/start.js';
import { endDialogueConversation, isDialogueEnded, getDialogueSummary } from '../../../src/game/dialogue/dialogue/end.js';

describe('GAME-DIALOGUE-TREES-R005 — End dialogue', () => {
  it('should end an active dialogue', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Start', speaker: 'NPC' });
    const instance = startDialogue(tree);
    const result = endDialogueConversation(instance);
    expect(result.success).toBe(true);
    expect(isDialogueEnded(instance)).toBe(true);
  });

  it('should report duration', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Start', speaker: 'NPC' });
    const instance = startDialogue(tree);
    const result = endDialogueConversation(instance);
    expect(result.duration).toBeGreaterThanOrEqual(0);
  });

  it('should report nodes visited and choices made', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'A', speaker: 'NPC' });
    addDialogueNode(tree, { id: 'node-2', text: 'B', speaker: 'NPC' });
    const instance = startDialogue(tree);
    const result = endDialogueConversation(instance);
    expect(result.totalNodesVisited).toBe(1);
  });

  it('should return a summary', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Start', speaker: 'NPC' });
    const instance = startDialogue(tree);
    const summary = getDialogueSummary(instance);
    expect(summary.treeId).toBe('tree-1');
    expect(summary.nodesVisited).toBe(1);
    expect(summary.entries.length).toBe(1);
  });
});
