// GAME-NPC-TASKS-R002

/**
 * Task execution.
 * GAME-NPC-TASKS-R002
 */

import type { NpcId } from '../base-types.js';
import { getActiveTask } from './assign.js';

export interface ExecutionResult {
  npcId: NpcId;
  taskId: string;
  progress: number;
  completed: boolean;
  failed: boolean;
}

/**
 * Execute an assigned task.
 * GAME-NPC-TASKS-R002
 */
export function executeTask(
  npcId: NpcId,
  elapsedMs: number
): ExecutionResult {
  const task = getActiveTask(npcId);
  if (!task) {
    return {
      npcId,
      taskId: '',
      progress: 0,
      completed: false,
      failed: true,
    };
  }

  // Calculate progress
  const duration = task.taskDef.durationSeconds * 1000;
  task.progress = Math.min(1, elapsedMs / duration);

  if (task.progress >= 1) {
    task.state = 'completed';
    return {
      npcId,
      taskId: task.taskDef.id,
      progress: 1,
      completed: true,
      failed: false,
    };
  }

  return {
    npcId,
    taskId: task.taskDef.id,
    progress: task.progress,
    completed: false,
    failed: false,
  };
}
