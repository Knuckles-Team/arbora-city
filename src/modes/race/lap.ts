// GAME-MODES-RACE-R003 — Track lap times for each player

export interface PlayerLapRecord {
  playerId: string;
  lapTimes: number[];
  currentLapStart: number;
  bestLap: number;
  lapsCompleted: number;
}

const lapRecords: Map<string, PlayerLapRecord> = new Map();
let lapStartTime = 0;

/**
 * Start tracking a player's lap time.
 */
export function startLapTimer(playerId: string): void {
  lapRecords.set(playerId, {
    playerId,
    lapTimes: [],
    currentLapStart: Date.now(),
    bestLap: Infinity,
    lapsCompleted: 0,
  });
  lapStartTime = Date.now();
}

/**
 * Track lap times.
 * GAME-MODES-RACE-R003
 */
export function recordLapTime(playerId: string): number {
  const record = lapRecords.get(playerId);
  if (!record) return 0;

  const lapTime = Math.max(1, Date.now() - record.currentLapStart);
  record.lapTimes.push(lapTime);
  record.currentLapStart = Date.now();
  record.lapsCompleted++;

  if (lapTime < record.bestLap) {
    record.bestLap = lapTime;
  }

  return lapTime;
}

/**
 * Get a player's best lap time.
 */
export function getBestLapTime(playerId: string): number {
  return lapRecords.get(playerId)?.bestLap ?? 0;
}

/**
 * Get a player's current lap time (elapsed).
 */
export function getCurrentLapTime(playerId: string): number {
  const record = lapRecords.get(playerId);
  if (!record) return 0;
  return Date.now() - record.currentLapStart;
}

/**
 * Get a player's lap count.
 */
export function getLapCount(playerId: string): number {
  return lapRecords.get(playerId)?.lapsCompleted ?? 0;
}

/**
 * Get all lap records.
 */
export function getAllLapRecords(): PlayerLapRecord[] {
  return Array.from(lapRecords.values());
}

/**
 * Get the leader (most laps completed).
 */
export function getLeader(): string | null {
  let leaderId: string | null = null;
  let maxLaps = -1;
  for (const record of lapRecords.values()) {
    if (record.lapsCompleted > maxLaps) {
      maxLaps = record.lapsCompleted;
      leaderId = record.playerId;
    }
  }
  return leaderId;
}

/**
 * Clear all lap records (for testing).
 */
export function clearLapRecords(): void {
  lapRecords.clear();
  lapStartTime = 0;
}
