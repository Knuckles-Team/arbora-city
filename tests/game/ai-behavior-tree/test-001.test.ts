// spec: CITY-NPC-R002.1
// GAME-AI-BEHAVIOR-TREE-T1001
// T-1001: Define behavior tree — Tree defined

import { describe, it, expect } from 'vitest';
import { createTree, findNode, type BehaviorNode } from '../../../src/game/ai/ai/behavior-tree/define.js';

describe('T-1001: createTree', () => {
  it('should create a tree with root', () => {
    const root: BehaviorNode = { id: 'root', type: 'root', children: [], name: 'Root' };
    const tree = createTree('tree-1', 'Test Tree', root);
    expect(tree.id).toBe('tree-1');
    expect(tree.name).toBe('Test Tree');
    expect(tree.status).toBe('idle');
  });

  it('should collect all nodes', () => {
    const child: BehaviorNode = { id: 'child-1', type: 'action', name: 'Child' };
    const root: BehaviorNode = { id: 'root', type: 'root', children: [child], name: 'Root' };
    const tree = createTree('tree-2', 'Node Tree', root);
    expect(tree.nodes.size).toBe(2);
  });

  it('should store nodes by id', () => {
    const child: BehaviorNode = { id: 'c1', type: 'action' };
    const root: BehaviorNode = { id: 'root', type: 'root', children: [child] };
    const tree = createTree('t3', 'Test', root);
    expect(tree.nodes.has('c1')).toBe(true);
    expect(tree.nodes.has('root')).toBe(true);
  });

  it('should start with idle status', () => {
    const root: BehaviorNode = { id: 'root', type: 'root' };
    const tree = createTree('t4', 'Idle', root);
    expect(tree.status).toBe('idle');
  });
});

describe('T-1001: findNode', () => {
  it('should find existing node', () => {
    const root: BehaviorNode = { id: 'root', type: 'root', children: [] };
    const tree = createTree('t5', 'Find', root);
    expect(findNode(tree, 'root')).toBeDefined();
  });

  it('should return undefined for missing node', () => {
    const root: BehaviorNode = { id: 'root', type: 'root', children: [] };
    const tree = createTree('t6', 'Find', root);
    expect(findNode(tree, 'nonexistent')).toBeUndefined();
  });
});
