// GAME-NPC-PATROL-R003

/**
 * Pause an NPC at each patrol waypoint.
 * GAME-NPC-PATROL-R003
 */

import type { NpcId } from '../base-types.js';

export interface PauseState {
  npcId: NpcId;
  paused: boolean;
  pauseStarted: number;
  durationMs: number;
  waypointIndex: number;
}

const pauseStates = new Map<NpcId, PauseState>();

/**
 * Pause an NPC at each patrol waypoint.
 * GAME-NPC-PATROL-R003
 */
export function pauseAtWaypoint(
  npcId: NpcId,
  durationMs: number = 3000,
  waypointIndex: number = 0
): PauseState {
  const state: PauseState = {
    npcId,
    paused: true,
    pauseStarted: Date.now(),
    durationMs,
    waypointIndex,
  };
  pauseStates.set(npcId, state);
  return state;
}

export function isPaused(npcId: NpcId): boolean {
  const state = pauseStates.get(npcId);
  return state?.paused ?? false;
}

export function checkPauseComplete(npcId: NpcId): boolean {
  const state = pauseStates.get(npcId);
  if (!state) return false;

  if (Date.now() - state.pauseStarted >= state.durationMs) {
    state.paused = false;
    return true;
  }
  return false;
}

export function cancelPause(npcId: NpcId): void {
  pauseStates.delete(npcId);
}

export function clearAllPauses(): void {
  pauseStates.clear();
}
