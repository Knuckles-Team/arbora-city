// <GAME-SAVE-CHECKPOINTS-R003>-R003
import type { CheckpointMarker, CheckpointId, WorldPosition } from '../../persistence/types.js';

/**
 * Default marker colors for checkpoint display.
 */
const CHECKPOINT_COLORS: string[] = [
  '#00ff00', // green
  '#ffff00', // yellow
  '#00ffff', // cyan
  '#ff00ff', // magenta
  '#ff8800', // orange
  '#0088ff', // blue
];

/**
 * In-memory checkpoint markers for map display.
 */
const markers: Map<CheckpointId, CheckpointMarker> = new Map();

/**
 * Create a checkpoint marker for map rendering.
 * @param checkpointId - The checkpoint identifier.
 * @param position - The world position to mark.
 * @param label - A display label for the marker.
 * @returns The created marker record.
 */
export function createCheckpointMarker(
  checkpointId: CheckpointId,
  position: WorldPosition,
  label?: string,
): CheckpointMarker {
  const colorIndex = markers.size % CHECKPOINT_COLORS.length;
  const marker: CheckpointMarker = {
    checkpointId,
    position,
    label: label || `CP-${markers.size + 1}`,
    color: CHECKPOINT_COLORS[colorIndex],
    visible: true,
  };

  markers.set(checkpointId, marker);
  return marker;
}

/**
 * Get the marker for a checkpoint.
 * @param checkpointId - The checkpoint identifier.
 * @returns The marker or undefined.
 */
export function getMarker(checkpointId: CheckpointId): CheckpointMarker | undefined {
  return markers.get(checkpointId);
}

/**
 * Get all checkpoint markers.
 * @returns Array of all markers.
 */
export function getAllMarkers(): CheckpointMarker[] {
  return Array.from(markers.values());
}

/**
 * Toggle marker visibility.
 * @param checkpointId - The checkpoint identifier.
 * @param visible - Whether the marker should be visible.
 * @returns The updated marker.
 */
export function setMarkerVisible(checkpointId: CheckpointId, visible: boolean): CheckpointMarker | null {
  const marker = markers.get(checkpointId);
  if (!marker) return null;
  marker.visible = visible;
  return marker;
}

/**
 * Remove a marker.
 * @param checkpointId - The checkpoint identifier.
 * @returns True if the marker was removed.
 */
export function removeMarker(checkpointId: CheckpointId): boolean {
  return markers.delete(checkpointId);
}

/**
 * Clear all markers.
 */
export function clearMarkers(): void {
  markers.clear();
}
