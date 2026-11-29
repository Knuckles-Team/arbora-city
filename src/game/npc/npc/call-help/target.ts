// GAME-NPC-CALL-HELP-R002

/**
 * NPC targeting for help calls.
 * GAME-NPC-CALL-HELP-R002
 */

import type { NpcId, Vec3 } from '../base-types.js';
import { getActiveCall, addResponder } from './play.js';

export interface TargetResult {
  callId: string;
  targetedNpcs: NpcId[];
  rejectedNpcs: NpcId[];
}

/**
 * Target nearby NPCs to respond to a distress call.
 * GAME-NPC-CALL-HELP-R002
 */
export function targetNearbyNpcs(
  callId: string,
  origin: Vec3,
  radius: number,
  allNpcPositions: Map<NpcId, Vec3>
): TargetResult {
  const call = getActiveCall(callId);
  if (!call) {
    return { callId, targetedNpcs: [], rejectedNpcs: [] };
  }

  const targeted: NpcId[] = [];
  const rejected: NpcId[] = [];

  for (const [npcId, pos] of allNpcPositions) {
    const dx = pos.x - origin.x;
    const dy = pos.y - origin.y;
    const dz = pos.z !== undefined ? pos.z - origin.z : 0;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (dist <= radius) {
      const added = addResponder(callId, npcId);
      if (added) {
        targeted.push(npcId);
      } else {
        rejected.push(npcId);
      }
    } else {
      rejected.push(npcId);
    }
  }

  return { callId, targetedNpcs: targeted, rejectedNpcs: rejected };
}

/**
 * Find the closest NPC to an origin.
 * GAME-NPC-CALL-HELP-R002
 */
export function findClosestNpc(
  origin: Vec3,
  allNpcPositions: Map<NpcId, Vec3>
): { id: NpcId; distance: number } | null {
  let closest: { id: NpcId; distance: number } | null = null;

  for (const [npcId, pos] of allNpcPositions) {
    const dx = pos.x - origin.x;
    const dy = pos.y - origin.y;
    const dz = pos.z !== undefined ? pos.z - origin.z : 0;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (dist === 0) return { id: npcId, distance: 0 };
    if (!closest || dist < closest.distance) {
      closest = { id: npcId, distance: dist };
    }
  }

  return closest;
}

/**
 * Find all NPCs within a radius of an origin.
 * GAME-NPC-CALL-HELP-R002
 */
export function findAllNearby(
  origin: Vec3,
  radius: number,
  allNpcPositions: Map<NpcId, Vec3>
): NpcId[] {
  const nearby: NpcId[] = [];

  for (const [npcId, pos] of allNpcPositions) {
    const dx = pos.x - origin.x;
    const dy = pos.y - origin.y;
    const dz = pos.z !== undefined ? pos.z - origin.z : 0;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (dist <= radius) {
      nearby.push(npcId);
    }
  }

  return nearby;
}
