// GAME-AI-BEHAVIOR-TREE-R002
// Tree tick: Tick a behavior tree

import type { BehaviorTree, NodeStatus } from './define.js';

export interface TickContext {
  tickId: number;
  startTime: number;
  log: string[];
}

export function tickTree(tree: BehaviorTree, ctx: TickContext): NodeStatus {
  tree.status = 'running';
  const startTime = Date.now();
  ctx.startTime = startTime;
  ctx.tickId++;
  ctx.log.push(`[tick ${ctx.tickId}] Starting tree "${tree.name}"`);
  const result = tickNode(tree.root, ctx);
  ctx.log.push(`[tick ${ctx.tickId}] Result: ${result}`);
  if (result !== 'running') {
    tree.status = 'idle';
  }
  return result;
}

function tickNode(node: import('./define.js').BehaviorNode, ctx: TickContext): NodeStatus {
  if (node.type === 'action' && node.execute) {
    const status = node.execute();
    ctx.log.push(`[node:${node.id}] action executed`);
    if (status instanceof Promise) {
      status.catch(() => 'failure');
      return 'running';
    }
    return status;
  }
  if (node.type === 'condition' && node.evaluate) {
    const result = node.evaluate();
    ctx.log.push(`[node:${node.id}] condition: ${result}`);
    return result ? 'success' : 'failure';
  }
  if (node.children && node.children.length > 0) {
    ctx.log.push(`[node:${node.id}] composite tick`);
    if (node.type === 'root' || node.subtype === 'selector') {
      for (const child of node.children) {
        const r = tickNode(child, ctx);
        if (r === 'success' || r === 'running') return r;
      }
      return 'failure';
    }
    if (node.subtype === 'sequence') {
      for (const child of node.children) {
        const r = tickNode(child, ctx);
        if (r === 'failure' || r === 'running') return r;
      }
      return 'success';
    }
  }
  return 'failure';
}
