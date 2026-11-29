// GAME-CITY-PARKS-R004

import { type CityPark, ParkType } from './place.js';

/** NPC role within a park. */
export const ParkNPCRole = {
  Janitor: 0,
  Guard: 1,
  Vendor: 2,
  Visitor: 3,
  ExerciseInstructor: 4,
} as const;
export type ParkNPCRole = (typeof ParkNPCRole)[keyof typeof ParkNPCRole];

/** A park NPC. */
export interface ParkNPC {
  /** Unique NPC ID. */
  id: number;
  /** Role in the park. */
  role: ParkNPCRole;
  /** Owning park ID. */
  parkId: number;
  /** Current activity 0..100 (busy = higher). */
  activityLevel: number;
  /** Mood -100..100 (-100 angry, 100 happy). */
  mood: number;
  /** Whether the NPC is currently present. */
  present: boolean;
}

/**
 * Spawn NPCs in a park based on its type.
 * @param park - The park to spawn NPCs in.
 * @param count - Number of NPCs to spawn.
 * @param idStart - Starting NPC ID.
 * @returns Array of created ParkNPC instances.
 */
export function spawnParkNPCs(
  park: CityPark,
  count: number = 3,
  idStart: number = 0,
): ParkNPC[] {
  const npcs: ParkNPC[] = [];

  for (let i = 0; i < count; i++) {
    const role = getRoleForPark(park.type, i, count);
    npcs.push({
      id: idStart + i,
      role,
      parkId: park.id,
      activityLevel: role === ParkNPCRole.Visitor ? 20 + Math.floor(Math.random() * 40) : 100,
      mood: 0,
      present: true,
    });
  }

  return npcs;
}

/**
 * Get an appropriate role for a park based on its type.
 */
function getRoleForPark(parkType: ParkType, index: number, _total: number): ParkNPCRole {
  const rolesByType: Record<ParkType, ParkNPCRole[]> = {
    [ParkType.Playground]: [ParkNPCRole.Guard, ParkNPCRole.Vendor, ParkNPCRole.Visitor, ParkNPCRole.Visitor, ParkNPCRole.Visitor],
    [ParkType.Garden]: [ParkNPCRole.Janitor, ParkNPCRole.Vendor, ParkNPCRole.Visitor, ParkNPCRole.Visitor],
    [ParkType.SportsField]: [ParkNPCRole.ExerciseInstructor, ParkNPCRole.Guard, ParkNPCRole.Visitor],
    [ParkType.LakePark]: [ParkNPCRole.Guard, ParkNPCRole.Janitor, ParkNPCRole.Vendor, ParkNPCRole.Visitor],
    [ParkType.Forest]: [ParkNPCRole.Guard, ParkNPCRole.Janitor, ParkNPCRole.Visitor],
  };

  return rolesByType[parkType][index % rolesByType[parkType].length];
}

/**
 * Get all present NPCs in a park.
 */
export function getPresentNPCs(parkId: number, npcs: ParkNPC[]): ParkNPC[] {
  return npcs.filter(n => n.parkId === parkId && n.present);
}

/**
 * Update NPC mood based on park condition.
 * @param npcs - Park NPCs to update.
 */
export function updateNPCMood(npcs: ParkNPC[]): void {
  for (const npc of npcs) {
    if (!npc.present) continue;

    // Better park condition = better mood
    // This is a simplification; in reality it would depend on specific conditions
    if (npc.role === ParkNPCRole.Janitor) {
      npc.mood = -20; // Janitors are always somewhat stressed
    } else if (npc.role === ParkNPCRole.Guard) {
      npc.mood = 10;
    }
  }
}
