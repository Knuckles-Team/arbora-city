// GAME-NPC-ROUTINES-R003

/**
 * Schedule routine activities by time of day.
 * GAME-NPC-ROUTINES-R003
 */

import type { NpcId, HourOfDay } from '../base-types.js';
import { getRoutine } from './define.js';

export interface TimeScheduleResult {
  npcId: NpcId;
  currentTime: HourOfDay;
  scheduledAction: string;
  nextActionTime: HourOfDay | null;
  stepId: string;
}

/**
 * Schedule routine activities by time of day.
 * GAME-NPC-ROUTINES-R003
 */
export function scheduleRoutineTime(
  npcId: NpcId,
  currentHour: HourOfDay
): TimeScheduleResult {
  const routine = getRoutine(npcId);
  if (!routine || routine.steps.length === 0) {
    return {
      npcId,
      currentTime: currentHour,
      scheduledAction: 'idle',
      nextActionTime: null,
      stepId: '',
    };
  }

  const step = routine.steps[routine.startIndex] || routine.steps[0];

  // Simple round-robin scheduling
  const totalSteps = routine.steps.length;
  const index = (currentHour % totalSteps + totalSteps) % totalSteps;
  const scheduledStep = routine.steps[index];

  return {
    npcId,
    currentTime: currentHour,
    scheduledAction: scheduledStep?.action || 'idle',
    nextActionTime: (index + 1) % totalSteps,
    stepId: scheduledStep?.id || '',
  };
}
