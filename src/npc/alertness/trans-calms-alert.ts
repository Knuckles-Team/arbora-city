// GAME-NPC-ALERTNESS-R004

/**
 * Transition an NPC from calm to alert on threat.
 * GAME-NPC-ALERTNESS-R004
 */

import type { NpcId } from '../base-types.js';
import { setCalmState, getLevel } from './calm.js';
import { setAlertState } from './alert.js';

export interface ThreatTransition {
  npcId: NpcId;
  fromLevel: number;
  toLevel: number;
  transitioned: boolean;
  triggeredBy: string;
}

/**
 * Transition an NPC from calm to alert on threat.
 * GAME-NPC-ALERTNESS-R004
 */
export function transitionCalmToAlert(
  npcId: NpcId,
  threatLevel: number,
  triggeredBy: string = 'threat'
): ThreatTransition {
  const fromLevel = getLevel(npcId);
  const toLevel = Math.min(100, fromLevel + threatLevel);

  if (toLevel <= 0) {
    return {
      npcId,
      fromLevel,
      toLevel: 0,
      transitioned: false,
      triggeredBy,
    };
  }

  setAlertState(npcId, toLevel, triggeredBy);

  return {
    npcId,
    fromLevel,
    toLevel,
    transitioned: true,
    triggeredBy,
  };
}
