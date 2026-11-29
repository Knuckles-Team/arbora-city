// GAME-RENDERING-BLOOM-R002 — Bloom threshold
// Set the threshold for bloom activation.

/** Bloom threshold configuration. */
export interface BloomThresholdConfig {
  /** Pixels with luminance above this threshold produce bloom. */
  threshold: number;
  /** Minimum luminance for any bloom contribution. */
  softThreshold: number;
  /** Exponent for smooth transition between non-bloom and bloom. */
  smoothness: number;
}

const DEFAULT_THRESHOLD: BloomThresholdConfig = {
  threshold: 0.8,
  softThreshold: 0.5,
  smoothness: 0.4,
};

const _config: BloomThresholdConfig = { ...DEFAULT_THRESHOLD };

/**
 * Set the bloom activation threshold.
 * @param value - Luminance threshold (0.0 to 1.0).
 * @param smoothness - Optional smoothness factor.
 */
export function setBloomThreshold(value: number, smoothness: number = 0.4): void {
  _config.threshold = clamp(value, 0.0, 1.0);
  _config.smoothness = clamp(smoothness, 0.0, 1.0);
}

/** Set the soft threshold for gradual bloom onset. */
export function setSoftThreshold(value: number): void {
  _config.softThreshold = clamp(value, 0.0, _config.threshold);
}

/** Get the current threshold configuration. */
export function getBloomThreshold(): BloomThresholdConfig {
  return { ..._config };
}

/**
 * Evaluate the bloom factor for a given luminance value.
 * Returns a value between 0 (no bloom) and 1 (full bloom).
 * @param luminance - The pixel luminance (0.0 to 1.0).
 * @returns Bloom factor.
 */
export function evaluateBloom(luminance: number): number {
  if (luminance < _config.softThreshold) return 0;
  if (luminance >= _config.threshold) return 1;
  const range = _config.threshold - _config.softThreshold;
  if (range === 0) return 0;
  return Math.pow((luminance - _config.softThreshold) / range, _config.smoothness);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
