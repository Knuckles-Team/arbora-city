// GAME-GAMEMODE-TEAM-SWAP-R001 — Request team swap mid-match

export interface TeamSwapRequest {
  playerId: string;
  fromTeam: 'red' | 'blue';
  targetTeam: 'red' | 'blue';
  timestamp: number;
}

interface TeamSwapState {
  pendingRequests: Map<string, TeamSwapRequest>;
  completedSwaps: Map<string, TeamSwapRequest>;
  lastSwapTime: number;
}

const state: TeamSwapState = {
  pendingRequests: new Map(),
  completedSwaps: new Map(),
  lastSwapTime: 0,
};

/**
 * Request team swap.
 * GAME-GAMEMODE-TEAM-SWAP-R001
 */
export function requestSwap(playerId: string, targetTeam: 'red' | 'blue'): boolean {
  // Check cooldown
  if (Date.now() - state.lastSwapTime < 60000) return false;

  const request: TeamSwapRequest = {
    playerId,
    fromTeam: targetTeam === 'red' ? 'blue' : 'red',
    targetTeam,
    timestamp: Date.now(),
  };

  state.pendingRequests.set(playerId, request);
  return true;
}

/**
 * Get pending swap requests.
 */
export function getPendingRequests(): TeamSwapRequest[] {
  return Array.from(state.pendingRequests.values());
}

/**
 * Accept a swap request.
 */
export function acceptSwap(playerId: string): boolean {
  const request = state.pendingRequests.get(playerId);
  if (!request) return false;

  state.completedSwaps.set(playerId, request);
  state.pendingRequests.delete(playerId);
  state.lastSwapTime = Date.now();
  return true;
}

/**
 * Reject a swap request.
 */
export function rejectSwap(playerId: string): boolean {
  return state.pendingRequests.delete(playerId);
}

/**
 * Check if swap is on cooldown.
 */
export function isOnCooldown(): boolean {
  return Date.now() - state.lastSwapTime < 60000;
}

/**
 * Get cooldown remaining.
 */
export function getCooldownRemaining(): number {
  return Math.max(0, 60000 - (Date.now() - state.lastSwapTime));
}

/**
 * Reset swap state (for testing).
 */
export function resetSwaps(): void {
  state.pendingRequests.clear();
  state.completedSwaps.clear();
  state.lastSwapTime = 0;
}
