// GAME-AI-BEHAVIOR-TREE-R006
// Debug: Debug a behavior tree by logging execution

import type { BehaviorTree } from './define.ts';
import type { TickContext } from './tick.js.ts';

export interface DebugReport {
  treeId: string;
  treeName: string;
  tickId: number;
  status: string;
  log: string[];
  nodeCount: number;
}

export function debugTree(tree: BehaviorTree, ctx: TickContext): DebugReport {
  const report: DebugReport = {
    treeId: tree.id,
    treeName: tree.name,
    tickId: ctx.tickId,
    status: tree.status,
    log: [...ctx.log],
    nodeCount: tree.nodes.size,
  };
  report.log.push(`[debug] tree "${tree.name}" has ${report.nodeCount} nodes`);
  report.log.push(`[debug] tree status: ${report.status}`);
  return report;
}

export function formatDebugReport(report: DebugReport): string {
  const lines = [
    `=== Behavior Tree Debug: ${report.treeName} (ID: ${report.treeId}) ===`,
    `Tick: ${report.tickId}`,
    `Status: ${report.status}`,
    `Nodes: ${report.nodeCount}`,
    `--- Log ---`,
    ...report.log,
  ];
  return lines.join('\n');
}
