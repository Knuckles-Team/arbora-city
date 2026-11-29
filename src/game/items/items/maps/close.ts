// GAME-ITEMS-MAPS-R006 — Close the map view
// spec: GAME-ITEMS-MAPS-R006

import { type MapViewState, isMapOpen } from './open.js';
import { clearMarkerRegistry } from './marker.js';

/**
 * Close the currently open map view.
 * Resets zoom, rotation, and clears markers.
 */
export function closeMap(state: MapViewState): MapViewState {
  clearMarkerRegistry();
  return {
    ...state,
    active: false,
    zoomLevel: 1,
    rotationDegrees: 0,
    showsPlayer: true,
    showsEnemies: state.mapDefinition?.showsEnemies ?? false,
    showsItems: state.mapDefinition?.showsItems ?? false,
    showsObjectives: state.mapDefinition?.showsObjectives ?? false,
  };
}

/**
 * Close and clear all markers from the map view.
 */
export function closeAndClearMap(state: MapViewState): MapViewState {
  return closeMap(state);
}

/**
 * Close the map and return whether it was actually open.
 */
export function tryCloseMap(state: MapViewState): { closed: boolean; newState: MapViewState } {
  if (!isMapOpen(state)) {
    return { closed: false, newState: state };
  }
  return { closed: true, newState: closeMap(state) };
}
