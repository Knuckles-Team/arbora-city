// GAME-NPC-TASK-TYPES-R001

/**
 * Task type definitions for NPCs.
 * GAME-NPC-TASK-TYPES-R001
 */

import type { TaskType } from '../base-types.js';

export interface TaskTypeDef {
  id: TaskType;
  name: string;
  description: string;
  requiresInventory: boolean;
  defaultDuration: number;
  defaultPriority: number;
}

const taskTypes: Record<TaskType, TaskTypeDef> = {
  patrol: {
    id: 'patrol',
    name: 'Patrol',
    description: 'Walk a set route checking surroundings',
    requiresInventory: false,
    defaultDuration: 60,
    defaultPriority: 5,
  },
  guard: {
    id: 'guard',
    name: 'Guard',
    description: 'Stand guard at a location',
    requiresInventory: false,
    defaultDuration: 120,
    defaultPriority: 8,
  },
  shop: {
    id: 'shop',
    name: 'Shop',
    description: 'Visit and browse shops',
    requiresInventory: false,
    defaultDuration: 30,
    defaultPriority: 3,
  },
  rest: {
    id: 'rest',
    name: 'Rest',
    description: 'Take a break and recover',
    requiresInventory: false,
    defaultDuration: 600,
    defaultPriority: 2,
  },
  work: {
    id: 'work',
    name: 'Work',
    description: 'Perform job duties',
    requiresInventory: false,
    defaultDuration: 480,
    defaultPriority: 6,
  },
  socialize: {
    id: 'socialize',
    name: 'Socialize',
    description: 'Talk with other NPCs',
    requiresInventory: false,
    defaultDuration: 20,
    defaultPriority: 4,
  },
  combat: {
    id: 'combat',
    name: 'Combat',
    description: 'Engage in combat',
    requiresInventory: true,
    defaultDuration: 30,
    defaultPriority: 10,
  },
  flee: {
    id: 'flee',
    name: 'Flee',
    description: 'Run away from danger',
    requiresInventory: false,
    defaultDuration: 30,
    defaultPriority: 9,
  },
  escort: {
    id: 'escort',
    name: 'Escort',
    description: 'Protect and follow another NPC',
    requiresInventory: true,
    defaultDuration: 120,
    defaultPriority: 7,
  },
  follow: {
    id: 'follow',
    name: 'Follow',
    description: 'Follow a target NPC',
    requiresInventory: false,
    defaultDuration: 60,
    defaultPriority: 6,
  },
  idle: {
    id: 'idle',
    name: 'Idle',
    description: 'Do nothing until prompted',
    requiresInventory: false,
    defaultDuration: 0,
    defaultPriority: 0,
  },
};

/**
 * Define an NPC task type.
 * GAME-NPC-TASK-TYPES-R001
 */
export function getTaskType(id: TaskType): TaskTypeDef {
  return taskTypes[id] || taskTypes.idle;
}

export function getAllTaskTypes(): TaskTypeDef[] {
  return Object.values(taskTypes);
}

export function registerTaskType(type: TaskTypeDef): void {
  (taskTypes as Record<string, TaskTypeDef>)[type.id] = type;
}
