// GAME-ECONOMY-BLACKMARKET-R005 — Increase wanted level for black market activity
// spec: GAME-ECONOMY-BLACKMARKET-R005

export interface WantedLevelState {
  level: number; // 0-5 stars
  wantedAmount: number; // monetary value
  decayRate: number; // per minute
  lastActivity: number;
}

export interface IncreaseResult {
  newLevel: number;
  previousLevel: number;
  increased: boolean;
  reason: string;
}

/**
 * Increase wanted level based on black market activity.
 * Different activities have different severity.
 */
export function increaseWanted(
  state: WantedLevelState,
  amount: number,
  activityType: 'buy' | 'sell',
): IncreaseResult {
  const previousLevel = state.level;
  let severity: number;

  switch (activityType) {
    case 'buy':
      severity = amount >= 1000 ? 2 : amount > 500 ? 1 : 1;
      break;
    case 'sell':
      severity = amount >= 1000 ? 3 : amount > 500 ? 2 : 1;
      break;
    default:
      severity = 1;
  }

  const newLevel = Math.min(5, state.level + severity);
  const increased = newLevel > state.level;

  if (increased) {
    state.level = newLevel;
  }

  state.wantedAmount += amount;
  state.lastActivity = Date.now();

  return {
    newLevel,
    previousLevel,
    increased,
    reason: `${activityType} worth ${amount} (${severity} stars)`,
  };
}

/**
 * Decrement wanted level over time (decay).
 */
export function decayWanted(
  state: WantedLevelState,
  elapsedMinutes: number,
): WantedLevelState {
  const decayAmount = elapsedMinutes * state.decayRate;
  state.level = Math.max(0, state.level - Math.floor(decayAmount));
  if (state.level === 0) {
    state.wantedAmount = 0;
  }
  return state;
}

/** Check if the player is currently wanted. */
export function isWanted(state: WantedLevelState): boolean {
  return state.level > 0;
}

/** Get the wanted level star display. */
export function getStarDisplay(level: number): string {
  return '★'.repeat(level) + '☆'.repeat(5 - level);
}
