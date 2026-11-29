// GAME-NPC-FOLLOW-R004

/**
 * Wait command for NPCs.
 * GAME-NPC-FOLLOW-R004
 */

import type { NpcId } from '../base-types.js';

export interface WaitState {
  npcId: NpcId;
  waiting: boolean;
  waitStarted: number;
  resumeCondition: string;
}

const waitStates = new Map<NpcId, WaitState>();

/**
 * Command an NPC to wait in place.
 * GAME-NPC-FOLLOW-R004
 */
export function commandWait(npcId: NpcId, resumeCondition: string = 'next_order'): WaitState {
  const state: WaitState = {
    npcId,
    waiting: true,
    waitStarted: Date.now(),
    resumeCondition,
  };
  waitStates.set(npcId, state);
  return state;
}

export function isWaiting(npcId: NpcId): boolean {
  const state = waitStates.get(npcId);
  return state?.waiting === true;
}

export function cancelWait(npcId: NpcId): boolean {
  const state = waitStates.get(npcId);
  if (state) {
    state.waiting = false;
    return true;
  }
  return false;
}

export function getWaitState(npcId: NpcId): WaitState | undefined {
  return waitStates.get(npcId);
}

export function clearWaitState(npcId: NpcId): void {
  waitStates.delete(npcId);
}

export function clearAllWaitStates(): void {
  waitStates.clear();
}
