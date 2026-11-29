// Change minimap zoom level
// GAME-HUD-MINIMAP-ENTITIES-R005

import { type MinimapState } from '../../types';

export interface ZoomOptions {
  minZoom?: number;
  maxZoom?: number;
}

/**
 * Change minimap zoom level.
 * The game changes minimap zoom level.
 */
export function changeMinimapZoom(
  state: MinimapState,
  zoomLevel: number,
  options?: ZoomOptions,
): MinimapState {
  const { minZoom = 0.25, maxZoom = 4.0 } = options ?? {};
  const clampedZoom = Math.max(minZoom, Math.min(maxZoom, zoomLevel));

  return { ...state, zoom: clampedZoom };
}

/**
 * Zoom in by a factor.
 */
export function zoomIn(state: MinimapState, factor: number = 1.25): MinimapState {
  return changeMinimapZoom(state, state.zoom * factor, { maxZoom: 4.0 });
}

/**
 * Zoom out by a factor.
 */
export function zoomOut(state: MinimapState, factor: number = 0.8): MinimapState {
  return changeMinimapZoom(state, state.zoom * factor, { minZoom: 0.25 });
}

/**
 * Reset zoom to default.
 */
export function resetZoom(state: MinimapState): MinimapState {
  return changeMinimapZoom(state, 1.0);
}
