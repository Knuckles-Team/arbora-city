// GAME-AI-DECISION-R003
// Agent decision loop: Integrate decision making with agent state

import type { DecisionContext, DecisionResult } from './types.js';
import { makeDecision } from './make.js';

export interface DecisionAgentState {
  id: string;
  decisionCooldown: number;
  lastDecisionTime: number;
  lastDecision?: DecisionResult;
}

export function createDecisionAgent(id: string, cooldownMs = 500): DecisionAgentState {
  return {
    id,
    decisionCooldown: cooldownMs,
    lastDecisionTime: 0,
    lastDecision: undefined,
  };
}

export function tickDecision(agent: DecisionAgentState, ctx: DecisionContext): DecisionResult | null {
  const now = Date.now();
  if (now - agent.lastDecisionTime < agent.decisionCooldown) {
    return agent.lastDecision ?? null;
  }

  const result = makeDecision(ctx);
  agent.lastDecisionTime = now;
  agent.lastDecision = result;
  return result;
}

export function cancelDecision(agent: DecisionAgentState): void {
  agent.lastDecision = undefined;
  agent.lastDecisionTime = 0;
}
