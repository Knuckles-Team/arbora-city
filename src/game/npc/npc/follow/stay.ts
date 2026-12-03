// CITY-NPC-R010.5

/**
 * Stay at location command.
 * CITY-NPC-R010.5
 */

import type { NpcId, TilePos } from '../base-types.js';

export interface StayState {
  npcId: NpcId;
  location: TilePos;
  staying: boolean;
  assignedAt: number;
  maxDurationMs: number;
}

const stayStates = new Map<NpcId, StayState>();

/**
 * Order an NPC to stay at a location.
 * CITY-NPC-R010.5
 */
export function orderStay(
  npcId: NpcId,
  location: TilePos,
  maxDurationMs: number = 300000
): StayState {
  const state: StayState = {
    npcId,
    location: { ...location },
    staying: true,
    assignedAt: Date.now(),
    maxDurationMs,
  };
  stayStates.set(npcId, state);
  return state;
}

export function isStaying(npcId: NpcId): boolean {
  const state = stayStates.get(npcId);
  return state?.staying === true;
}

export function getLocation(npcId: NpcId): TilePos | undefined {
  const state = stayStates.get(npcId);
  return state ? { ...state.location } : undefined;
}

export function stopStaying(npcId: NpcId): boolean {
  const state = stayStates.get(npcId);
  if (state) {
    state.staying = false;
    return true;
  }
  return false;
}

export function getStayState(npcId: NpcId): StayState | undefined {
  return stayStates.get(npcId);
}

export function clearStayState(npcId: NpcId): void {
  stayStates.delete(npcId);
}

export function clearAllStayStates(): void {
  stayStates.clear();
}
