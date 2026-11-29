// GAME-WEAPONS-KILLSTREAK-R001
// GAME-WEAPONS-KILLSTREAK-R002
// GAME-WEAPONS-KILLSTREAK-R003

/** Default killstreak window in milliseconds */
const DEFAULT_WINDOW_MS = 8000;

/** Streak thresholds: kill count -> { multiplier, reward } */
const DEFAULT_THRESHOLDS: Map<number, { multiplier: number; reward: number }> = new Map([
  [2, { multiplier: 1.25, reward: 25 }],
  [3, { multiplier: 1.5, reward: 50 }],
  [4, { multiplier: 2.0, reward: 75 }],
  [5, { multiplier: 2.5, reward: 100 }],
  [7, { multiplier: 3.0, reward: 150 }],
  [10, { multiplier: 4.0, reward: 200 }],
]);

/** Killstreak state per player */
interface PlayerKillstreak {
  currentStreak: number;
  maxStreak: number;
  multiplier: number;
  lastKillAt: number;
  streakWindowMs: number;
  thresholds: Map<number, { multiplier: number; reward: number }>;
}

const killstreakStates: Map<string, PlayerKillstreak> = new Map();

/**
 * Initializes killstreak state for a player.
 */
function initKillstreak(playerId: string): PlayerKillstreak {
  const state: PlayerKillstreak = {
    currentStreak: 0,
    maxStreak: 0,
    multiplier: 1.0,
    lastKillAt: 0,
    streakWindowMs: DEFAULT_WINDOW_MS,
    thresholds: new Map(DEFAULT_THRESHOLDS),
  };
  killstreakStates.set(playerId, state);
  return state;
}

/**
 * Increments the killstreak counter.
 * @param playerId - The player ID
 * @returns The new streak count
 */
export function incrementKillstreak(playerId: string): number {
  let entry = killstreakStates.get(playerId);
  if (!entry) {
    initKillstreak(playerId);
    entry = killstreakStates.get(playerId)!;
  }

  // Check if streak has expired
  if (entry.lastKillAt > 0) {
    const elapsed = Date.now() - entry.lastKillAt;
    if (elapsed >= entry.streakWindowMs) {
      entry.currentStreak = 0;
      entry.multiplier = 1.0;
    }
  }

  entry.currentStreak++;
  entry.lastKillAt = Date.now();

  if (entry.currentStreak > entry.maxStreak) {
    entry.maxStreak = entry.currentStreak;
  }

  // Update multiplier
  updateMultiplier(entry);

  return entry.currentStreak;
}

/**
 * Applies a damage multiplier for killstreak.
 * @param playerId - The player ID
 * @param baseDamage - Base damage
 * @returns Modified damage with streak multiplier
 */
export function applyKillstreakMultiplier(
  playerId: string,
  baseDamage: number,
): number {
  const entry = killstreakStates.get(playerId);
  if (!entry) return baseDamage;

  return Math.round(baseDamage * entry.multiplier * 100) / 100;
}

/**
 * Grants a bonus reward at killstreak threshold.
 * @param playerId - The player ID
 * @returns Reward amount (0 if no threshold reached)
 */
export function grantKillstreakReward(playerId: string): number {
  const entry = killstreakStates.get(playerId);
  if (!entry) return 0;

  for (const [threshold, data] of entry.thresholds.entries()) {
    if (entry.currentStreak >= threshold && entry.currentStreak < threshold + 1) {
      return data.reward;
    }
  }
  return 0;
}

/**
 * Gets the current multiplier for a player's killstreak.
 */
export function getKillstreakMultiplier(playerId: string): number {
  const entry = killstreakStates.get(playerId);
  if (!entry) return 1.0;
  return entry.multiplier;
}

/**
 * Gets the current killstreak count.
 */
export function getKillstreakCount(playerId: string): number {
  const entry = killstreakStates.get(playerId);
  if (!entry) return 0;
  return entry.currentStreak;
}

/**
 * Resets the killstreak.
 */
export function resetKillstreak(playerId: string): void {
  killstreakStates.delete(playerId);
}

/**
 * Updates the multiplier based on current streak.
 */
function updateMultiplier(state: PlayerKillstreak): void {
  let maxMult = 1.0;
  for (const [threshold, data] of state.thresholds.entries()) {
    if (state.currentStreak >= threshold) {
      maxMult = Math.max(maxMult, data.multiplier);
    }
  }
  state.multiplier = maxMult;
}
