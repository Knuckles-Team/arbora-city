// GAME-RENDERING-SHADOWS-R004 — Shadow position update
// spec: GAME-RENDERING-SHADOWS-R004

import { ShadowMap } from './generate.js';

/** Shadow transform data. */
export interface ShadowTransform {
  /** World-space position of the shadow caster. */
  position: { x: number; y: number; z: number };
  /** Direction the shadow is cast (normalized). */
  direction: { x: number; y: number; z: number };
  /** Rotation angle around the light axis (radians). */
  rotation: number;
  /** Scale factor for shadow extent. */
  scale: number;
}

/** Shadow update state. */
export interface ShadowUpdateResult {
  /** Updated shadow map. */
  map: ShadowMap;
  /** Number of objects updated. */
  objectsUpdated: number;
  /** Update time in ms. */
  elapsedMs: number;
}

/** Reset state for testing. */
export function resetShadowUpdateStore(): void {
  _currentTransform = { position: { x: 0, y: 10, z: 0 }, direction: { x: 0, y: -1, z: 0.5 }, rotation: 0, scale: 1.0 };
}

let _currentTransform: ShadowTransform = {
  position: { x: 0, y: 10, z: 0 },
  direction: { x: 0, y: -1, z: 0.5 },
  rotation: 0,
  scale: 1.0,
};

/**
 * Update shadow position as light source moves.
 * @param lightId - Light source ID.
 * @param position - New position for the light.
 * @param direction - New direction for the light (will be normalized).
 */
export function updateShadowPosition(
  lightId: string,
  position: { x: number; y: number; z: number },
  direction: { x: number; y: number; z: number },
): void {
  _currentTransform.position = { ...position };

  // Normalize direction
  const len = Math.sqrt(direction.x ** 2 + direction.y ** 2 + direction.z ** 2);
  if (len > 0.0001) {
    _currentTransform.direction = {
      x: direction.x / len,
      y: direction.y / len,
      z: direction.z / len,
    };
  }
}

/**
 * Update all shadow maps based on light position change.
 * @param maps - Array of shadow maps to update.
 * @param deltaTime - Time since last frame in seconds.
 * @returns Update results.
 */
export function updateAllShadows(
  maps: ShadowMap[],
  deltaTime: number,
): ShadowUpdateResult {
  let objectsUpdated = 0;

  for (const map of maps) {
    // Update view-projection matrix based on light position
    const pos = _currentTransform.position;
    const dir = _currentTransform.direction;

    // Simulate matrix update (in production this would be a real projection)
    map.viewProjection[12] = -pos.x;
    map.viewProjection[13] = -pos.y;
    map.viewProjection[14] = -pos.z;
    map.viewProjection[14] += dir.z * deltaTime * 10;

    objectsUpdated++;
  }

  return {
    map: maps[0] ?? {
      id: '', resolution: 1024, depths: new Float32Array(0),
      lightId: '', viewProjection: new Float32Array(16),
    },
    objectsUpdated,
    elapsedMs: deltaTime * 1000,
  };
}

/**
 * Set the shadow cast direction for all maps.
 * @param direction - New direction (will be normalized).
 */
export function setShadowDirection(direction: { x: number; y: number; z: number }): void {
  const len = Math.sqrt(direction.x ** 2 + direction.y ** 2 + direction.z ** 2);
  if (len > 0.0001) {
    _currentTransform.direction = {
      x: direction.x / len,
      y: direction.y / len,
      z: direction.z / len,
    };
  }
}

/**
 * Set the shadow scale factor.
 * @param scale - Scale factor (>0).
 */
export function setShadowScale(scale: number): void {
  _currentTransform.scale = Math.max(0.1, scale);
}

/**
 * Get the current shadow transform.
 */
export function getShadowTransform(): ShadowTransform {
  return { ..._currentTransform };
}
