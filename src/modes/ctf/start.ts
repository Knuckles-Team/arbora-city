// GAME-MODES-CTF-R001 — Start capture the flag game mode

export interface CTFBase {
  id: string;
  position: { x: number; y: number; z: number };
  team: 'red' | 'blue';
  flag: CTFFlag | null;
}

export interface CTFFlag {
  id: string;
  baseId: string;
  team: 'red' | 'blue';
  carrier: string | null;
  atBase: boolean;
}

export interface CTFPlayerState {
  playerId: string;
  playerName: string;
  team: 'red' | 'blue';
  score: number;
  flagCarrier: boolean;
  alive: boolean;
  respawnTimer: number;
}

export interface CTFMatchState {
  mode: 'ctf';
  status: 'active' | 'ended';
  redBase: CTFBase;
  blueBase: CTFBase;
  flags: { red: CTFFlag; blue: CTFFlag };
  players: Map<string, CTFPlayerState>;
  redScore: number;
  blueScore: number;
  scoreLimit: number;
  startTime: number;
  endTime?: number;
}

let matchState: CTFMatchState | null = null;

/**
 * Start a new CTF match.
 * GAME-MODES-CTF-R001
 */
export function startCTFMatch(
  settings: { redBasePos: { x: number; y: number; z: number }; blueBasePos: { x: number; y: number; z: number }; scoreLimit: number },
  players: Array<{ playerId: string; playerName: string }>
): CTFMatchState {
  const redBase: CTFBase = {
    id: 'base-red',
    position: settings.redBasePos,
    team: 'red',
    flag: { id: 'flag-red', baseId: 'base-red', team: 'red', carrier: null, atBase: true },
  };
  const blueBase: CTFBase = {
    id: 'base-blue',
    position: settings.blueBasePos,
    team: 'blue',
    flag: { id: 'flag-blue', baseId: 'base-blue', team: 'blue', carrier: null, atBase: true },
  };

  const playersMap = new Map<string, CTFPlayerState>();
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    const team: 'red' | 'blue' = i % 2 === 0 ? 'red' : 'blue';
    playersMap.set(p.playerId, {
      playerId: p.playerId,
      playerName: p.playerName,
      team,
      score: 0,
      flagCarrier: false,
      alive: true,
      respawnTimer: 0,
    });
  }

  matchState = {
    mode: 'ctf',
    status: 'active',
    redBase,
    blueBase,
    flags: { red: redBase.flag!, blue: blueBase.flag! },
    players: playersMap,
    redScore: 0,
    blueScore: 0,
    scoreLimit: settings.scoreLimit,
    startTime: Date.now(),
  };

  return matchState;
}

/**
 * Get the current active CTF match state.
 */
export function getCTFMatchState(): CTFMatchState | null {
  return matchState;
}

/**
 * Reset the CTF match state.
 */
export function resetCTFMatchState(): void {
  matchState = null;
}
