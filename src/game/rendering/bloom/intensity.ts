// GAME-RENDERING-BLOOM-R001 — Bloom intensity
// Set the bloom intensity level for post-processing.

/** Bloom intensity value. 0 = no bloom, 1 = max bloom. */
export interface BloomIntensityConfig {
  intensity: number;
  minIntensity: number;
  maxIntensity: number;
}

const DEFAULT_INTENSITY: BloomIntensityConfig = {
  intensity: 0.5,
  minIntensity: 0,
  maxIntensity: 2.0,
};

/** Current bloom intensity configuration. */
const _config: BloomIntensityConfig = { ...DEFAULT_INTENSITY };

/**
 * Set the bloom intensity.
 * @param value - Intensity between 0 and max.
 */
export function setBloomIntensity(value: number): void {
  _config.intensity = clamp(value, _config.minIntensity, _config.maxIntensity);
}

/** Get the current bloom intensity. */
export function getBloomIntensity(): number {
  return _config.intensity;
}

/**
 * Set the intensity range.
 * @param min - Minimum intensity.
 * @param max - Maximum intensity.
 */
export function setBloomIntensityRange(min: number, max: number): void {
  _config.minIntensity = min;
  _config.maxIntensity = max;
  _config.intensity = clamp(_config.intensity, min, max);
}

/** Get the full intensity configuration. */
export function getBloomIntensityConfig(): BloomIntensityConfig {
  return { ..._config };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
