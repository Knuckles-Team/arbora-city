// GAME-AI-BEHAVIOR-TREE-R001
// Tree definition: Define a behavior tree with nodes

export type NodeStatus = 'running' | 'success' | 'failure';

export interface BehaviorNode {
  id: string;
  type: 'root' | 'composite' | 'action' | 'condition' | 'decorator';
  children?: BehaviorNode[];
  name?: string;
  metadata?: Record<string, unknown>;
  /** Node subtype, e.g. composite kind or action/condition name. */
  subtype?: string;
  /** Action handler; may complete synchronously or asynchronously. */
  execute?: () => NodeStatus | Promise<NodeStatus>;
  /** Condition predicate. */
  evaluate?: () => boolean;
}

export interface CompositeNode extends BehaviorNode {
  type: 'composite';
  subtype: 'sequence' | 'selector' | 'parallel';
  children: BehaviorNode[];
}

export interface DecoratorNode extends BehaviorNode {
  type: 'decorator';
  subtype: 'inverter' | 'repeat' | 'limiter';
  child: BehaviorNode;
  maxCount?: number;
  repeatCount?: number;
}

export interface ActionNode extends BehaviorNode {
  type: 'action';
  subtype: string; // e.g., 'move', 'attack', 'idle'
  execute?: () => NodeStatus | Promise<NodeStatus>;
}

export interface ConditionNode extends BehaviorNode {
  type: 'condition';
  subtype: string; // e.g., 'has-health', 'has-target'
  evaluate?: () => boolean;
}

export interface BehaviorTree {
  id: string;
  name: string;
  root: BehaviorNode;
  nodes: Map<string, BehaviorNode>;
  status: 'idle' | 'running' | 'stopped';
}

export function createTree(id: string, name: string, root: BehaviorNode): BehaviorTree {
  const nodes = new Map<string, BehaviorNode>();
  function collect(node: BehaviorNode) {
    nodes.set(node.id, node);
    if (node.children) {
      for (const child of node.children) collect(child);
    }
  }
  if (root.children) {
    for (const child of root.children) collect(child);
  }
  collect(root);
  return { id, name, root, nodes, status: 'idle' };
}

export function findNode(tree: BehaviorTree, id: string): BehaviorNode | undefined {
  return tree.nodes.get(id);
}
