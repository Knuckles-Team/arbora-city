// GAME-NPC-TASK-TYPES-R003

/**
 * Track whether an NPC has completed a task.
 * GAME-NPC-TASK-TYPES-R003
 */

import type { NpcId, TaskType } from '../base-types.js';
import { getAssignment } from './assign.js';
import { getTaskType } from './define.js';

export interface TaskCompletionRecord {
  npcId: NpcId;
  taskType: TaskType;
  completed: boolean;
  completedAt?: number;
}

const completions = new Map<NpcId, TaskCompletionRecord>();

/**
 * Track whether an NPC has completed a task.
 * GAME-NPC-TASK-TYPES-R003
 */
export function trackCompletion(
  npcId: NpcId,
  taskType: TaskType
): TaskCompletionRecord {
  const record: TaskCompletionRecord = {
    npcId,
    taskType,
    completed: true,
    completedAt: Date.now(),
  };

  completions.set(npcId, record);
  return record;
}

export function isCompleted(npcId: NpcId): boolean {
  const record = completions.get(npcId);
  return record?.completed ?? false;
}

export function getCompletion(npcId: NpcId): TaskCompletionRecord | undefined {
  return completions.get(npcId);
}

export function getCompletedTasks(npcId: NpcId): TaskType[] {
  const record = completions.get(npcId);
  return record ? [record.taskType] : [];
}

export function clearCompletion(npcId: NpcId): void {
  completions.delete(npcId);
}

export function clearAllCompletions(): void {
  completions.clear();
}
