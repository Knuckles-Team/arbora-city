// GAME-MODES-RACE-R001 — Start a race game mode

export interface RaceSettings {
  lapsRequired: number;
  timeLimitMs: number;
  checkpoints: number;
}

export interface RaceMatchState {
  status: 'idle' | 'active' | 'ended';
  settings: RaceSettings;
  startTime: number;
  lapCount: number;
}

const state: RaceMatchState = {
  status: 'idle',
  settings: { lapsRequired: 3, timeLimitMs: 300000, checkpoints: 5 },
  startTime: 0,
  lapCount: 0,
};

/**
 * Start a race game mode.
 * GAME-MODES-RACE-R001
 */
export function startRaceMatch(settings?: Partial<RaceSettings>): RaceMatchState {
  state.status = 'active';
  if (settings) {
    state.settings = { ...state.settings, ...settings };
  }
  state.startTime = Date.now();
  state.lapCount = 0;
  return state;
}

/**
 * Get the current race state.
 */
export function getRaceState(): RaceMatchState {
  return state;
}

/**
 * Get elapsed race time.
 */
export function getElapsedTime(): number {
  return Date.now() - state.startTime;
}

/**
 * Reset race state (for testing).
 */
export function resetRace(): void {
  state.status = 'idle';
  state.startTime = 0;
  state.lapCount = 0;
}
