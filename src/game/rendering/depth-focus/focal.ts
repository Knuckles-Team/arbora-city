// GAME-RENDERING-DOF-R001 — Focal distance
// Set the focal distance for depth of field.

/** Depth of field focal configuration. */
export interface DOFFocalConfig {
  /** Focal distance in world units. */
  focalDistance: number;
  /** Minimum focal distance. */
  minFocalDistance: number;
  /** Maximum focal distance. */
  maxFocalDistance: number;
}

const DEFAULT_FOCAL: DOFFocalConfig = {
  focalDistance: 10.0,
  minFocalDistance: 0.1,
  maxFocalDistance: 200.0,
};

const _config: DOFFocalConfig = { ...DEFAULT_FOCAL };

/**
 * Set the focal distance for DOF.
 * @param distance - Focal distance in world units.
 */
export function setDOFFocalDistance(distance: number): void {
  _config.focalDistance = clamp(distance, _config.minFocalDistance, _config.maxFocalDistance);
}

/** Get the current focal distance. */
export function getDOFFocalDistance(): number {
  return _config.focalDistance;
}

/**
 * Set the focal distance range.
 * @param min - Minimum distance.
 * @param max - Maximum distance.
 */
export function setDOFFocalRange(min: number, max: number): void {
  _config.minFocalDistance = min;
  _config.maxFocalDistance = max;
  _config.focalDistance = clamp(_config.focalDistance, min, max);
}

/** Get the full configuration. */
export function getDOFFocalConfig(): DOFFocalConfig {
  return { ..._config };
}

/**
 * Compute the DOF blur factor for an object at the given distance.
 * @param distance - Object distance from camera.
 * @returns Blur factor (0 = in focus, 1 = fully blurred).
 */
export function computeBlurFactor(distance: number): number {
  const diff = Math.abs(distance - _config.focalDistance);
  const range = _config.maxFocalDistance - _config.minFocalDistance;
  if (diff === 0) return 0;
  return Math.min(1, diff / (range * 0.5));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
