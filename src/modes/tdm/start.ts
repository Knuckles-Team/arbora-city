// GAME-MODES-TDM-R001 — Start team deathmatch game mode

export interface TDMSpawnPoint {
  id: string;
  position: { x: number; y: number; z: number };
  team: 'red' | 'blue';
}

export interface TDMSettings {
  maxPlayersPerTeam: number;
  scoreLimit: number;
  matchDurationMs: number;
  spawnPoints: TDMSpawnPoint[];
}

export interface TDMPlayerState {
  playerId: string;
  playerName: string;
  team: 'red' | 'blue';
  kills: number;
  deaths: number;
  respawnTimer: number;
  alive: boolean;
}

export interface TDMMatchState {
  mode: 'tdm';
  status: 'active' | 'ended';
  redTeam: Map<string, TDMPlayerState>;
  blueTeam: Map<string, TDMPlayerState>;
  settings: TDMSettings;
  startTime: number;
  endTime?: number;
  winner?: 'red' | 'blue';
}

let matchState: TDMMatchState | null = null;

/**
 * Start a new TDM match with the given settings and players.
 * GAME-MODES-TDM-R001
 */
export function startTDMMatch(
  settings: TDMSettings,
  players: Array<{ playerId: string; playerName: string }>
): TDMMatchState {
  const redTeam = new Map<string, TDMPlayerState>();
  const blueTeam = new Map<string, TDMPlayerState>();

  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    const team: 'red' | 'blue' = i % 2 === 0 ? 'red' : 'blue';
    const state: TDMPlayerState = {
      playerId: p.playerId,
      playerName: p.playerName,
      team,
      kills: 0,
      deaths: 0,
      respawnTimer: 0,
      alive: true,
    };
    if (team === 'red') {
      redTeam.set(p.playerId, state);
    } else {
      blueTeam.set(p.playerId, state);
    }
  }

  matchState = {
    mode: 'tdm',
    status: 'active',
    redTeam,
    blueTeam,
    settings,
    startTime: Date.now(),
  };

  return matchState;
}

/**
 * Get the current active TDM match state.
 */
export function getTDMMatchState(): TDMMatchState | null {
  return matchState;
}

/**
 * Reset the TDM match state (for testing).
 */
export function resetTDMMatchState(): void {
  matchState = null;
}

/**
 * Get the red team player count.
 */
export function getRedTeamCount(): number {
  const state = getTDMMatchState();
  return state ? state.redTeam.size : 0;
}

/**
 * Get the blue team player count.
 */
export function getBlueTeamCount(): number {
  const state = getTDMMatchState();
  return state ? state.blueTeam.size : 0;
}
