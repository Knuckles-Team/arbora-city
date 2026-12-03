// CITY-NPC-R013.6

/**
 * Interrupt an NPC's sleep due to disturbance.
 * CITY-NPC-R013.6
 */

import type { NpcId } from '../base-types.js';
import { wakeNpc } from './wake.js';

export interface SleepInterrupt {
  npcId: NpcId;
  reason: string;
  interrupted: boolean;
  qualityLoss: number;
}

/**
 * Interrupt an NPC's sleep due to disturbance.
 * CITY-NPC-R013.6
 */
export function interruptSleep(
  npcId: NpcId,
  reason: string = 'disturbance'
): SleepInterrupt {
  const result = wakeNpc(npcId);

  return {
    npcId,
    reason,
    interrupted: result.wasSleeping,
    qualityLoss: result.wasSleeping ? 0.5 : 0,
  };
}
