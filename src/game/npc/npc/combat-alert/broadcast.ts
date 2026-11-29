// GAME-NPC-COMBAT-ALERT-R002

/**
 * Alert broadcast to nearby NPCs.
 * GAME-NPC-COMBAT-ALERT-R002
 */

import type { NpcId, Vec3 } from '../base-types.js';
import { getAllActiveAlerts, getActiveAlert } from './trigger.js';

export interface BroadcastResult {
  alertId: string;
  notifiedNpcs: NpcId[];
  excludedNpcs: NpcId[];
}

const npcPositions = new Map<NpcId, Vec3>();

/**
 * Broadcast the combat alert to nearby NPCs.
 * GAME-NPC-COMBAT-ALERT-R002
 */
export function broadcastAlert(
  alertId: string,
  allNpcs: Map<NpcId, Vec3>
): BroadcastResult {
  const alert = getActiveAlert(alertId);
  if (!alert) {
    return { alertId, notifiedNpcs: [], excludedNpcs: [] };
  }

  const origin = { x: alert.originTile.x, y: alert.originTile.y, z: 0 };
  const notified: NpcId[] = [];
  const excluded: NpcId[] = [];

  for (const [npcId, pos] of allNpcs) {
    const dist = distance(origin, pos);
    if (dist <= alert.broadcastRadius) {
      notified.push(npcId);
      npcPositions.set(npcId, { ...pos });
    } else {
      excluded.push(npcId);
    }
  }

  return { alertId, notifiedNpcs: notified, excludedNpcs: excluded };
}

export function broadcastAllAlerts(
  allNpcs: Map<NpcId, Vec3>
): BroadcastResult[] {
  const results: BroadcastResult[] = [];
  for (const alert of getAllActiveAlerts()) {
    results.push(broadcastAlert(alert.id, allNpcs));
  }
  return results;
}

/**
 * Get NPCs that should respond to an alert.
 * GAME-NPC-COMBAT-ALERT-R002
 */
export function getNearbyNpcs(
  origin: Vec3,
  radius: number,
  allNpcs: Map<NpcId, Vec3>
): NpcId[] {
  const nearby: NpcId[] = [];
  for (const [npcId, pos] of allNpcs) {
    const dist = distance(origin, pos);
    if (dist <= radius && dist > 0) {
      nearby.push(npcId);
    }
  }
  return nearby;
}

function distance(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z !== undefined && b.z !== undefined ? a.z - b.z : 0;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function registerNpcPosition(npcId: NpcId, pos: Vec3): void {
  npcPositions.set(npcId, { ...pos });
}

export function clearPositions(): void {
  npcPositions.clear();
}
