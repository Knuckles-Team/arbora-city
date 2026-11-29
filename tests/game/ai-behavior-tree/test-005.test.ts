// GAME-AI-BEHAVIOR-TREE-T1005
// T-1005: Selector nodes — Node selected

import { describe, it, expect } from 'vitest';
import { runSelector } from '../../../src/game/ai/ai/behavior-tree/selector.js';
import type { BehaviorNode } from '../../../src/game/ai/ai/behavior-tree/define.js';

describe('T-1005: runSelector', () => {
  it('should return success on first success', () => {
    const children: BehaviorNode[] = [
      { id: 'c1', type: 'action', execute: () => 'failure' as const },
      { id: 'c2', type: 'action', execute: () => 'success' as const },
    ];
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    expect(runSelector(children, ctx)).toBe('success');
  });

  it('should try all until success', () => {
    const children: BehaviorNode[] = [
      { id: 'c1', type: 'action', execute: () => 'failure' as const },
      { id: 'c2', type: 'action', execute: () => 'failure' as const },
      { id: 'c3', type: 'action', execute: () => 'success' as const },
    ];
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    expect(runSelector(children, ctx)).toBe('success');
    expect(ctx.log.filter((l) => l.includes('c1') || l.includes('c2') || l.includes('c3'))).toHaveLength(3);
  });

  it('should return failure when all fail', () => {
    const children: BehaviorNode[] = [
      { id: 'c1', type: 'action', execute: () => 'failure' as const },
      { id: 'c2', type: 'action', execute: () => 'failure' as const },
    ];
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    expect(runSelector(children, ctx)).toBe('failure');
  });

  it('should return running if child is running', () => {
    const children: BehaviorNode[] = [
      { id: 'c1', type: 'action', execute: () => Promise.resolve('running' as const) },
    ];
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    expect(runSelector(children, ctx)).toBe('running');
  });
});
