// spec: GAME-SIMULATION-R005
// spec: GAME-SIMULATION-R005.1
// spec: GAME-SIMULATION-R006
// spec: GAME-SIMULATION-R006.1

/** A single citizen with home, work, and current position. */
export interface Citizen {
  /** Unique identifier. */
  id: number;
  /** Home tile x coordinate. */
  homeX: number;
  /** Home tile y coordinate. */
  homeY: number;
  /** Work tile x coordinate. */
  workX: number;
  /** Work tile y coordinate. */
  workY: number;
  /** Current tile x coordinate. */
  curX: number;
  /** Current tile y coordinate. */
  curY: number;
  /** Whether this citizen is currently moving (commuting). */
  commuting: boolean;
}

/** A pool of citizens. */
export interface CitizenPool {
  /** All citizens in the pool. */
  citizens: Citizen[];
  /** Total count. */
  count: number;
}

/** Validate that a citizen's tiles are valid. */
export function validateCitizen(
  citizen: Citizen,
  isRoadTile: (x: number, y: number) => boolean,
): boolean {
  // Home and work must be non-road tiles
  if (isRoadTile(citizen.homeX, citizen.homeY)) return false;
  if (isRoadTile(citizen.workX, citizen.workY)) return false;
  // Current position must start at home
  if (citizen.curX !== citizen.homeX || citizen.curY !== citizen.homeY) return false;
  return true;
}
