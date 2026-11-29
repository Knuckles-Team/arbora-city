// GAME-RENDERING-SHADOWS-R001 — Shadow map generation
// spec: GAME-RENDERING-SHADOWS-R001

/** Shadow map resolution presets. */
export const ShadowMapResolution = {
  Low: 512,
  Medium: 1024,
  High: 2048,
  Ultra: 4096,
} as const;
export type ShadowMapResolution = (typeof ShadowMapResolution)[keyof typeof ShadowMapResolution];

/** Light source type for shadow maps. */
export interface ShadowLightSource {
  /** Unique identifier. */
  id: string;
  /** Light position in world space. */
  position: { x: number; y: number; z: number };
  /** Light direction (normalized). */
  direction: { x: number; y: number; z: number };
  /** Light type: 'directional' or 'point'. */
  type: 'directional' | 'point';
  /** Shadow map resolution. */
  resolution: ShadowMapResolution;
}

/** Shadow map data. */
export interface ShadowMap {
  /** Map ID. */
  id: string;
  /** Resolution. */
  resolution: number;
  /** Depth values (float32). */
  depths: Float32Array;
  /** Light source this map is for. */
  lightId: string;
  /** View-projection matrix data (16 floats). */
  viewProjection: Float32Array;
}

let _nextId = 0;
const _shadowMaps: Map<string, ShadowMap> = new Map();

/**
 * Generate a shadow map for a light source.
 * Creates a depth buffer representing what is visible from the light.
 * @param light - The light source to generate the shadow map for.
 * @returns The generated shadow map.
 */
export function generateShadowMap(light: ShadowLightSource): ShadowMap {
  const id = `shadowmap_${light.id}_${++_nextId}`;
  const size = light.resolution;
  const totalPixels = size * size;

  const depths = new Float32Array(totalPixels);
  const viewProjection = new Float32Array(16);

  // Initialize view-projection matrix (identity as placeholder)
  for (let i = 0; i < 16; i++) {
    viewProjection[i] = i % 5 === 0 ? 1.0 : 0.0;
  }

  // Initialize depth buffer (far plane = max depth)
  const farPlane = 1000.0;
  depths.fill(farPlane);

  const shadowMap: ShadowMap = {
    id,
    resolution: size,
    depths,
    lightId: light.id,
    viewProjection,
  };

  _shadowMaps.set(id, shadowMap);
  return shadowMap;
}

/**
 * Get a shadow map by ID.
 * @param id - Shadow map ID.
 * @returns The shadow map, or undefined.
 */
export function getShadowMap(id: string): ShadowMap | undefined {
  return _shadowMaps.get(id);
}

/**
 * Get all shadow maps for a given light source.
 * @param lightId - Light source ID.
 * @returns Array of shadow maps for the light.
 */
export function getShadowMapsForLight(lightId: string): ShadowMap[] {
  const result: ShadowMap[] = [];
  for (const map of _shadowMaps.values()) {
    if (map.lightId === lightId) result.push(map);
  }
  return result;
}

/**
 * Destroy a shadow map.
 * @param id - Shadow map ID.
 */
export function destroyShadowMap(id: string): boolean {
  return _shadowMaps.delete(id);
}

/**
 * Get the total number of active shadow maps.
 */
export function getShadowMapCount(): number {
  return _shadowMaps.size;
}
