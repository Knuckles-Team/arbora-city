// GAME-NPC-ALERTNESS-R001

/**
 * Set an NPC to calm state.
 * GAME-NPC-ALERTNESS-R001
 */

import type { NpcId } from '../base-types.js';

export interface AlertnessConfig {
  npcId: NpcId;
  level: number;        // 0-100
  status: 'peaceful' | 'concerned' | 'watchful' | 'danger';
  lastChanged: number;
}

const alertnessStates = new Map<NpcId, AlertnessConfig>();

/**
 * Set an NPC to calm state.
 * GAME-NPC-ALERTNESS-R001
 */
export function setCalmState(
  npcId: NpcId,
  level: number = 0
): AlertnessConfig {
  const config: AlertnessConfig = {
    npcId,
    level: Math.max(0, Math.min(100, level)),
    status: 'peaceful',
    lastChanged: Date.now(),
  };
  alertnessStates.set(npcId, config);
  return config;
}

export function getState(npcId: NpcId): AlertnessConfig | undefined {
  return alertnessStates.get(npcId);
}

export function isCalm(npcId: NpcId): boolean {
  const state = alertnessStates.get(npcId);
  return state?.status === 'peaceful';
}

export function getLevel(npcId: NpcId): number {
  const state = alertnessStates.get(npcId);
  return state?.level ?? 0;
}

export function clearState(npcId: NpcId): void {
  alertnessStates.delete(npcId);
}

export function clearAllStates(): void {
  alertnessStates.clear();
}
