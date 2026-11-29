// <GAME-ANTICHEAT-BEHAVIOR-R004>
// Behavior review — presents behavior flags for admin review.

import type {
  BehaviorProfile,
  BehaviorFlag,
  BehaviorReviewEntry,
} from './types.js';

/**
 * Creates a review entry for a player's behavior profile.
 */
export function createReview(
  profile: BehaviorProfile,
): BehaviorReviewEntry {
  return {
    playerId: profile.playerId,
    flags: [...profile.flags],
    profile: {
      ...profile,
      events: [...profile.events],
    },
    reviewStatus: 'PENDING',
    reviewedBy: null,
    reviewedAt: null,
    notes: '',
  };
}

/**
 * Completes a review for a player.
 */
export function completeReview(
  entry: BehaviorReviewEntry,
  reviewedBy: string,
  notes: string,
): BehaviorReviewEntry {
  entry.reviewStatus = 'REVIEWED';
  entry.reviewedBy = reviewedBy;
  entry.reviewedAt = Date.now();
  entry.notes = notes;

  return entry;
}

/**
 * Marks a review as actioned (after review decision is taken).
 */
export function actionReview(entry: BehaviorReviewEntry): BehaviorReviewEntry {
  entry.reviewStatus = 'ACTIONED';
  entry.reviewedAt = Date.now();
  return entry;
}

/**
 * Resolves all flags on a reviewed entry.
 */
export function resolveAllFlags(entry: BehaviorReviewEntry): void {
  for (const flag of entry.flags) {
    if (!flag.resolved) {
      flag.resolved = true;
    }
  }
}

/**
 * Gets a summary of the review entry.
 */
export function getReviewSummary(entry: BehaviorReviewEntry): {
  playerId: string;
  totalFlags: number;
  activeFlags: number;
  resolvedFlags: number;
  reviewStatus: string;
  reviewedBy: string | null;
  notes: string;
} {
  const activeFlags = entry.flags.filter((f) => !f.resolved).length;
  const resolvedFlags = entry.flags.filter((f) => f.resolved).length;

  return {
    playerId: entry.playerId,
    totalFlags: entry.flags.length,
    activeFlags,
    resolvedFlags,
    reviewStatus: entry.reviewStatus,
    reviewedBy: entry.reviewedBy,
    notes: entry.notes,
  };
}

/**
 * Filters review entries by status.
 */
export function filterByStatus(
  entries: BehaviorReviewEntry[],
  status: BehaviorReviewEntry['reviewStatus'],
): BehaviorReviewEntry[] {
  return entries.filter((e) => e.reviewStatus === status);
}

/**
 * Gets review entries for a specific player.
 */
export function getForPlayer(
  entries: BehaviorReviewEntry[],
  playerId: string,
): BehaviorReviewEntry[] {
  return entries.filter((e) => e.playerId === playerId);
}
