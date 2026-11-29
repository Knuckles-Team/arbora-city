// GAME-AI-DECISION-R002
// Decision making: Evaluate options and pick best action

import type { DecisionContext, DecisionOption, DecisionResult, DecisionAction, DecisionPriority } from './types.js';

export function makeDecision(ctx: DecisionContext): DecisionResult {
  const options = evaluateOptions(ctx);

  if (options.length === 0) {
    return {
      selectedAction: 'idle',
      reason: 'No viable actions available',
      priority: 'idle',
      confidence: 0,
    };
  }

  options.sort((a, b) => b.score - a.score);
  const best = options[0];

  return {
    selectedAction: best.action,
    targetId: best.target,
    reason: `Action "${best.action}" scored ${best.score.toFixed(1)}`,
    priority: best.priority,
    confidence: Math.min(best.score / 100, 1.0),
  };
}

export function evaluateOptions(ctx: DecisionContext): DecisionOption[] {
  const options: DecisionOption[] = [];

  // Critical: health below threshold - flee
  if (ctx.health < 20) {
    options.push({
      action: 'flee',
      priority: 'critical',
      score: 100,
    });
  }

  // High: has target and health is reasonable - attack
  if (ctx.hasTarget && ctx.health >= 20 && ctx.ammo > 0 && ctx.targetDistance < 50) {
    options.push({
      action: 'attack',
      priority: 'high',
      score: 80 + ctx.threatLevel * 10,
      target: ctx.hasTarget ? 'target' : undefined,
    });
  }

  // High: threat is present - defend
  if (ctx.threatLevel > 0.5) {
    options.push({
      action: 'defend',
      priority: 'high',
      score: 70 + ctx.threatLevel * 20,
    });
  }

  // Medium: move toward nearest objective
  if (ctx.objectives.length > 0) {
    const nearest = ctx.objectives
      .filter((o) => !o.completed)
      .sort((a, b) => a.distance - b.distance)[0];
    if (nearest) {
      options.push({
        action: 'move',
        priority: 'medium',
        score: 50 - nearest.distance * 0.5,
        target: nearest.id,
        params: { destination: nearest.id },
      });
    }
  }

  // Low: interact with nearest teammate
  if (ctx.teammates.length > 0) {
    options.push({
      action: 'interact',
      priority: 'low',
      score: 20,
      target: ctx.teammates[0]?.id,
    });
  }

  return options;
}

export function getPriorityWeight(priority: DecisionPriority): number {
  switch (priority) {
    case 'critical': return 100;
    case 'high': return 75;
    case 'medium': return 50;
    case 'low': return 25;
    case 'idle': return 0;
  }
}
