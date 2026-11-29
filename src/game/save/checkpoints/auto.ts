// spec: GAME-SAVE-CHECKPOINTS-R004
import type { CheckpointRecord, SaveSlotId, WorldPosition } from '../../persistence/types.js';
import { createCheckpoint } from './create.js';

/**
 * Events that should trigger an auto-checkpoint.
 */
export const AutoCheckpointEvent = {
  MissionStart: 'mission_start',
  MissionComplete: 'mission_complete',
  EnteredBuilding: 'entered_building',
  PurchasedVehicle: 'purchased_vehicle',
  HighWantedLevel: 'high_wanted_level',
  BeforeSave: 'before_save',
} as const;
export type AutoCheckpointEvent = (typeof AutoCheckpointEvent)[keyof typeof AutoCheckpointEvent];

/**
 * In-memory registry of auto-checkpoint rules.
 */
interface AutoCheckpointRule {
  event: AutoCheckpointEvent;
  enabled: boolean;
  name?: string;
}

const rules: Map<AutoCheckpointEvent, AutoCheckpointRule> = new Map();

/**
 * Register an auto-checkpoint rule.
 * @param event - The game event that triggers checkpointing.
 * @param enabled - Whether the rule is active.
 * @param name - Optional custom name for the auto-checkpoint.
 */
export function registerRule(
  event: AutoCheckpointEvent,
  enabled: boolean = true,
  name?: string,
): void {
  rules.set(event, { event, enabled, name });
}

/**
 * Check if an event should trigger an auto-checkpoint.
 * @param event - The game event.
 * @returns True if an auto-checkpoint should be created.
 */
export function shouldAutoCheckpoint(event: AutoCheckpointEvent): boolean {
  const rule = rules.get(event);
  return rule ? rule.enabled : false;
}

/**
 * Create an auto-checkpoint for a given game event.
 * @param slotId - The save slot identifier.
 * @param event - The game event that triggered this auto-checkpoint.
 * @param position - The current world position.
 * @returns The created checkpoint record.
 */
export function triggerAutoCheckpoint(
  slotId: SaveSlotId,
  event: AutoCheckpointEvent,
  position: WorldPosition,
): CheckpointRecord {
  const rule = rules.get(event);
  const name = rule?.name ?? `Auto-${event}-${Date.now()}`;

  return createCheckpoint(slotId, position, name);
}

/**
 * Initialize default auto-checkpoint rules.
 */
export function initDefaultRules(): void {
  rules.set(AutoCheckpointEvent.MissionStart, {
    event: AutoCheckpointEvent.MissionStart,
    enabled: true,
    name: 'Mission Start',
  });
  rules.set(AutoCheckpointEvent.MissionComplete, {
    event: AutoCheckpointEvent.MissionComplete,
    enabled: true,
    name: 'Mission Complete',
  });
  rules.set(AutoCheckpointEvent.EnteredBuilding, {
    event: AutoCheckpointEvent.EnteredBuilding,
    enabled: true,
    name: 'Entered Building',
  });
  rules.set(AutoCheckpointEvent.BeforeSave, {
    event: AutoCheckpointEvent.BeforeSave,
    enabled: true,
    name: 'Before Save',
  });
}

/**
 * Get all configured auto-checkpoint rules.
 * @returns Array of rule records.
 */
export function getAllRules(): AutoCheckpointRule[] {
  return Array.from(rules.values());
}
