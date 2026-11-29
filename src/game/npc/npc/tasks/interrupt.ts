// GAME-NPC-TASKS-R006

/**
 * Interrupt an NPC's current task.
 * GAME-NPC-TASKS-R006
 */

import type { NpcId } from '../base-types.js';
import { getActiveTask, getTasks } from './assign.js';

export interface InterruptResult {
  npcId: NpcId;
  taskId: string;
  interrupted: boolean;
  reason: string;
}

/**
 * Interrupt an NPC's current task.
 * GAME-NPC-TASKS-R006
 */
export function interruptTask(
  npcId: NpcId,
  reason: string = 'external_interruption'
): InterruptResult {
  const activeTask = getActiveTask(npcId);
  if (!activeTask) {
    return {
      npcId,
      taskId: '',
      interrupted: false,
      reason,
    };
  }

  activeTask.state = 'paused';

  return {
    npcId,
    taskId: activeTask.taskDef.id,
    interrupted: true,
    reason,
  };
}

export function cancelTask(npcId: NpcId): boolean {
  const allTasks = getTasks(npcId);
  const idx = allTasks.findIndex(t => t.state === 'active' || t.state === 'paused');
  if (idx >= 0) {
    allTasks[idx].state = 'failed';
    allTasks.splice(idx, 1);
    return true;
  }
  return false;
}
