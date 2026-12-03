// CITY-PROGRESSION-R006.5 — Remember that the player skipped the tutorial

interface SkipRecord {
  skipped: boolean;
  timestamp: number;
}

let record: SkipRecord = { skipped: false, timestamp: 0 };

/**
 * Persist tutorial skip.
 * CITY-PROGRESSION-R006.5
 */
export function persistSkip(): void {
  record = { skipped: true, timestamp: Date.now() };
}

/**
 * Check if the player has skipped the tutorial.
 */
export function isSkipped(): boolean {
  return record.skipped;
}

/**
 * Get the skip timestamp.
 */
export function getSkipTimestamp(): number {
  return record.timestamp;
}

/**
 * Clear skip record (for testing).
 */
export function clearRecord(): void {
  record = { skipped: false, timestamp: 0 };
}
