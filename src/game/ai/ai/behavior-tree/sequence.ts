// GAME-AI-BEHAVIOR-TREE-R004
// Sequence nodes: Sequence multiple behavior nodes

import type { BehaviorNode, NodeStatus } from './define.js';
import type { TickContext } from './tick.js';

export function runSequence(children: BehaviorNode[], ctx: TickContext): NodeStatus {
  for (const child of children) {
    ctx.log.push(`[sequence] evaluating child: ${child.id}`);
    const result = runNode(child, ctx);
    if (result === 'failure' || result === 'running') {
      ctx.log.push(`[sequence] child ${child.id} returned: ${result}, stopping sequence`);
      return result;
    }
  }
  ctx.log.push('[sequence] all children succeeded');
  return 'success';
}

function runNode(node: BehaviorNode, _ctx: TickContext): NodeStatus {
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
