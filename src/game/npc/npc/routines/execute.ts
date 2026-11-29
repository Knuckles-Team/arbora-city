// GAME-NPC-ROUTINES-R002

/**
 * Execute an NPC's daily routine.
 * GAME-NPC-ROUTINES-R002
 */

import type { NpcId } from '../base-types.js';
import { getRoutine } from './define.js';

export interface RoutineExecution {
  npcId: NpcId;
  stepId: string;
  action: string;
  remainingMs: number;
  completed: boolean;
}

/**
 * Execute an NPC's daily routine.
 * GAME-NPC-ROUTINES-R002
 */
export function executeRoutine(npcId: NpcId, timeMs: number): RoutineExecution {
  const routine = getRoutine(npcId);
  if (!routine || !routine.active) {
    return {
      npcId,
      stepId: '',
      action: 'idle',
      remainingMs: 0,
      completed: true,
    };
  }

  const step = routine.steps.find(s => s.id === routine.currentStepId);
  if (!step) {
    return {
      npcId,
      stepId: '',
      action: 'idle',
      remainingMs: 0,
      completed: true,
    };
  }

  return {
    npcId,
    stepId: step.id,
    action: step.action,
    remainingMs: Math.max(0, (step.durationSeconds * 1000) - timeMs),
    completed: timeMs >= step.durationSeconds * 1000,
  };
}
