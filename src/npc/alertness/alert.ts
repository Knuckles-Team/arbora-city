// GAME-NPC-ALERTNESS-R002

/**
 * Set an NPC to alert state.
 * GAME-NPC-ALERTNESS-R002
 */

import type { NpcId } from '../base-types.js';
import { getState, setCalmState } from './calm.js';

export interface AlertState {
  npcId: NpcId;
  level: number;
  status: 'concerned' | 'watchful' | 'danger';
  triggeredBy: string;
  timestamp: number;
}

/**
 * Set an NPC to alert state.
 * GAME-NPC-ALERTNESS-R002
 */
export function setAlertState(
  npcId: NpcId,
  level: number = 50,
  triggeredBy: string = 'sight'
): AlertState {
  const state: AlertState = {
    npcId,
    level: Math.max(0, Math.min(100, level)),
    status: level > 70 ? 'danger' : level > 40 ? 'watchful' : 'concerned',
    triggeredBy,
    timestamp: Date.now(),
  };

  const existing = getState(npcId);
  if (existing) {
    existing.level = state.level;
    existing.status = state.status;
    existing.lastChanged = state.timestamp;
  } else {
    // No calm state yet — initialize it so getAlertLevel / isAlert work
    setCalmState(npcId, state.level);
    const created = getState(npcId);
    if (created) {
      created.status = state.status;
      created.lastChanged = state.timestamp;
    }
  }

  return state;
}

export function getAlertLevel(npcId: NpcId): number {
  const state = getState(npcId);
  return state?.level ?? 0;
}

export function isAlert(npcId: NpcId): boolean {
  const state = getState(npcId);
  return state !== undefined && state.status !== 'peaceful';
}
