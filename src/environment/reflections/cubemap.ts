// GAME-ENVIRONMENT-REFLECTIONS-R003 — Reflection cube map generation

import { getReflectionTypeController } from './type.ts';

/**
 * State for a generated cube map.
 */
export interface CubeMapState {
  /** Whether the cube map is generated and valid. */
  valid: boolean;
  /** Resolution of the cube map faces. */
  resolution: number;
  /** Number of reflections rendered. */
  reflectionCount: number;
  /** Generation time in ms. */
  generationTimeMs: number;
}

/**
 * Generate a reflection cube map from the current scene.
 * Returns the cube map state.
 */
export function generateCubeMap(): CubeMapState {
  const controller = getReflectionTypeController();
  const config = controller.getConfig();

  if (config.type === 'none') {
    return { valid: false, resolution: 0, reflectionCount: 0, generationTimeMs: 0 };
  }

  // Simulate cube map generation
  const startTime = performance.now();
  const faceSize = config.resolution;
  const facePixels = faceSize * faceSize;
  // Each face stores RGB color data
  const faceDataSize = facePixels * 3;

  let reflectionCount = 0;
  if (config.type === 'cube-map') {
    // Cube map: count static reflective surfaces
    reflectionCount = Math.min(config.maxReflections, 8);
  } else if (config.type === 'screen-space') {
    // Screen space: count visible reflective objects
    reflectionCount = Math.min(config.maxReflections, 4);
  }

  const generationTime = performance.now() - startTime;

  return {
    valid: true,
    resolution: config.resolution,
    reflectionCount,
    generationTimeMs: Math.round(generationTime),
  };
}

/**
 * Check if a valid cube map exists.
 */
export function hasCubeMap(): boolean {
  return generateCubeMap().valid;
}
