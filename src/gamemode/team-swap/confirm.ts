// GAME-GAMEMODE-TEAM-SWAP-R003 — Confirm team swap

export interface SwapConfirmation {
  playerId: string;
  confirmed: boolean;
  timestamp: number;
  confirmationType: 'accept' | 'reject';
}

const confirmations: Map<string, SwapConfirmation> = new Map();

/**
 * Confirm team swap.
 * GAME-GAMEMODE-TEAM-SWAP-R003
 */
export function confirmSwap(playerId: string, accepted: boolean): boolean {
  if (confirmations.has(playerId)) return false;

  confirmations.set(playerId, {
    playerId,
    confirmed: accepted,
    timestamp: Date.now(),
    confirmationType: accepted ? 'accept' : 'reject',
  });

  return true;
}

/**
 * Get the confirmation status.
 */
export function getConfirmation(playerId: string): SwapConfirmation | undefined {
  return confirmations.get(playerId);
}

/**
 * Check if a swap is confirmed.
 */
export function isSwapConfirmed(playerId: string): boolean {
  return confirmations.get(playerId)?.confirmed ?? false;
}

/**
 * Clear confirmations (for testing).
 */
export function clearConfirmations(): void {
  confirmations.clear();
}
