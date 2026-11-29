// GAME-AI-BEHAVIOR-TREE-R003
// Node run: Run a behavior node

import type { ActionNode, ConditionNode, BehaviorNode } from './define.js';
import type { TickContext } from './tick.js';

export function runActionNode(node: ActionNode, ctx: TickContext): import('./define.js').NodeStatus {
  if (!node.execute) {
    ctx.log?.push(`[node:${node.id}] no execute handler`);
    return 'failure';
  }
  ctx.log?.push(`[node:${node.id}] running action`);
  const result = node.execute();
  if (result instanceof Promise) {
    result.catch(() => {});
    return 'running';
  }
  ctx.log?.push(`[node:${node.id}] action complete: ${result}`);
  return result;
}

export function runConditionNode(node: ConditionNode, ctx: TickContext): import('./define.js').NodeStatus {
  if (!node.evaluate) {
    ctx.log?.push(`[node:${node.id}] no evaluate handler`);
    return 'failure';
  }
  const result = node.evaluate();
  ctx.log?.push(`[node:${node.id}] condition: ${result}`);
  return result ? 'success' : 'failure';
}

export function runNode(node: BehaviorNode, ctx: TickContext): import('./define.js').NodeStatus {
  if (node.type === 'action') return runActionNode(node as ActionNode, ctx);
  if (node.type === 'condition') return runConditionNode(node as ConditionNode, ctx);
  if (node.children) {
    ctx.log?.push(`[node:${node.id}] composite run`);
  }
  ctx.log?.push(`[node:${node.id}] node run complete`);
  return 'running';
}
