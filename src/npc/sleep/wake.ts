// GAME-NPC-SLEEP-R004

/**
 * Wake an NPC.
 * GAME-NPC-SLEEP-R004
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
 * GAME-NPC-SLEEP-R004
 */
export function wakeNpc(npcId: NpcId): WakeResult {
  const state = getSleepState(npcId);
  const wasSleeping = state?.sleeping ?? false;

  if (state) {
    state.sleeping = false;
    state.tiredness = Math.max(0, state.tiredness - 60);
    const wakeTime = Date.now();
    state.lastWakeTime = wakeTime;

    if (state.lastSleepTime > 0) {
      state.sleepDurationMs = Math.max(1, wakeTime - state.lastSleepTime);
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
