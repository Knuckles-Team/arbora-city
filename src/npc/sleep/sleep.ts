// GAME-NPC-SLEEP-R002

/**
 * Sleep initiation for an NPC at bedtime.
 * GAME-NPC-SLEEP-R002
 */

import type { NpcId } from '../base-types.js';

export interface SleepState {
  npcId: NpcId;
  sleeping: boolean;
  tiredness: number;      // 0-100
  sleepQuality: number;   // 0-1
  lastSleepTime: number;
  lastWakeTime: number;
  sleepDurationMs: number;
  locationX: number;
  locationY: number;
}

const sleepStates = new Map<NpcId, SleepState>();
let sleepIdCounter = 0;

/**
 * Initiate sleep for an NPC at bedtime.
 * GAME-NPC-SLEEP-R002
 */
export function initiateSleep(
  npcId: NpcId,
  locationX: number,
  locationY: number,
  tiredness: number = 50
): SleepState {
  let state = sleepStates.get(npcId);

  if (state) {
    state.lastWakeTime = state.lastSleepTime;
  } else {
    state = {
      npcId,
      sleeping: false,
      tiredness: 0,
      sleepQuality: 0,
      lastSleepTime: 0,
      lastWakeTime: 0,
      sleepDurationMs: 0,
      locationX: 0,
      locationY: 0,
    };
  }

  state.sleeping = true;
  state.tiredness = tiredness;
  state.locationX = locationX;
  state.locationY = locationY;
  state.lastSleepTime = Date.now();

  sleepStates.set(npcId, state);
  return state;
}

export function isSleeping(npcId: NpcId): boolean {
  const state = sleepStates.get(npcId);
  return state?.sleeping ?? false;
}

export function getSleepState(npcId: NpcId): SleepState | undefined {
  return sleepStates.get(npcId);
}

export function allSleeping(): NpcId[] {
  return Array.from(sleepStates.values())
    .filter(s => s.sleeping)
    .map(s => s.npcId);
}

/**
 * Clear all sleep states (for testing isolation).
 */
export function clearAllSleepStates(): void {
  sleepStates.clear();
  sleepIdCounter = 0;
}
