// GAME-DIALOGUE-TREES-R002 — Test: Start dialogue
// T-1002: Dialogue started

import { describe, it, expect } from 'vitest';
import { createDialogueTree, addDialogueNode } from '../../../src/game/dialogue/dialogue/define.js';
import { startDialogue, getActiveDialogueInstance, isDialogueEnded, endDialogue } from '../../../src/game/dialogue/dialogue/start.js';

describe('GAME-DIALOGUE-TREES-R002 — Start dialogue', () => {
  it('should start a dialogue at the root node', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Start', speaker: 'NPC' });
    const instance = startDialogue(tree);
    expect(instance.isActive).toBe(true);
    expect(instance.currentNodeId).toBe('node-1');
    expect(instance.history.length).toBe(1);
  });

  it('should start at a specified node', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Root', speaker: 'NPC' });
    addDialogueNode(tree, { id: 'node-2', text: 'Second', speaker: 'NPC' });
    const instance = startDialogue(tree, 'node-2');
    expect(instance.currentNodeId).toBe('node-2');
  });

  it('should throw for a non-existent start node', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    expect(() => startDialogue(tree, 'non-existent')).toThrow('Dialogue node not found');
  });

  it('should return undefined when dialogue is ended', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Start', speaker: 'NPC' });
    const instance = startDialogue(tree);
    endDialogue(instance);
    expect(getActiveDialogueInstance(instance)).toBeUndefined();
  });

  it('should not be ended when active', () => {
    const tree = createDialogueTree('tree-1', 'Test', 'node-1');
    addDialogueNode(tree, { id: 'node-1', text: 'Start', speaker: 'NPC' });
    const instance = startDialogue(tree);
    expect(isDialogueEnded(instance)).toBe(false);
  });
});
