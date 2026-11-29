// GAME-AI-BEHAVIOR-TREE-T1004
// T-1004: Sequence nodes — All nodes run

import { describe, it, expect } from 'vitest';
import { runSequence } from '../../../src/game/ai/ai/behavior-tree/sequence.js';
import type { BehaviorNode } from '../../../src/game/ai/ai/behavior-tree/define.js';

describe('T-1004: runSequence', () => {
  it('should return success when all succeed', () => {
    const children: BehaviorNode[] = [
      { id: 'a1', type: 'action', execute: () => 'success' as const },
      { id: 'a2', type: 'action', execute: () => 'success' as const },
    ];
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    expect(runSequence(children, ctx)).toBe('success');
  });

  it('should stop on first failure', () => {
    const children: BehaviorNode[] = [
      { id: 'a1', type: 'action', execute: () => 'success' as const },
      { id: 'a2', type: 'action', execute: () => 'failure' as const },
      { id: 'a3', type: 'action', execute: () => 'success' as const },
    ];
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    const result = runSequence(children, ctx);
    expect(result).toBe('failure');
    expect(ctx.log.filter((l) => l.includes('a3'))).toHaveLength(0);
  });

  it('should return running if child is running', () => {
    const children: BehaviorNode[] = [
      { id: 'a1', type: 'action', execute: () => Promise.resolve('running' as const) },
    ];
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    const result = runSequence(children, ctx);
    expect(result).toBe('running');
  });

  it('should log each child', () => {
    const children: BehaviorNode[] = [
      { id: 'c1', type: 'action', execute: () => 'success' as const },
    ];
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    runSequence(children, ctx);
    expect(ctx.log.some((l) => l.includes('c1'))).toBe(true);
  });
});
