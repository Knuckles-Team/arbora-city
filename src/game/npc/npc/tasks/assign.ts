// CITY-NPC-R012.1

/**
 * Task assignment to an NPC.
 * CITY-NPC-R012.1
 */

import type { NpcId, TaskDefinition, TaskInstance, TaskState } from '../base-types.js';

const tasks = new Map<NpcId, TaskInstance[]>();

/**
 * Assign a task to an NPC.
 * CITY-NPC-R012.1
 */
export function assignNpcTask(
  npcId: NpcId,
  taskDef: TaskDefinition
): TaskInstance {
  const instance: TaskInstance = {
    taskDef,
    state: 'active' as TaskState,
    startTime: Date.now(),
    endTime: Date.now() + taskDef.durationSeconds * 1000,
    progress: 0,
  };

  if (!tasks.has(npcId)) {
    tasks.set(npcId, []);
  }
  tasks.get(npcId)!.push(instance);

  return instance;
}

export function getTasks(npcId: NpcId): TaskInstance[] {
  return tasks.get(npcId) ?? [];
}

export function getActiveTask(npcId: NpcId): TaskInstance | undefined {
  const all = tasks.get(npcId);
  if (!all) return undefined;
  return all.find(t => t.state === 'active');
}

export function clearAllNpcTasks(npcId: NpcId): void {
  tasks.delete(npcId);
}

export function clearAllTasks(): void {
  tasks.clear();
}
