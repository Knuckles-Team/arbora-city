// GAME-NPC-ALERTNESS-R005

/**
 * Return an NPC to calm when threat clears.
 * GAME-NPC-ALERTNESS-R005
 */

import type { NpcId } from '../base-types.js';
import { setCalmState } from './calm.js';
import { getState } from './calm.js';

export interface ReturnResult {
  npcId: NpcId;
  wasAlert: boolean;
  newLevel: number;
}

/**
 * Return an NPC to calm when threat clears.
 * GAME-NPC-ALERTNESS-R005
 */
export function returnToCalm(
  npcId: NpcId,
  reduction: number = 30
): ReturnResult {
  const state = getState(npcId);
  const wasAlert = state?.status !== 'peaceful';

  const newLevel = Math.max(0, (state?.level ?? 0) - reduction);

  setCalmState(npcId, newLevel);

  return {
    npcId,
    wasAlert,
    newLevel,
  };
}

export function isThreatCleared(npcId: NpcId, threshold: number = 20): boolean {
  const state = getState(npcId);
  return !state || state.level <= threshold;
}
