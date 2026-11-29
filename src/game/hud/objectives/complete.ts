// Mark an objective as complete
// GAME-HUD-OBJECTIVES-R004

import { type Objective } from '../types';

export interface CompleteOptions {
  showCompletionEffect?: boolean;
  unlockNext?: boolean;
}

/**
 * Mark an objective as complete.
 * The game marks an objective as complete.
 */
export function markObjectiveComplete(
  objective: Objective,
  _options?: CompleteOptions,
): Objective {
  return { ...objective, complete: true };
}

/**
 * Mark an objective as incomplete (revert completion).
 */
export function markObjectiveIncomplete(objective: Objective): Objective {
  return { ...objective, complete: false, progress: 0 };
}

/**
 * Check if all objectives are complete.
 */
export function areAllObjectivesComplete(objectives: Objective[]): boolean {
  return objectives.length > 0 && objectives.every((obj) => obj.complete);
}

/**
 * Find the next uncompleted objective.
 */
export function findNextObjective(objectives: Objective[]): Objective | null {
  const active = objectives
    .filter((obj) => !obj.complete)
    .sort((a, b) => a.order - b.order);
  return active.length > 0 ? active[0] : null;
}
