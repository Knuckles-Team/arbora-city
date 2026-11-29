// Zoom the minimap view
// GAME-HUD-MINIMAP-R004

import { type MinimapState } from '../types';

export interface ZoomOptions {
  zoomLevel: number;
  minZoom?: number;
  maxZoom?: number;
}

/**
 * Zoom the minimap view.
 * The game zooms the minimap view.
 */
export function zoomMinimap(
  state: MinimapState,
  options: ZoomOptions,
): MinimapState {
  const { minZoom = 0.25, maxZoom = 4.0 } = options;
  const clampedZoom = Math.max(minZoom, Math.min(maxZoom, options.zoomLevel));

  return { ...state, zoom: clampedZoom };
}

/**
 * Zoom by a relative factor (e.g., 0.8 for zoom out, 1.25 for zoom in).
 */
export function zoomMinimapBy(state: MinimapState, factor: number): MinimapState {
  const clampedFactor = Math.max(0.25, Math.min(4.0, state.zoom * factor));
  return { ...state, zoom: clampedFactor };
}

/**
 * Get the current zoom factor.
 */
export function getZoomLevel(state: MinimapState): number {
  return state.zoom;
}
