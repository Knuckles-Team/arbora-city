// GAME-MODES-KING-OF-HILL-R001 — Start a king of the hill game mode

export interface KingOfHillSettings {
  hillCaptureTimeMs: number;
  matchDurationMs: number;
  hillCount: number;
  maxScore: number;
}

export interface KOTHMatchState {
  status: 'idle' | 'active' | 'ended';
  settings: KingOfHillSettings;
  startTime: number;
  scoreRed: number;
  scoreBlue: number;
  activeHillIndex: number;
  heldByTeam: 'red' | 'blue' | null;
  holdTimeMs: number;
}

const state: KOTHMatchState = {
  status: 'idle',
  settings: { hillCaptureTimeMs: 5000, matchDurationMs: 300000, hillCount: 3, maxScore: 100 },
  startTime: 0,
  scoreRed: 0,
  scoreBlue: 0,
  activeHillIndex: 0,
  heldByTeam: null,
  holdTimeMs: 0,
};

/**
 * Start a king of the hill game mode.
 * GAME-MODES-KING-OF-HILL-R001
 */
export function startKOTHMatch(settings?: Partial<KingOfHillSettings>): KOTHMatchState {
  state.status = 'active';
  if (settings) {
    state.settings = { ...state.settings, ...settings };
  }
  state.startTime = Date.now();
  state.scoreRed = 0;
  state.scoreBlue = 0;
  state.activeHillIndex = 0;
  state.heldByTeam = null;
  state.holdTimeMs = 0;
  return state;
}

/**
 * Get the current KOTH match state.
 */
export function getKOTHState(): KOTHMatchState {
  return state;
}

/**
 * Reset KOTH state (for testing).
 */
export function resetKOTH(): void {
  state.status = 'idle';
  state.scoreRed = 0;
  state.scoreBlue = 0;
  state.activeHillIndex = 0;
  state.heldByTeam = null;
  state.holdTimeMs = 0;
  state.startTime = 0;
}
