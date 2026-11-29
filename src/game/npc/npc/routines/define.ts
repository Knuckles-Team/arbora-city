// GAME-NPC-ROUTINES-R001

/**
 * Routine definition with time blocks.
 * GAME-NPC-ROUTINES-R001
 */

import type { NpcId, Routine, RoutineStep } from '../base-types.js';

const routines = new Map<NpcId, Routine>();
let routineIdCounter = 0;

/**
 * Define a daily routine with time blocks.
 * GAME-NPC-ROUTINES-R001
 */
export function defineDailyRoutine(
  npcId: NpcId,
  name: string,
  steps: RoutineStep[]
): Routine {
  const id = `routine-${++routineIdCounter}`;
  const routine: Routine = {
    id,
    name,
    steps,
    startIndex: 0,
    currentStepId: steps[0]?.id || '',
    active: true,
  };
  routines.set(npcId, routine);
  return routine;
}

export function getRoutine(npcId: NpcId): Routine | undefined {
  return routines.get(npcId);
}

export function getAllRoutines(): Routine[] {
  return Array.from(routines.values());
}

export function addStep(npcId: NpcId, step: RoutineStep): void {
  const routine = routines.get(npcId);
  if (routine) {
    routine.steps.push(step);
    if (!routine.currentStepId) {
      routine.currentStepId = step.id;
    }
  }
}

export function removeStep(npcId: NpcId, stepId: string): boolean {
  const routine = routines.get(npcId);
  if (!routine) return false;

  const idx = routine.steps.findIndex(s => s.id === stepId);
  if (idx >= 0) {
    routine.steps.splice(idx, 1);
    if (routine.currentStepId === stepId) {
      routine.currentStepId = routine.steps[0]?.id || '';
    }
    return true;
  }
  return false;
}

export function disableRoutine(npcId: NpcId): boolean {
  const routine = routines.get(npcId);
  if (routine) {
    routine.active = false;
    return true;
  }
  return false;
}
