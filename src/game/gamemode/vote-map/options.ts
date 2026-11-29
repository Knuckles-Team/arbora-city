// GAME-GAMEMODE-VOTE-MAP-R001 — Present map options for voting

export interface MapOption {
  id: string;
  name: string;
  votes: number;
}

export interface VoteMapState {
  options: MapOption[];
  active: boolean;
  startTime: number;
  durationMs: number;
}

let state: VoteMapState | null = null;

/**
 * Present map options.
 * GAME-GAMEMODE-VOTE-MAP-R001
 */
export function presentOptions(mapOptions: string[]): VoteMapState {
  const options: MapOption[] = mapOptions.map(name => ({ id: name.toLowerCase().replace(/\s+/g, '-'), name, votes: 0 }));

  state = {
    options,
    active: true,
    startTime: Date.now(),
    durationMs: 30000,
  };

  return state;
}

/**
 * Get current vote options.
 */
export function getVoteOptions(): MapOption[] {
  return state?.options ?? [];
}

/**
 * Get the leading map.
 */
export function getLeadingMap(): MapOption | null {
  if (!state || state.options.length === 0) return null;
  return state.options.reduce((best, current) => current.votes > best.votes ? current : best);
}

/**
 * Clear vote state (for testing).
 */
export function clearVoteState(): void {
  state = null;
}
