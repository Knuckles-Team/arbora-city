// GAME-ITEMS-MAPS-R002 — Open a map view for the player
// spec: GAME-ITEMS-MAPS-R002

import { type MapDefinition } from '../types.js';

export interface MapViewState {
  active: boolean;
  mapDefinition: MapDefinition | null;
  zoomLevel: number; // 1-4
  rotationDegrees: number; // 0-360
  showsPlayer: boolean;
  showsEnemies: boolean;
  showsItems: boolean;
  showsObjectives: boolean;
}

/**
 * Open a map view for the player.
 * Returns the initial state for the map view.
 */
export function openMap(mapDef: MapDefinition): MapViewState {
  return {
    active: true,
    mapDefinition: mapDef,
    zoomLevel: 1,
    rotationDegrees: 0,
    showsPlayer: true,
    showsEnemies: mapDef.showsEnemies,
    showsItems: mapDef.showsItems,
    showsObjectives: mapDef.showsObjectives,
  };
}

/** Check if a map view is currently open. */
export function isMapOpen(state: MapViewState): boolean {
  return state.active;
}

/** Zoom in on the map (higher zoom = more zoomed in). */
export function zoomIn(state: MapViewState): MapViewState {
  if (state.zoomLevel >= 4) return state;
  return { ...state, zoomLevel: state.zoomLevel + 1 };
}

/** Zoom out on the map. */
export function zoomOut(state: MapViewState): MapViewState {
  if (state.zoomLevel <= 1) return state;
  return { ...state, zoomLevel: state.zoomLevel - 1 };
}

/** Rotate the map by a given number of degrees. */
export function rotateMap(state: MapViewState, degrees: number): MapViewState {
  return { ...state, rotationDegrees: (state.rotationDegrees + degrees + 360) % 360 };
}
