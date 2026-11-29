// GAME-RENDERING-COLOR-R002 — Color intensity
// Adjust the intensity of color grading.

/** Color intensity configuration. */
export interface ColorIntensityConfig {
  /** Grading intensity (0 = original, 1 = full grade). */
  intensity: number;
  /** Minimum intensity. */
  minIntensity: number;
  /** Maximum intensity. */
  maxIntensity: number;
}

const DEFAULT_INTENSITY: ColorIntensityConfig = {
  intensity: 1.0,
  minIntensity: 0,
  maxIntensity: 2.0,
};

const _config: ColorIntensityConfig = { ...DEFAULT_INTENSITY };

/**
 * Set the color grading intensity.
 * @param value - Intensity from 0 to max.
 */
export function setColorIntensity(value: number): void {
  _config.intensity = clamp(value, _config.minIntensity, _config.maxIntensity);
}

/** Get the current color intensity. */
export function getColorIntensity(): number {
  return _config.intensity;
}

/**
 * Set the intensity range.
 * @param min - Minimum.
 * @param max - Maximum.
 */
export function setColorIntensityRange(min: number, max: number): void {
  _config.minIntensity = min;
  _config.maxIntensity = max;
  _config.intensity = clamp(_config.intensity, min, max);
}

/** Get the full configuration. */
export function getColorIntensityConfig(): ColorIntensityConfig {
  return { ..._config };
}

/**
 * Apply intensity blend between original and graded colors.
 * @param original - Original pixel RGB.
 * @param graded - Graded pixel RGB.
 * @returns Blended RGB.
 */
export function applyIntensityBlend(
  original: [number, number, number],
  graded: [number, number, number],
): [number, number, number] {
  const t = _config.intensity;
  return [
    clamp(Math.round(original[0] * (1 - t) + graded[0] * t), 0, 255),
    clamp(Math.round(original[1] * (1 - t) + graded[1] * t), 0, 255),
    clamp(Math.round(original[2] * (1 - t) + graded[2] * t), 0, 255),
  ];
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
