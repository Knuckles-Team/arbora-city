// GAME-RENDERING-SHADOWS-R002 — Shadow cascades
// spec: GAME-RENDERING-SHADOWS-R002

/** Cascade configuration for distance-based shadow quality. */
export interface ShadowCascadeConfig {
  /** Number of cascades (1-4). */
  count: number;
  /** Split factor for each cascade boundary (0-1). */
  splits: number[];
  /** Maximum shadow map resolution. */
  maxResolution: number;
  /** Far plane distance. */
  farPlane: number;
}

const DEFAULT_CONFIG: ShadowCascadeConfig = {
  count: 4,
  splits: [0.05, 0.15, 0.35, 0.65],
  maxResolution: 2048,
  farPlane: 1000.0,
};

const _config: ShadowCascadeConfig = { ...DEFAULT_CONFIG };

/** Per-cascade split distance. */
export interface CascadeSplit {
  /** Cascade index (0-based). */
  index: number;
  /** Distance from camera at which this cascade starts. */
  start: number;
  /** Distance at which this cascade ends. */
  end: number;
  /** Resolution for this cascade. */
  resolution: number;
}

/**
 * Set the number of shadow cascades.
 * @param count - Number of cascades (1 to 4).
 */
export function setShadowCascadeCount(count: number): void {
  _config.count = Math.max(1, Math.min(4, Math.round(count)));
  _config.splits = generateDefaultSplits(_config.count);
}

/**
 * Set custom cascade split distances.
 * @param splits - Split distances between 0 and 1.
 */
export function setShadowCascadeSplits(splits: number[]): void {
  if (splits.length < 1) return;
  _config.splits = splits.map((s) => clamp(s, 0, 1));
  _config.count = _config.splits.length + 1;
}

/**
 * Calculate cascade splits for a camera view.
 * @param cameraNear - Near plane distance.
 * @param cameraFar - Far plane distance.
 * @returns Array of cascade split configurations.
 */
export function calculateCascadeSplits(
  cameraNear: number,
  cameraFar: number,
): CascadeSplit[] {
  const splits: CascadeSplit[] = [];
  const maxRes = _config.maxResolution;

  for (let i = 0; i < _config.count; i++) {
    const splitRatio = i < _config.splits.length
      ? _config.splits[i]
      : 1.0;
    const nextSplit = i + 1 < _config.splits.length
      ? _config.splits[i + 1]
      : 1.0;

    const start = cameraNear + (cameraFar - cameraNear) * splitRatio;
    const end = cameraNear + (cameraFar - cameraNear) * nextSplit;
    const resolution = Math.round(maxRes / Math.pow(2, i));

    splits.push({
      index: i,
      start,
      end,
      resolution: Math.max(256, resolution),
    });
  }

  return splits;
}

/**
 * Generate default exponential splits for the given count.
 */
function generateDefaultSplits(count: number): number[] {
  const splits: number[] = [];
  const logBase = Math.log(2.0 + count);
  for (let i = 1; i < count; i++) {
    const split = (Math.exp(i * logBase / count) - 1) / (2 + count - 1);
    splits.push(clamp(split, 0.01, 0.99));
  }
  return splits;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Get the current cascade configuration.
 */
export function getCascadeConfig(): ShadowCascadeConfig {
  return { ..._config };
}

/**
 * Set the cascade far plane distance.
 * @param distance - Far plane distance.
 */
export function setCascadeFarPlane(distance: number): void {
  _config.farPlane = Math.max(distance, 10.0);
}
