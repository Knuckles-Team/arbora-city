// spec: CITY-NPC-R008.1
// CITY-NPC-R008.1 — Test: Define tree
// T-1001: Dialogue tree created

import { describe, it, expect } from 'vitest';
import { createDialogueTree, addDialogueNode, getDialogueNode } from '../../../src/game/dialogue/dialogue/define.js';

describe('CITY-NPC-R008.1 — Define tree', () => {
  it('should create a dialogue tree with id, name, and root node', () => {
    const tree = createDialogueTree('tree-1', 'Test Tree', 'node-1');
    expect(tree.id).toBe('tree-1');
    expect(tree.name).toBe('Test Tree');
    expect(tree.rootNodeId).toBe('node-1');
    expect(tree.nodes.size).toBe(0);
  });

  it('should add a node to the tree', () => {
    const tree = createDialogueTree('tree-1', 'Test Tree', 'node-1');
    addDialogueNode(tree, {
      id: 'node-1',
      text: 'Hello world',
      speaker: 'NPC',
    });
    expect(tree.nodes.size).toBe(1);
  });

  it('should retrieve a node by id', () => {
    const tree = createDialogueTree('tree-1', 'Test Tree', 'node-1');
    const node = { id: 'node-1', text: 'Hello', speaker: 'NPC' };
    addDialogueNode(tree, node);
    const retrieved = getDialogueNode(tree, 'node-1');
    expect(retrieved).toBeDefined();
    expect(retrieved?.id).toBe('node-1');
  });

  it('should return undefined for a non-existent node', () => {
    const tree = createDialogueTree('tree-1', 'Test Tree', 'node-1');
    const retrieved = getDialogueNode(tree, 'non-existent');
    expect(retrieved).toBeUndefined();
  });
});
