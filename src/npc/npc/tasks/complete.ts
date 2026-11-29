// GAME-NPC-TASKS-R003

/**
 * Mark a task as complete.
 * GAME-NPC-TASKS-R003
 */

import type { NpcId } from '../base-types.js';
import { getTasks } from './assign.js';

export interface CompleteResult {
  npcId: NpcId;
  taskId: string;
  success: boolean;
}

/**
 * Mark a task as complete.
 * GAME-NPC-TASKS-R003
 */
export function completeTask(
  npcId: NpcId,
  taskId: string
): CompleteResult {
  const allTasks = getTasks(npcId);
  const task = allTasks.find(t => t.taskDef.id === taskId);
  if (!task) {
    return { npcId, taskId, success: false };
  }

  task.state = 'completed';
  task.progress = 1;

  return { npcId, taskId, success: true };
}
