// Rotate the minimap to match player heading
// GAME-HUD-MINIMAP-R005

import { type MinimapState } from '../types';

export interface RotationOptions {
  heading: number;
  northUp: boolean;
}

/**
 * Rotate the minimap to match player heading.
 * The game rotates the minimap to match player heading.
 */
export function rotateMinimap(
  state: MinimapState,
  options: RotationOptions,
): MinimapState {
  return {
    ...state,
    rotation: options.heading,
    northUp: options.northUp,
  };
}

/**
 * Get the effective rotation (north-up mode uses 0).
 */
export function getEffectiveRotation(state: MinimapState): number {
  if (state.northUp) {
    return 0;
  }
  return state.rotation;
}
