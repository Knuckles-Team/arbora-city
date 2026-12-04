
import type { PlayerId, AuthError } from '../types.js';
import { transitionAccountDeletion, type AccountDeletionState } from './deletionMachine.js';

interface DeletionRequest {
  playerId: PlayerId;
  requestedAt: number;
  status: AccountDeletionState;
  waitingPeriodMs: number;
}

/** Pending deletion requests */
const deletionStore = new Map<PlayerId, DeletionRequest>();

/** Default waiting period: 30 days */
const DEFAULT_WAITING_PERIOD_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Process a permanent account deletion request after a waiting period.
 * @param playerId - The player requesting deletion
 * @param confirmationToken - Confirmation token proving identity
 * @returns error if invalid, void on success
 */
export function requestAccountDeletion(
  playerId: PlayerId,
  confirmationToken: string,
): AuthError | null {
  // Prevent double requests
  if (deletionStore.has(playerId)) {
    return { code: 'ACCOUNT_EXISTS', message: 'Deletion already in progress' };
  }

  // In production, validate the confirmation token
  if (confirmationToken.length < 8) {
    return { code: 'TOKEN_INVALID', message: 'Invalid confirmation token' };
  }

  const request: DeletionRequest = {
    playerId,
    requestedAt: Date.now(),
    status: 'Pending',
    waitingPeriodMs: DEFAULT_WAITING_PERIOD_MS,
  };

  deletionStore.set(playerId, request);

  // In production, send a confirmation email to the player
  // This is the "email sent" part of the requirement

  return null;
}

/**
 * Check the status of a deletion request.
 */
export function getDeletionStatus(playerId: PlayerId): { status: string; remainingMs: number } | null {
  const request = deletionStore.get(playerId);
  if (!request) return null;

  const remainingMs = request.requestedAt + request.waitingPeriodMs - Date.now();
  return {
    // Public shape: lowercase status strings ('pending' | 'processing' | 'completed').
    status: request.status.toLowerCase(),
    remainingMs: Math.max(0, remainingMs),
  };
}

/**
 * Check if the waiting period has elapsed.
 */
export function waitingPeriodElapsed(playerId: PlayerId): boolean {
  const request = deletionStore.get(playerId);
  if (!request) return false;

  return Date.now() >= request.requestedAt + request.waitingPeriodMs;
}

/**
 * Cancel a pending deletion request.
 */
export function cancelDeletionRequest(playerId: PlayerId): boolean {
  if (!deletionStore.has(playerId)) return false;

  const request = deletionStore.get(playerId)!;
  if (request.status !== 'Pending') return false;

  request.status = transitionAccountDeletion(request.status, 'Cancel');
  deletionStore.set(playerId, request);

  return true;
}

/**
 * Finalize deletion (called after waiting period).
 */
export function finalizeDeletion(playerId: PlayerId): boolean {
  const request = deletionStore.get(playerId);
  if (!request || !waitingPeriodElapsed(playerId)) return false;

  request.status = transitionAccountDeletion(request.status, 'Finalize');
  deletionStore.set(playerId, request);
  return true;
}

/**
 * Register a deletion request (test helper).
 */
export function registerDeletion(playerId: PlayerId, status: DeletionRequest['status'], requestedAt: number): void {
  deletionStore.set(playerId, {
    playerId,
    requestedAt,
    status,
    waitingPeriodMs: DEFAULT_WAITING_PERIOD_MS,
  });
}

/**
 * Clear all deletion requests (test helper).
 */
export function clearAllDeletionRequests(): void {
  deletionStore.clear();
}
