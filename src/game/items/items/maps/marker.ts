// GAME-ITEMS-MAPS-R004 — Add markers to the map
// spec: GAME-ITEMS-MAPS-R004

import { type MapMarker } from '../types.js';
import { type MapViewState } from './open.js';

/** Private marker storage. */
const markerRegistry: Map<string, MapMarker> = new Map();

export { markerRegistry };

/** Clear all markers from the registry (called on map close). */
export function clearMarkerRegistry(): void {
  markerRegistry.clear();
}

/**
 * Add a marker to the currently open map view.
 * Markers are stored in a global registry, keyed by id.
 */
export function addMarker(
  mapState: MapViewState,
  marker: Omit<MapMarker, 'visible'>,
): MapMarker {
  if (!mapState.active) {
    throw new Error('Cannot add marker: map view is not open');
  }

  const fullMarker: MapMarker = { ...marker, visible: true };
  markerRegistry.set(marker.id, fullMarker);
  return fullMarker;
}

/**
 * Remove a marker from the map.
 */
export function removeMarker(_mapState: MapViewState, markerId: string): boolean {
  return markerRegistry.delete(markerId);
}

/**
 * Toggle marker visibility.
 */
export function toggleMarkerVisibility(_mapState: MapViewState, markerId: string, visible: boolean): boolean {
  const marker = markerRegistry.get(markerId);
  if (!marker) return false;
  marker.visible = visible;
  return true;
}

/**
 * List all visible markers on the current map.
 */
export function listVisibleMarkers(_mapState: MapViewState): MapMarker[] {
  const result: MapMarker[] = [];
  for (const marker of markerRegistry.values()) {
    if (marker.visible) {
      result.push(marker);
    }
  }
  return result;
}

/**
 * Add a marker at a specific position with default settings.
 */
export function addWaypoint(mapState: MapViewState, x: number, y: number, label: string): MapMarker {
  return addMarker(mapState, {
    id: `waypoint_${Date.now()}`,
    position: { x, y },
    icon: 'pin',
    label,
  });
}
