// GAME-NPC-ROUTINES-R004

/**
 * Randomize routine activities for variety.
 * GAME-NPC-ROUTINES-R004
 */

import type { NpcId, RoutineStep } from '../base-types.js';
import { getRoutine, addStep, defineDailyRoutine } from './define.js';

export interface RandomizeResult {
  npcId: NpcId;
  shuffledCount: number;
}

/**
 * Randomize routine activities for variety.
 * GAME-NPC-ROUTINES-R004
 */
export function randomizeRoutine(npcId: NpcId): RandomizeResult {
  const routine = getRoutine(npcId);
  if (!routine) {
    return { npcId, shuffledCount: 0 };
  }

  // Shuffle the steps array
  const steps = [...routine.steps];
  for (let i = steps.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [steps[i], steps[j]] = [steps[j], steps[i]];
  }
  routine.steps = steps;

  return { npcId, shuffledCount: steps.length };
}

/**
 * Create a randomized routine from a template.
 * GAME-NPC-ROUTINES-R004
 */
export function randomizeFromTemplate(
  npcId: NpcId,
  templateSteps: RoutineStep[]
): RandomizeResult {
  const shuffled = [...templateSteps];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  defineDailyRoutine(npcId, `random-routine-${npcId}`, shuffled);

  return { npcId, shuffledCount: shuffled.length };
}
