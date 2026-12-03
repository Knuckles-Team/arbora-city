// CITY-NPC-R012.1

/**
 * Mark a task as failed.
 * CITY-NPC-R012.1
 */

import type { NpcId } from '../base-types.js';
import { getTasks } from './assign.js';

export interface FailResult {
  npcId: NpcId;
  taskId: string;
  reason: string;
  success: boolean;
}

/**
 * Mark a task as failed.
 * CITY-NPC-R012.1
 */
export function failTask(
  npcId: NpcId,
  taskId: string,
  reason: string = 'task_failed'
): FailResult {
  const allTasks = getTasks(npcId);
  const task = allTasks.find(t => t.taskDef.id === taskId);
  if (!task) {
    return { npcId, taskId, reason, success: false };
  }

  task.state = 'failed';

  return { npcId, taskId, reason, success: true };
}
