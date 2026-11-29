// GAME-NPC-ROUTINES-R001

/**
 * Main NPC system index.
 * Re-exports all NPC subsystems and provides the central NPC registry.
 */

// --- Shared types (base-types.ts) ---
export type {
  NpcId, NpcName, Vec3, TilePos, FacingAngle, Speed,
  FactionId, ReputationValue, EmotionalState, AlertnessLevel,
  AlertStatus, TaskId, TaskState, NpcInventoryItem, NpcSlot,
  MemoryEntry, HourOfDay, TimeRange, ScheduleEntry,
  TaskDefinition, TaskInstance, TaskType,
  SpawnType, SpawnConfig,
  VisibilityRange, DetectionMode, VisibilityResult,
  DialogueLine, DialogueChoice, DialogueEffect,
  AlertSeverity, AlertEvent,
  HelpCall,
  EmotionExpression,
  FactionRelation,
  ReputationRecord,
  RoutineStep, Routine,
  ShopItem, ShoppingSession,
  SleepState,
  PatrolRoute,
  AlertnessState,
  NpcState,
  VisibilityCheck,
  NpcError, NpcResult,
} from './base-types.js';

// --- Re-export base types for direct use ---
export type { Vec3 as Vec3Type } from './base-types.js';

// --- Type re-exports (non-conflicting names) ---
export type { NpcState as NpcStateType, TilePos as TilePosType, NpcResult as NpcResultType } from './base-types.js';

// --- Sub-system exports (selective to avoid name collisions) ---
// spawn-types (core types only, assign handled separately)
export * from './spawn-types/define.js';
export * from './spawn-types/rate.js';
export * from './spawn-types/select.js';

export * from './visibility/distance.js';
export * from './visibility/lod.js';
export * from './visibility/cull.js';
export * from './visibility/optimize.js';

export * from './name-tag/render.js';
export * from './name-tag/cull.js';
export * from './name-tag/style.js';
export * from './name-tag/position.js';

export * from './combat-alert/trigger.js';
export * from './combat-alert/broadcast.js';
export * from './combat-alert/respond.js';

export * from './call-help/play.js';
export * from './call-help/target.js';
export * from './call-help/spawn.js';

export * from './flee/trigger.js';
export * from './flee/path.js';
export * from './flee/destination.js';
export * from './flee/stop.js';

export * from './escort/assign.js';
export * from './escort/path.js';
export * from './escort/protect.js';
export * from './escort/cancel.js';

export * from './follow/command.js';
export * from './follow/distance.js';
export * from './follow/stop.js';
export * from './follow/wait.js';
export * from './follow/stay.js';

export * from './inventory/equip.js';
export * from './inventory/drop.js';
export * from './inventory/loot.js';
export * from './inventory/search.js';
export * from './inventory/variety.js';

export * from './trade/open.js';
export * from './trade/select.js';
export * from './trade/price.js';
export * from './trade/complete.js';
export * from './trade/cancel.js';

export * from './gossip/generate.js';
export * from './gossip/distribute.js';
export * from './gossip/reputation.js';
export * from './gossip/decay.js';

export * from './emotions/set.js';
export * from './emotions/anim.js';
export * from './emotions/transition.js';
export * from './emotions/behavior.js';
export * from './emotions/indicator.js';

export * from './faction/define.js';
export * from './faction/assign.js';
export * from './faction/relationship.js';
export * from './faction/conflict.js';
export * from './faction/join.js';

export * from './reputation/define.js';
export * from './reputation/increase.js';
export * from './reputation/decrease.js';
export * from './reputation/query.js';
export * from './reputation/effect.js';

export * from './schedule/define.js';
export * from './schedule/work.js';
export * from './schedule/navigate.js';
export * from './schedule/time.js';
export * from './schedule/skip.js';
export * from './schedule/randomize.js';

export * from './shopping/visit.js';
export * from './shopping/browse.js';
export * from './shopping/buy.js';
export * from './shopping/spend.js';
export * from './shopping/carry.js';
export * from './shopping/random.js';

export * from './sleep/assign.js';
export * from './sleep/sleep.js';
export * from './sleep/animate.js';
export * from './sleep/wake.js';
export * from './sleep/interrupt.js';
export * from './sleep/navigate.js';

export * from './memory/store.js';
export * from './memory/retrieve.js';
export * from './memory/decay.js';
export * from './memory/associate.js';
export * from './memory/modify.js';
export * from './memory/delete.js';

export * from './patrol/define.js';
export * from './patrol/navigate.js';
export * from './patrol/pause.js';
export * from './patrol/loop.js';
export * from './patrol/interrupt.js';

export * from './alertness/calm.js';
export * from './alertness/alert.js';
export * from './alertness/suspicious.js';
export * from './alertness/trans-calms-alert.js';
export * from './alertness/return.js';

export * from './routines/define.js';
export * from './routines/execute.js';
export * from './routines/schedule.js';
export * from './routines/randomize.js';
export * from './routines/break.js';

export * from './tasks/assign.js';
export * from './tasks/execute.js';
export * from './tasks/complete.js';
export * from './tasks/fail.js';
export * from './tasks/prioritize.js';
export * from './tasks/interrupt.js';

export * from './task-types/define.js';
export * from './task-types/assign.js';
export * from './task-types/track.js';

export * from './dialogue/index.js';

// --- Central NPC Registry ---

const npcRegistry = new Map<string, import('./base-types.js').NpcState>();

/**
 * Register a new NPC in the registry.
 * GAME-NPC-ROUTINES-R001
 */
export function registerNpc(npc: import('./base-types.js').NpcState): void {
  if (npcRegistry.has(npc.id)) {
    throw new Error(`NPC with id '${npc.id}' is already registered`);
  }
  npcRegistry.set(npc.id, npc);
}

/**
 * Get an NPC by its ID.
 * GAME-NPC-ROUTINES-R001
 */
export function getNpc(id: string): import('./base-types.js').NpcState | undefined {
  return npcRegistry.get(id);
}

/**
 * Update an NPC's position.
 * GAME-NPC-ROUTINES-R001
 */
export function updateNpcPosition(id: string, pos: import('./base-types.js').TilePos): import('./base-types.js').NpcResult<void> {
  const npc = npcRegistry.get(id);
  if (!npc) {
    return { success: false, error: { code: 'NPC_NOT_FOUND', message: `NPC '${id}' not found`, context: { id } } };
  }
  npc.position = { ...pos };
  npc.lastUpdated = Date.now();
  return { success: true };
}

/**
 * Get all registered NPCs.
 * GAME-NPC-ROUTINES-R001
 */
export function getAllNpcs(): ReadonlyArray<import('./base-types.js').NpcState> {
  return Array.from(npcRegistry.values());
}

/**
 * Remove an NPC from the registry.
 * GAME-NPC-ROUTINES-R001
 */
export function removeNpc(id: string): boolean {
  return npcRegistry.delete(id);
}
