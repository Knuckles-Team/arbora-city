// GAME-AUDIO-REVERB-R005 — Create a zone with specific reverb

import { getAudioContext } from '../init.js';
import { getReverbType } from './define.js';
import type { AudioPosition } from '../types.js';

/** A reverb zone in the game world. */
export interface ReverbZone {
  /** Unique zone identifier. */
  id: string;
  /** 3D center position. */
  center: AudioPosition;
  /** Radius of the zone. */
  radius: number;
  /** Reverb type applied inside the zone. */
  reverbType: string;
  /** Currently active. */
  active: boolean;
}

const zones = new Map<string, ReverbZone>();

/**
 * Create a reverb zone.
 * @param id — unique zone identifier
 * @param center — zone center position
 * @param radius — zone radius in world units
 * @param reverbType — reverb type name
 * @returns the created zone
 */
export function createZone(
  id: string,
  center: AudioPosition,
  radius: number,
  reverbType: string,
): ReverbZone {
  const zone: ReverbZone = {
    id,
    center: { ...center },
    radius,
    reverbType,
    active: true,
  };
  zones.set(id, zone);
  return zone;
}

/**
 * Check if a position is inside any reverb zone.
 * @param position — the 3D position to check
 * @returns the matching zone or undefined
 */
export function getZoneAtPosition(position: AudioPosition): ReverbZone | undefined {
  for (const zone of zones.values()) {
    if (!zone.active) continue;
    const dx = position.x - zone.center.x;
    const dy = position.y - zone.center.y;
    const dz = position.z - zone.center.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (dist <= zone.radius) {
      return zone;
    }
  }
  return undefined;
}

/**
 * Remove a reverb zone.
 * @param id — the zone identifier
 */
export function removeZone(id: string): void {
  zones.delete(id);
}

/**
 * Get all reverb zones.
 */
export function getAllZones(): ReverbZone[] {
  return Array.from(zones.values());
}

/**
 * Clear all reverb zones.
 */
export function clearZones(): void {
  zones.clear();
}
