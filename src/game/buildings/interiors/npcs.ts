// Spawn NPCs inside buildings
// GAME-BUILDINGS-INTERIORS-R007

import { type Room } from '../types';

export interface NpcSpawnConfig {
  npcType: string;
  roomId: string;
  position: { x: number; z: number };
  role?: string;
}

/**
 * Spawn NPCs inside buildings.
 * The game spawns NPCs inside buildings.
 */
export function spawnInteriorNpc(
  room: Room,
  config: NpcSpawnConfig,
): Room {
  const npcId = `npc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    ...room,
    spawnedNpcs: [
      ...room.spawnedNpcs,
      {
        id: npcId,
        type: config.npcType,
        roomId: config.roomId,
        position: {
          x: config.position.x,
          y: 0,
          z: config.position.z,
        },
        role: config.role ?? 'citizen',
        active: true,
      },
    ],
  };
}

/**
 * Remove an NPC from a room.
 */
export function removeInteriorNpc(room: Room, npcId: string): Room {
  return {
    ...room,
    spawnedNpcs: room.spawnedNpcs.filter((n) => n.id !== npcId),
  };
}

/**
 * Count NPCs in a room.
 */
export function countInteriorNpcs(room: Room): number {
  return room.spawnedNpcs.filter((n) => n.active).length;
}

/**
 * Get all active NPCs in a room.
 */
export function getActiveNpcs(room: Room): Array<{ id: string; type: string; position: { x: number; y: number; z: number } }> {
  return room.spawnedNpcs
    .filter((n) => n.active)
    .map((n) => ({
      id: n.id,
      type: n.type,
      position: n.position,
    }));
}
