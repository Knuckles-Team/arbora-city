// GAME-NPC-ESCORT-R004

/**
 * Protection behavior for escort NPCs.
 * GAME-NPC-ESCORT-R004
 */

import type { NpcId, Vec3 } from '../base-types.js';

export type ProtectionMode = 'passive' | 'active' | 'aggressive';

export interface ProtectionState {
  escortNpcId: NpcId;
  mode: ProtectionMode;
  engagementRange: number;
  lastThreatSeen: number;
  activeThreats: NpcId[];
}

const protectionStates = new Map<NpcId, ProtectionState>();

/**
 * Have the escort NPC fight nearby enemies.
 * GAME-NPC-ESCORT-R004
 */
export function setProtectionMode(
  escortNpcId: NpcId,
  mode: ProtectionMode
): void {
  const existing = protectionStates.get(escortNpcId);
  if (existing) {
    existing.mode = mode;
  } else {
    protectionStates.set(escortNpcId, {
      escortNpcId,
      mode,
      engagementRange: mode === 'aggressive' ? 15 : mode === 'active' ? 10 : 5,
      lastThreatSeen: 0,
      activeThreats: [],
    });
  }
}

export function getProtectionState(escortNpcId: NpcId): ProtectionState | undefined {
  return protectionStates.get(escortNpcId);
}

/**
 * Check for nearby threats to engage.
 * GAME-NPC-ESCORT-R004
 */
export function findNearbyThreats(
  escortNpcId: NpcId,
  escortPos: Vec3,
  potentialEnemies: { id: NpcId; position: Vec3 }[]
): NpcId[] {
  const state = protectionStates.get(escortNpcId);
  if (!state) return [];

  const threats: NpcId[] = [];
  for (const enemy of potentialEnemies) {
    const dx = enemy.position.x - escortPos.x;
    const dy = enemy.position.y - escortPos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist <= state.engagementRange) {
      threats.push(enemy.id);
    }
  }

  state.activeThreats = threats;
  return threats;
}

export function engageThreat(escortNpcId: NpcId, threatId: NpcId): boolean {
  const state = protectionStates.get(escortNpcId);
  if (!state) return false;
  if (!state.activeThreats.includes(threatId)) {
    state.activeThreats.push(threatId);
  }
  return true;
}

export function clearThreat(escortNpcId: NpcId, threatId: NpcId): void {
  const state = protectionStates.get(escortNpcId);
  if (state) {
    state.activeThreats = state.activeThreats.filter(t => t !== threatId);
  }
}

export function clearProtectionState(escortNpcId: NpcId): boolean {
  return protectionStates.delete(escortNpcId);
}
