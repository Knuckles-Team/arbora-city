// GAME-RENDERING-MOTIONBLUR-R001 — Motion blur intensity
// spec: GAME-RENDERING-MOTIONBLUR-R001

/** Motion blur intensity configuration. */
export interface MotionBlurIntensityConfig {
  /** Blur intensity (0 = none, 1 = maximum). */
  intensity: number;
  /** Minimum intensity. */
  minIntensity: number;
  /** Maximum intensity. */
  maxIntensity: number;
}

const DEFAULT_CONFIG: MotionBlurIntensityConfig = {
  intensity: 0.4,
  minIntensity: 0,
  maxIntensity: 1.0,
};

const _config: MotionBlurIntensityConfig = { ...DEFAULT_CONFIG };

/**
 * Set the motion blur intensity level.
 * @param value - Intensity from 0 to max.
 */
export function setMotionBlurIntensity(value: number): void {
  _config.intensity = clamp(value, _config.minIntensity, _config.maxIntensity);
}

/**
 * Get the current motion blur intensity.
 */
export function getMotionBlurIntensity(): number {
  return _config.intensity;
}

/**
 * Set the intensity range.
 * @param min - Minimum intensity.
 * @param max - Maximum intensity.
 */
export function setMotionBlurIntensityRange(min: number, max: number): void {
  _config.minIntensity = min;
  _config.maxIntensity = max;
  _config.intensity = clamp(_config.intensity, min, max);
}

/**
 * Get the full intensity configuration.
 */
export function getMotionBlurIntensityConfig(): MotionBlurIntensityConfig {
  return { ..._config };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
