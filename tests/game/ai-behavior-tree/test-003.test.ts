// GAME-AI-BEHAVIOR-TREE-T1003
// T-1003: Run behavior node — Node run

import { describe, it, expect } from 'vitest';
import { runNode, runActionNode, runConditionNode } from '../../../src/game/ai/ai/behavior-tree/run.js';
import type { ActionNode, ConditionNode, BehaviorNode } from '../../../src/game/ai/ai/behavior-tree/define.js';

describe('T-1003: runActionNode', () => {
  it('should run action with execute handler', () => {
    const node: ActionNode = { id: 'a1', type: 'action', subtype: 'move', execute: () => 'success' as const };
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    const result = runActionNode(node, ctx);
    expect(result).toBe('success');
  });

  it('should return failure without execute handler', () => {
    const node = { id: 'a2', type: 'action' } as ActionNode;
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    expect(runActionNode(node, ctx)).toBe('failure');
  });
});

describe('T-1003: runConditionNode', () => {
  it('should return success when condition true', () => {
    const node: ConditionNode = { id: 'c1', type: 'condition', subtype: 'has-target', evaluate: () => true };
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    expect(runConditionNode(node, ctx)).toBe('success');
  });

  it('should return failure when condition false', () => {
    const node: ConditionNode = { id: 'c1', type: 'condition', subtype: 'has-target', evaluate: () => false };
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    expect(runConditionNode(node, ctx)).toBe('failure');
  });
});

describe('T-1003: runNode', () => {
  it('should dispatch to correct handler', () => {
    const node: BehaviorNode = { id: 'n1', type: 'action', execute: () => 'running' as const };
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    expect(runNode(node, ctx)).toBe('running');
  });
});
