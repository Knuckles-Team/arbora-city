// GAME-NPC-TASKS-R005

/**
 * Prioritize tasks by urgency.
 * GAME-NPC-TASKS-R005
 */

import type { NpcId } from '../base-types.js';
import { getTasks } from './assign.js';

export interface PrioritizeResult {
  npcId: NpcId;
  orderedTaskIds: string[];
}

/**
 * Prioritize tasks by urgency.
 * GAME-NPC-TASKS-R005
 */
export function prioritizeTasks(npcId: NpcId): PrioritizeResult {
  const allTasks = getTasks(npcId);

  // Sort by priority (higher first), then by start time (earlier first)
  const sorted = allTasks
    .filter(t => t.state !== 'completed' && t.state !== 'failed')
    .sort((a, b) => {
      if (b.taskDef.priority !== a.taskDef.priority) {
        return b.taskDef.priority - a.taskDef.priority;
      }
      return a.startTime - b.startTime;
    });

  return {
    npcId,
    orderedTaskIds: sorted.map(t => t.taskDef.id),
  };
}
