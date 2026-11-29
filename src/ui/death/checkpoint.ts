// <GAME-UI-DEATH-R004>
// Load checkpoint option — loads the last saved checkpoint

export interface Checkpoint {
  x: number;
  y: number;
  z: number;
  wantedLevel: number;
  health: number;
  timestamp: number;
}

export interface CheckpointResult {
  success: boolean;
  checkpoint: Checkpoint | null;
  error?: string;
}

/**
 * Loads a checkpoint and returns the checkpoint data.
 */
export function loadCheckpoint(checkpoints: Checkpoint[]): CheckpointResult {
  if (checkpoints.length === 0) {
    return { success: false, checkpoint: null, error: 'No checkpoints available' };
  }
  const last = checkpoints[checkpoints.length - 1];
  return { success: true, checkpoint: last };
}

/**
 * Creates a checkpoint.
 */
export function createCheckpoint(pos: { x: number; y: number; z: number }): Checkpoint {
  return {
    ...pos,
    wantedLevel: 0,
    health: 100,
    timestamp: Date.now(),
  };
}
