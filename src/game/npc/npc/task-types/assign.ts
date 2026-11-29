// GAME-NPC-TASK-TYPES-R002

/**
 * Assign a task to an NPC.
 * GAME-NPC-TASK-TYPES-R002
 */

import type { NpcId, TaskType } from '../base-types.js';
import { getTaskType } from './define.js';

export interface TaskAssignment {
  npcId: NpcId;
  taskType: TaskType;
  assignedAt: number;
  active: boolean;
}

const assignments = new Map<NpcId, TaskAssignment>();

/**
 * Assign a task to an NPC.
 * GAME-NPC-TASK-TYPES-R002
 */
export function assignTask(
  npcId: NpcId,
  taskType: TaskType
): TaskAssignment {
  // Validate the task type exists
  getTaskType(taskType);

  const assignment: TaskAssignment = {
    npcId,
    taskType,
    assignedAt: Date.now(),
    active: true,
  };

  assignments.set(npcId, assignment);
  return assignment;
}

export function getAssignment(npcId: NpcId): TaskAssignment | undefined {
  return assignments.get(npcId);
}

export function clearAssignment(npcId: NpcId): void {
  assignments.delete(npcId);
}

export function clearAllAssignments(): void {
  assignments.clear();
}
