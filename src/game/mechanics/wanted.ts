// GAME-MECHANICS-R001 — Wanted level state machine (0-5)
// GAME-MECHANICS-R001.1 — Wanted decay resets to zero after five minutes of no hostile actions
// GAME-MECHANICS-R002 — Hostile detection: increase wanted level on civilian hit

/** State for the wanted level system. */
export interface WantedState {
  level: number; // 0-5
  decayTimer: number; // seconds remaining until reset
}

/**
 * Create a new wanted state with level 0.
 */
export function createWantedState(): WantedState {
  return { level: 0, decayTimer: 0 };
}

/**
 * Update the wanted state each tick.
 * Decrements the decay timer. When it reaches zero, resets the level to zero. (R001.1)
 */
export function updateWantedTick(state: WantedState, tickMs: number): WantedState {
  const decayPerTick = tickMs / 1000; // Convert ms to seconds
  const newState = { ...state };
  newState.decayTimer -= decayPerTick;

  if (newState.decayTimer <= 0) {
    newState.level = 0;
    newState.decayTimer = 0;
  }

  return newState;
}

/**
 * Handle a hostile action (e.g., hitting a civilian).
 * Increments the wanted level by one, capped at five.
 * Resets the decay timer to three hundred seconds (five minutes). (R001, R001.1)
 */
export function onCivilianHit(state: WantedState): WantedState {
  if (state.level >= 5) {
    return state; // Already at max
  }

  return {
    level: state.level + 1,
    decayTimer: 300, // five minutes
  };
}

/**
 * Get the current wanted level.
 */
export function getWantedLevel(state: WantedState): number {
  return state.level;
}

/**
 * Check if there is an active wanted level.
 */
export function hasWantedLevel(state: WantedState): boolean {
  return state.level > 0;
}
