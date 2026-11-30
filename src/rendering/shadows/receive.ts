// GAME-RENDERING-SHADOWS-R006 — Shadow receiving on surfaces
// spec: GAME-RENDERING-SHADOWS-R006

import { ShadowMap } from './generate.js';

/** Surface that receives shadows. */
export interface ShadowReceiver {
  /** Unique identifier. */
  id: string;
  /** World-space position of the surface. */
  position: { x: number; y: number; z: number };
  /** Surface normal (normalized). */
  normal: { x: number; y: number; z: number };
  /** Surface extent (width, height). */
  extent: { w: number; h: number };
  /** Whether the surface receives shadows. */
  receiveShadow: boolean;
  /** Shadow map to sample. */
  shadowMapId: string;
}

/** Shadow sample result on a surface. */
export interface ShadowSampleResult {
  /** Shadow factor (0 = fully lit, 1 = fully shadowed). */
  factor: number;
  /** World-space intersection point. */
  hitPoint: { x: number; y: number; z: number };
  /** True if the point is in shadow. */
  inShadow: boolean;
}

/** Reset state for testing. */
export function resetShadowReceiveStore(): void {
  _receivers.clear();
}

const _receivers: Map<string, ShadowReceiver> = new Map();

/**
 * Register a surface as a shadow receiver.
 * @param surfaceId - Surface identifier.
 * @param position - World position of the surface.
 * @param normal - Surface normal.
 * @param extent - Surface dimensions.
 * @param shadowMapId - Shadow map to sample.
 * @returns The receiver.
 */
export function receiveShadow(
  surfaceId: string,
  position: { x: number; y: number; z: number },
  normal: { x: number; y: number; z: number },
  extent: { w: number; h: number },
  shadowMapId: string,
): ShadowReceiver {
  // Normalize normal
  const len = Math.sqrt(normal.x ** 2 + normal.y ** 2 + normal.z ** 2);
  const normalized = len > 0.0001
    ? { x: normal.x / len, y: normal.y / len, z: normal.z / len }
    : { x: 0, y: 1, z: 0 };

  const receiver: ShadowReceiver = {
    id: surfaceId,
    position: { ...position },
    normal: normalized,
    extent,
    receiveShadow: true,
    shadowMapId,
  };

  _receivers.set(surfaceId, receiver);
  return receiver;
}

/**
 * Sample shadow darkness at a point on a receiver surface.
 * @param receiver - The receiving surface.
 * @param sampleX - X offset within surface (0-1).
 * @param sampleY - Y offset within surface (0-1).
 * @param shadowMap - Shadow map to sample.
 * @returns Shadow sample result.
 */
export function sampleShadowOnSurface(
  receiver: ShadowReceiver,
  sampleX: number,
  sampleY: number,
  shadowMap: ShadowMap,
): ShadowSampleResult {
  if (!receiver.receiveShadow) {
    return { factor: 0, hitPoint: receiver.position, inShadow: false };
  }

  // Map surface UV to shadow map UV
  const uvX = receiver.position.x / 500 + 0.5;
  const uvY = receiver.position.z / 500 + 0.5;
  const texU = clamp(uvX + sampleX * 0.1, 0, 1);
  const texV = clamp(uvY + sampleY * 0.1, 0, 1);

  const texX = Math.floor(texU * (shadowMap.resolution - 1));
  const texY = Math.floor(texV * (shadowMap.resolution - 1));
  const depth = shadowMap.depths[texY * shadowMap.resolution + texX];

  const hitPoint: { x: number; y: number; z: number } = {
    x: receiver.position.x + (sampleX - 0.5) * receiver.extent.w,
    y: receiver.position.y,
    z: receiver.position.z + (sampleY - 0.5) * receiver.extent.h,
  };

  // Simple depth comparison (in production, compare against light-space depth)
  const shadowThreshold = 900;
  const inShadow = depth < shadowThreshold;
  const factor = inShadow ? 0.7 : 0;

  return { factor, hitPoint, inShadow };
}

/**
 * Get all shadow receivers for a given shadow map.
 * @param shadowMapId - Shadow map ID.
 * @returns Array of receivers.
 */
export function getShadowReceivers(shadowMapId: string): ShadowReceiver[] {
  const result: ShadowReceiver[] = [];
  for (const r of _receivers.values()) {
    if (r.shadowMapId === shadowMapId && r.receiveShadow) {
      result.push(r);
    }
  }
  return result;
}

/**
 * Disable shadow receiving on a surface.
 * @param surfaceId - Surface identifier.
 */
export function disableShadowReceive(surfaceId: string): void {
  const receiver = _receivers.get(surfaceId);
  if (receiver) receiver.receiveShadow = false;
}

/**
 * Remove a shadow receiver.
 * @param surfaceId - Surface identifier.
 * @returns True if found and removed.
 */
export function removeShadowReceiver(surfaceId: string): boolean {
  return _receivers.delete(surfaceId);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Count active shadow receivers.
 */
export function countShadowReceivers(): number {
  let count = 0;
  for (const r of _receivers.values()) {
    if (r.receiveShadow) count++;
  }
  return count;
}
