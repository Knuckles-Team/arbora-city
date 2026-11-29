// GAME-RENDERING-SHADOWS-R003 — Shadow filtering
// spec: GAME-RENDERING-SHADOWS-R003

/** Filter types for shadow edge softening. */
export const ShadowFilterType = {
  None: 0,
  PCF: 1,
  PCSS: 2,
} as const;
export type ShadowFilterType = (typeof ShadowFilterType)[keyof typeof ShadowFilterType];

/** Shadow filter configuration. */
export interface ShadowFilterConfig {
  /** Filter type. */
  type: ShadowFilterType;
  /** Sample radius in texels. */
  radius: number;
  /** Softness factor for PCF. */
  softness: number;
}

const DEFAULT_FILTER: ShadowFilterConfig = {
  type: ShadowFilterType.PCF,
  radius: 2,
  softness: 0.5,
};

const _filterConfig: ShadowFilterConfig = { ...DEFAULT_FILTER };

/**
 * Set the shadow filter type.
 * @param type - The filter type to use.
 */
export function setShadowFilterType(type: ShadowFilterType): void {
  _filterConfig.type = type;
}

/**
 * Set the shadow filter radius (sample spread).
 * @param radius - Radius in texels (1-8).
 */
export function setShadowFilterRadius(radius: number): void {
  _filterConfig.radius = Math.max(1, Math.min(8, Math.round(radius)));
}

/**
 * Sample a shadow map with PCF (Percentage-Closer Filtering).
 * Returns the fraction of samples that are in shadow.
 * @param depths - Depth buffer.
 * @param width - Map width.
 * @param height - Map height.
 * @param sampleX - U coordinate (0-1).
 * @param sampleY - V coordinate (0-1).
 * @param depthValue - Depth value to compare against.
 * @returns Shadow factor (0 = fully lit, 1 = fully shadowed).
 */
export function sampleShadowPCF(
  depths: Float32Array,
  width: number,
  height: number,
  sampleX: number,
  sampleY: number,
  depthValue: number,
): number {
  if (_filterConfig.type !== ShadowFilterType.PCF) {
    return sampleShadowNaive(depths, width, height, sampleX, sampleY, depthValue);
  }

  const radius = _filterConfig.radius;
  let shadowSum = 0;
  const totalSamples = radius * radius;

  const texX = Math.floor(sampleX * width);
  const texY = Math.floor(sampleY * height);

  for (let dy = 0; dy < radius; dy++) {
    for (let dx = 0; dx < radius; dx++) {
      const sx = Math.min(texX + dx, width - 1);
      const sy = Math.min(texY + dy, height - 1);
      const sampleDepth = depths[sy * width + sx];

      if (depthValue < sampleDepth + _filterConfig.softness) {
        shadowSum += 1;
      }
    }
  }

  return shadowSum / totalSamples;
}

/**
 * Naive nearest-neighbor shadow sampling.
 */
function sampleShadowNaive(
  depths: Float32Array,
  width: number,
  height: number,
  sampleX: number,
  sampleY: number,
  depthValue: number,
): number {
  const texX = Math.max(0, Math.min(Math.floor(sampleX * width), width - 1));
  const texY = Math.max(0, Math.min(Math.floor(sampleY * height), height - 1));
  const sampleDepth = depths[texY * width + texX];
  return depthValue < sampleDepth ? 1.0 : 0.0;
}

/**
 * Filter a shadow map by applying a blur pass.
 * @param source - Source depth buffer.
 * @param width - Width.
 * @param height - Height.
 * @returns Blurred depth buffer.
 */
export function filterShadowMap(
  source: Float32Array,
  width: number,
  height: number,
): Float32Array {
  const result = new Float32Array(source.length);
  const blurRadius = _filterConfig.radius;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let count = 0;

      for (let dy = -blurRadius; dy <= blurRadius; dy++) {
        for (let dx = -blurRadius; dx <= blurRadius; dx++) {
          const nx = Math.max(0, Math.min(x + dx, width - 1));
          const ny = Math.max(0, Math.min(y + dy, height - 1));
          sum += source[ny * width + nx];
          count++;
        }
      }

      result[y * width + x] = sum / count;
    }
  }

  return result;
}

/**
 * Get the current filter configuration.
 */
export function getFilterConfig(): ShadowFilterConfig {
  return { ..._filterConfig };
}
