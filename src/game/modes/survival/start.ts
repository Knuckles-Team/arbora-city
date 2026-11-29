// GAME-MODES-SURVIVAL-R001 — Start a survival game mode

export interface SurvivalSettings {
  initialWaveCount: number;
  difficultyScale: number;
  waveDelayMs: number;
}

export interface SurvivalMatchState {
  status: 'idle' | 'active' | 'ended';
  settings: SurvivalSettings;
  currentWave: number;
  playerCount: number;
  startTime: number;
}

const state: SurvivalMatchState = {
  status: 'idle',
  settings: { initialWaveCount: 5, difficultyScale: 1.5, waveDelayMs: 30000 },
  currentWave: 0,
  playerCount: 0,
  startTime: 0,
};

/**
 * Start a survival game mode.
 * GAME-MODES-SURVIVAL-R001
 */
export function startSurvivalMatch(settings?: Partial<SurvivalSettings>, playerCount?: number): SurvivalMatchState {
  state.status = 'active';
  if (settings) {
    state.settings = { ...state.settings, ...settings };
  }
  state.playerCount = playerCount ?? state.playerCount;
  state.currentWave = 1;
  state.startTime = Date.now();
  return state;
}

/**
 * Get the current survival state.
 */
export function getSurvivalState(): SurvivalMatchState {
  return state;
}

/**
 * Set player count.
 */
export function setPlayerCount(count: number): void {
  state.playerCount = count;
}

/**
 * Get current player count.
 */
export function getPlayerCount(): number {
  return state.playerCount;
}

/**
 * Reset survival state (for testing).
 */
export function resetSurvival(): void {
  state.status = 'idle';
  state.currentWave = 0;
  state.playerCount = 0;
  state.startTime = 0;
}
