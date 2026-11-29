// GAME-AI-BEHAVIOR-TREE-R005
// Selector nodes: Try selector nodes until one succeeds

import type { BehaviorNode, NodeStatus } from './define.js';
import type { TickContext } from './tick.js';

export function runSelector(children: BehaviorNode[], ctx: TickContext): NodeStatus {
  let lastFailure: NodeStatus = 'failure';
  for (const child of children) {
    ctx.log.push(`[selector] trying child: ${child.id}`);
    const result = runNode(child, ctx);
    if (result === 'success' || result === 'running') {
      ctx.log.push(`[selector] child ${child.id} returned: ${result}`);
      return result;
    }
    lastFailure = result;
  }
  ctx.log.push('[selector] all children failed');
  return lastFailure;
}

function runNode(node: BehaviorNode, ctx: TickContext): NodeStatus {
  if (node.type === 'action' && node.execute) {
    const r = node.execute();
    if (r instanceof Promise) return 'running';
    return r;
  }
  if (node.type === 'condition' && node.evaluate) {
    return node.evaluate() ? 'success' : 'failure';
  }
  return 'failure';
}
