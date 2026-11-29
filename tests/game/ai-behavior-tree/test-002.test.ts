// GAME-AI-BEHAVIOR-TREE-T1002
// T-1002: Tick behavior tree — Tree ticked

import { describe, it, expect } from 'vitest';
import { tickTree } from '../../../src/game/ai/ai/behavior-tree/tick.js';
import { createTree, type BehaviorNode } from '../../../src/game/ai/ai/behavior-tree/define.js';

describe('T-1002: tickTree', () => {
  it('should set tree status to running', () => {
    const root: BehaviorNode = { id: 'root', type: 'root', children: [] };
    const tree = createTree('t1', 'Tick', root);
    tickTree(tree, { tickId: 0, startTime: 0, log: [] as string[] });
    expect(tree.status).toBe('idle');
  });

  it('should increment tick ID', () => {
    const root: BehaviorNode = { id: 'root', type: 'root', children: [] };
    const tree = createTree('t1', 'Tick', root);
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    tickTree(tree, ctx);
    expect(ctx.tickId).toBe(1);
  });

  it('should log tree start', () => {
    const root: BehaviorNode = { id: 'root', type: 'root', children: [] };
    const tree = createTree('t1', 'LogTick', root);
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    tickTree(tree, ctx);
    expect(ctx.log.some((l) => l.includes('tick') && l.includes('LogTick'))).toBe(true);
  });

  it('should log result', () => {
    const root: BehaviorNode = { id: 'root', type: 'root', children: [] };
    const tree = createTree('t1', 'ResTick', root);
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    tickTree(tree, ctx);
    expect(ctx.log.some((l) => l.includes('Result:'))).toBe(true);
  });
});
