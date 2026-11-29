// GAME-MECHANICS-CORE-R001 — Create a game state for a session

/** The game state object, representing the current session state. */
export interface GameState {
  phase: 'menu' | 'running' | 'paused' | 'ended';
  elapsed: number;
  tickCount: number;
  sessionId: string;
}

/** Create a new game state for a session. (R001) */
export function createGameState(): GameState {
  return {
    phase: 'running',
    elapsed: 0,
    tickCount: 0,
    sessionId: generateSessionId(),
  };
}

/** Generate a simple session ID. */
function generateSessionId(): string {
  return `sess-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}

/** Get the initial state for a fresh game. */
export function getInitialState(): GameState {
  return {
    phase: 'menu',
    elapsed: 0,
    tickCount: 0,
    sessionId: generateSessionId(),
  };
}
