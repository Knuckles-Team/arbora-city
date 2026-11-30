// GAME-RENDERING-SHADOWS-R005 — Shadow casting from meshes
// spec: GAME-RENDERING-SHADOWS-R005

import { ShadowMap } from './generate.js';

/** Mesh that casts shadows. */
export interface ShadowCaster {
  /** Unique identifier. */
  id: string;
  /** Mesh bounds (axis-aligned bounding box). */
  bounds: {
    minX: number; maxX: number;
    minY: number; maxY: number;
    minZ: number; maxZ: number;
  };
  /** Whether this mesh casts shadows. */
  castShadow: boolean;
  /** Shadow map it contributes to. */
  shadowMapId: string;
}

/** Shadow cast configuration. */
export interface ShadowCastConfig {
  /** Whether casting is enabled globally. */
  enabled: boolean;
  /** Maximum number of casters per frame. */
  maxCasters: number;
  /** Cull distance from camera. */
  cullDistance: number;
}

const DEFAULT_CAST_CONFIG: ShadowCastConfig = {
  enabled: true,
  maxCasters: 256,
  cullDistance: 200,
};

/** Reset state for testing. */
export function resetShadowCastStore(): void {
  _casters.clear();
  _castConfig = { ...DEFAULT_CAST_CONFIG };
}

let _castConfig: ShadowCastConfig = { ...DEFAULT_CAST_CONFIG };
const _casters: Map<string, ShadowCaster> = new Map();

/**
 * Cast a shadow from a mesh.
 * Registers the mesh as a shadow caster and updates the shadow map.
 * @param meshId - Mesh identifier.
 * @param bounds - World-space bounds of the mesh.
 * @param shadowMapId - Target shadow map ID.
 * @returns The registered caster.
 */
export function castShadow(
  meshId: string,
  bounds: ShadowCaster['bounds'],
  shadowMapId: string,
): ShadowCaster {
  const caster: ShadowCaster = {
    id: meshId,
    bounds,
    castShadow: _castConfig.enabled,
    shadowMapId,
  };

  _casters.set(meshId, caster);
  return caster;
}

/**
 * Get the list of active shadow casters.
 * @param shadowMapId - Optional filter by shadow map.
 * @returns Array of casters.
 */
export function getShadowCasters(shadowMapId?: string): ShadowCaster[] {
  let result: ShadowCaster[] = [];

  for (const caster of _casters.values()) {
    if (shadowMapId && caster.shadowMapId !== shadowMapId) continue;
    if (!caster.castShadow) continue;
    result.push(caster);
  }

  return result;
}

/**
 * Check if a mesh is a shadow caster.
 * @param meshId - Mesh identifier.
 * @returns True if the mesh casts shadows.
 */
export function isShadowCaster(meshId: string): boolean {
  const caster = _casters.get(meshId);
  return caster !== undefined && caster.castShadow;
}

/**
 * Disable shadow casting for a mesh.
 * @param meshId - Mesh identifier.
 */
export function disableShadowCast(meshId: string): void {
  const caster = _casters.get(meshId);
  if (caster) caster.castShadow = false;
}

/**
 * Remove a shadow caster.
 * @param meshId - Mesh identifier.
 * @returns True if the caster was found and removed.
 */
export function removeShadowCaster(meshId: string): boolean {
  return _casters.delete(meshId);
}

/**
 * Get the shadow cast configuration.
 */
export function getShadowCastConfig(): ShadowCastConfig {
  return { ..._castConfig };
}

/**
 * Set the global shadow cast configuration.
 * @param config - New configuration.
 */
export function setShadowCastConfig(config: Partial<ShadowCastConfig>): void {
  _castConfig = { ..._castConfig, ...config };
  _castConfig.enabled = _castConfig.enabled ?? true;
}

/**
 * Count active shadow casters.
 */
export function countShadowCasters(): number {
  let count = 0;
  for (const c of _casters.values()) {
    if (c.castShadow) count++;
  }
  return count;
}
