// GAME-NPC-ROUTINES-R005

/**
 * Break an NPC's routine for an emergency.
 * GAME-NPC-ROUTINES-R005
 */

import type { NpcId } from '../base-types.js';
import { getRoutine } from './define.js';

export interface RoutineBreak {
  npcId: NpcId;
  broken: boolean;
  reason: string;
  pausedStep: string;
}

/**
 * Break an NPC's routine for an emergency.
 * GAME-NPC-ROUTINES-R005
 */
export function breakRoutine(
  npcId: NpcId,
  reason: string = 'emergency'
): RoutineBreak {
  const routine = getRoutine(npcId);
  if (!routine) {
    return {
      npcId,
      broken: false,
      reason,
      pausedStep: '',
    };
  }

  const currentStep = routine.steps.find(
    s => s.id === routine.currentStepId
  );

  routine.active = false;

  return {
    npcId,
    broken: true,
    reason,
    pausedStep: currentStep?.id || '',
  };
}

export function resumeRoutine(npcId: NpcId): boolean {
  const routine = getRoutine(npcId);
  if (routine) {
    routine.active = true;
    return true;
  }
  return false;
}
