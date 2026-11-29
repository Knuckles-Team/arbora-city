// GAME-AUDIO-SPATIALIZE-R001 — 3D audio source positioning

import { getAudioContext, getMasterGain } from '../init.js';
import { AudioPosition } from '../types.js';

/** Registered spatial audio source. */
export interface SpatialSource {
  id: string;
  position: AudioPosition;
  panner: PannerNode;
  connected: boolean;
}

const sources = new Map<string, SpatialSource>();

/**
 * Position an audio source in 3D space.
 * Creates or updates a PannerNode with the given position.
 * @param id — unique identifier for the source
 * @param position — 3D position (x, y, z)
 * @returns success or error
 */
export function positionSource(
  id: string,
  position: AudioPosition,
): { ok: true; source: SpatialSource } | { ok: false; error: string } {
  const ctx = getAudioContext();
  if (!ctx) {
    return { ok: false, error: 'Audio engine not initialized' };
  }

  let source: SpatialSource;

  if (sources.has(id)) {
    source = sources.get(id)!;
    // Update existing position
    source.position.x = position.x;
    source.position.y = position.y;
    source.position.z = position.z;

    try {
      source.panner.positionX.value = position.x;
      source.panner.positionY.value = position.y;
      source.panner.positionZ.value = position.z;
    } catch {
      // Node may have been disconnected
      return { ok: false, error: 'Spatial source node disconnected' };
    }
  } else {
    // Create new panner
    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.positionX.value = position.x;
    panner.positionY.value = position.y;
    panner.positionZ.value = position.z;
    panner.connect(getMasterGain()!);

    source = {
      id,
      position: { ...position },
      panner,
      connected: true,
    };
    sources.set(id, source);
  }

  return { ok: true, value: source };
}

/**
 * Get a spatial source by ID.
 */
export function getSource(id: string): SpatialSource | undefined {
  return sources.get(id);
}

/**
 * Remove a spatial source and disconnect its nodes.
 */
export function removeSource(id: string): void {
  const source = sources.get(id);
  if (source) {
    try {
      source.panner.disconnect();
    } catch {
      // Already disconnected
    }
    sources.delete(id);
  }
}

/**
 * Get all registered spatial sources.
 */
export function getAllSources(): SpatialSource[] {
  return Array.from(sources.values());
}
