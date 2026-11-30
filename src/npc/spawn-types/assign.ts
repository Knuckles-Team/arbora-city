// GAME-NPC-SPAWN-TYPES-R002

/**
 * Spawn type assignment for spawn points.
 * GAME-NPC-SPAWN-TYPES-R002
 */

import type { SpawnPoint } from './define.js';

export interface AssignedSpawn {
  spawnId: string;
  spawnType: string;
  tile: { x: number; y: number };
  facingAngle: number;
  minCount: number;
  maxCount: number;
  respawns: boolean;
  respawnDelayMs: number;
  assignedAt: number;
}

const assignments = new Map<string, AssignedSpawn>();

export function assignSpawnType(point: SpawnPoint, type: string): void {
  if (!['static', 'patrol', 'patrol_random', 'guard', 'shopkeeper', 'wanderer', 'escort'].includes(type)) {
    throw new Error(`Invalid spawn type: ${type}`);
  }
  const assignment: AssignedSpawn = {
    spawnId: point.id,
    spawnType: type,
    tile: { x: Math.round(point.position.x), y: Math.round(point.position.y) },
    facingAngle: 0,
    minCount: 1,
    maxCount: 1,
    respawns: true,
    respawnDelayMs: 5000,
    assignedAt: Date.now(),
  };
  assignments.set(point.id, assignment);
}

export function getSpawnAssignment(pointId: string): AssignedSpawn | undefined {
  return assignments.get(pointId);
}

export function removeAssignment(pointId: string): boolean {
  return assignments.delete(pointId);
}

export function getAllSpawnAssignments(): AssignedSpawn[] {
  return Array.from(assignments.values());
}

export function clearAllAssignments(): void {
  assignments.clear();
}
