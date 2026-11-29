// GAME-NPC-ALERTNESS-R003

/**
 * Set an NPC to suspicious state.
 * GAME-NPC-ALERTNESS-R003
 */

import type { NpcId } from '../base-types.js';

export interface SuspiciousState {
  npcId: NpcId;
  suspicious: boolean;
  suspiciousAt: number;
  reason: string;
  durationMs: number;
}

const suspiciousStates = new Map<NpcId, SuspiciousState>();

/**
 * Set an NPC to suspicious state.
 * GAME-NPC-ALERTNESS-R003
 */
export function setSuspiciousState(
  npcId: NpcId,
  reason: string = 'unusual_behavior',
  durationMs: number = 30000
): SuspiciousState {
  const state: SuspiciousState = {
    npcId,
    suspicious: true,
    suspiciousAt: Date.now(),
    reason,
    durationMs,
  };
  suspiciousStates.set(npcId, state);
  return state;
}

export function isSuspicious(npcId: NpcId): boolean {
  const state = suspiciousStates.get(npcId);
  if (!state) return false;

  if (Date.now() - state.suspiciousAt >= state.durationMs) {
    state.suspicious = false;
  }

  return state.suspicious;
}

export function clearSuspicion(npcId: NpcId): void {
  suspiciousStates.delete(npcId);
}

export function clearAllSuspicious(): void {
  suspiciousStates.clear();
}
