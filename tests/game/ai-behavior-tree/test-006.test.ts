// GAME-AI-BEHAVIOR-TREE-T1006
// T-1006: Debug behavior tree — Execution logged

import { describe, it, expect } from 'vitest';
import { debugTree, formatDebugReport } from '../../../src/game/ai/ai/behavior-tree/debug.js';
import { tickTree } from '../../../src/game/ai/ai/behavior-tree/tick.js';
import { createTree, type BehaviorNode } from '../../../src/game/ai/ai/behavior-tree/define.js';

describe('T-1006: debugTree', () => {
  it('should return debug report', () => {
    const root: BehaviorNode = { id: 'root', type: 'root' };
    const tree = createTree('t1', 'DebugTree', root);
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    tickTree(tree, ctx);
    const report = debugTree(tree, ctx);
    expect(report.treeId).toBe('t1');
    expect(report.treeName).toBe('DebugTree');
    expect(report.nodeCount).toBe(1);
    expect(report.status).toBe('idle');
  });

  it('should include tick log', () => {
    const root: BehaviorNode = { id: 'root', type: 'root' };
    const tree = createTree('t1', 'LogTree', root);
    const ctx = { tickId: 0, startTime: 0, log: [] as string[] };
    tickTree(tree, ctx);
    const report = debugTree(tree, ctx);
    expect(report.log.length).toBeGreaterThan(0);
  });
});

describe('T-1006: formatDebugReport', () => {
  it('should format as string', () => {
    const report = {
      treeId: 't1', treeName: 'Test', tickId: 1, status: 'idle',
      log: ['log entry'], nodeCount: 5,
    };
    const formatted = formatDebugReport(report);
    expect(formatted).toContain('Test');
    expect(formatted).toContain('t1');
    expect(formatted).toContain('log entry');
  });
});
