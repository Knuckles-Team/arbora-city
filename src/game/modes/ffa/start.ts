// GAME-MODES-FFA-R001 — Start free-for-all game mode



export interface FFASettings {
  maxPlayers: number;
  respawnDelayMs: number;
  matchDurationMs: number;
  spawnCount: number;
}

export interface FFAMatchState {
  mode: 'ffa';
  status: 'active' | 'ended';
  players: Map<string, FFAPlayerState>;
  spawnPoints: WorldPosition[];
  settings: FFASettings;
  startTime: number;
  endTime?: number;
  matchResult?: MatchEndResult;
}

export interface FFAPlayerState {
  playerId: string;
  playerName: string;
  kills: number;
  deaths: number;
  eliminated: boolean;
  respawnTimer: number;
  spawnIndex: number;
}

export interface WorldPosition {
  x: number;
  y: number;
  z: number;
}

export interface MatchEndResult {
  winner: string | null;
  winnerName: string;
  rankings: FFARankingEntry[];
  reason: 'timer' | 'last-man-standing';
}

export interface FFARankingEntry {
  rank: number;
  playerId: string;
  playerName: string;
  kills: number;
  deaths: number;
  kdRatio: number;
}

let matchState: FFAMatchState | null = null;

/**
 * Start a new FFA match with the given settings and players.
 * GAME-MODES-FFA-R001
 */
export function startFFAMatch(
  settings: FFASettings,
  playerEntries: Array<{ playerId: string; playerName: string }>,
  spawnPoints: WorldPosition[]
): FFAMatchState {
  if (settings.maxPlayers < 2) {
    throw new Error('FFA requires at least 2 players');
  }

  const players = new Map<string, FFAPlayerState>();
  const limitedPlayers = playerEntries.slice(0, settings.maxPlayers);

  for (let i = 0; i < limitedPlayers.length; i++) {
    const p = limitedPlayers[i];
    players.set(p.playerId, {
      playerId: p.playerId,
      playerName: p.playerName,
      kills: 0,
      deaths: 0,
      eliminated: false,
      respawnTimer: 0,
      spawnIndex: i % spawnPoints.length,
    });
  }

  matchState = {
    mode: 'ffa',
    status: 'active',
    players,
    spawnPoints,
    settings,
    startTime: Date.now(),
  };

  return matchState;
}

/**
 * Get the current active FFA match state.
 */
export function getFFAMatchState(): FFAMatchState | null {
  return matchState;
}

/**
 * Reset the FFA match state (for testing).
 */
export function resetFFAMatchState(): void {
  matchState = null;
}

/**
 * Check if the match is still active.
 */
export function isMatchActive(): boolean {
  return matchState !== null && matchState.status === 'active';
}
