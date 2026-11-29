// GAME-DIALOGUE-TREES-R004 — Test: Follow branch
// T-1004: Dialogue advances

import { describe, it, expect } from 'vitest';
import { createDialogueTree, addDialogueNode } from '../../../src/game/dialogue/dialogue/define.js';
import { startDialogue } from '../../../src/game/dialogue/dialogue/start.js';
import { followBranch, getDialoguePath } from '../../../src/game/dialogue/dialogue/branch.js';

describe('GAME-DIALOGUE-TREES-R004 — Follow branch', () => {
  it('should advance to the next node', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, {
      id: 'node-1',
      text: 'Start',
      speaker: 'NPC',
      choices: [{ id: 'c1', text: 'Go', nextNodeId: 'node-2' }],
    });
    addDialogueNode(tree, { id: 'node-2', text: 'Next', speaker: 'NPC' });
    const instance = startDialogue(tree);
    const result = followBranch(instance, tree, 'c1');
    expect(result.success).toBe(true);
    expect(result.currentNodeId).toBe('node-2');
  });

  it('should fail on invalid choice id', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, {
      id: 'node-1',
      text: 'Start',
      speaker: 'NPC',
      choices: [{ id: 'c1', text: 'Go', nextNodeId: 'node-2' }],
    });
    const instance = startDialogue(tree);
    const result = followBranch(instance, tree, 'invalid');
    expect(result.success).toBe(false);
    expect(result.error).toContain('Choice not found');
  });

  it('should fail on non-existent target node', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, {
      id: 'node-1',
      text: 'Start',
      speaker: 'NPC',
      choices: [{ id: 'c1', text: 'Go', nextNodeId: 'missing' }],
    });
    const instance = startDialogue(tree);
    const result = followBranch(instance, tree, 'c1');
    expect(result.success).toBe(false);
    expect(result.error).toContain('Target node not found');
  });

  it('should build a dialogue path', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, {
      id: 'node-1',
      text: 'Start',
      speaker: 'NPC',
      choices: [{ id: 'c1', text: 'Go', nextNodeId: 'node-2' }],
    });
    addDialogueNode(tree, {
      id: 'node-2',
      text: 'Next',
      speaker: 'NPC',
      choices: [{ id: 'c2', text: 'End', nextNodeId: 'node-3' }],
    });
    addDialogueNode(tree, { id: 'node-3', text: 'End', speaker: 'NPC' });
    const instance = startDialogue(tree);
    followBranch(instance, tree, 'c1');
    followBranch(instance, tree, 'c2');
    const path = getDialoguePath(instance);
    expect(path).toEqual(['node-1', 'node-2', 'node-3']);
  });
});
