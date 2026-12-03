// CITY-NPC-R013.6

/**
 * Wake an NPC.
 * CITY-NPC-R013.6
 */

import type { NpcId } from '../base-types.js';
import { getSleepState } from './sleep.js';
import { stopAnimation } from './animate.js';

export interface WakeResult {
  npcId: NpcId;
  wasSleeping: boolean;
  sleepDurationMs: number;
  tirednessBefore: number;
}

/**
 * Wake an NPC.
 * CITY-NPC-R013.6
 */
export function wakeNpc(npcId: NpcId): WakeResult {
  const state = getSleepState(npcId);
  const wasSleeping = state?.sleeping ?? false;

  if (state) {
    state.sleeping = false;
    state.tiredness = Math.max(0, state.tiredness - 60);
    state.lastWakeTime = Date.now();

    if (state.lastSleepTime > 0) {
      state.sleepDurationMs = state.lastWakeTime - state.lastSleepTime;
    }
  }

  stopAnimation(npcId);

  return {
    npcId,
    wasSleeping,
    sleepDurationMs: state?.sleepDurationMs ?? 0,
    tirednessBefore: state?.tiredness ?? 0,
  };
}

export function isAwake(npcId: NpcId): boolean {
  const state = getSleepState(npcId);
  return !state?.sleeping;
}
