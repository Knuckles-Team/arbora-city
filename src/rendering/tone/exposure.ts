// GAME-RENDERING-TONE-R002 — Exposure adjustment
// spec: GAME-RENDERING-TONE-R002

/** Exposure configuration. */
export interface ExposureConfig {
  /** Exposure value in EV (exposure value). */
  ev: number;
  /** Minimum exposure. */
  min: number;
  /** Maximum exposure. */
  max: number;
  /** Auto-exposure target brightness. */
  targetBrightness?: number;
}

const DEFAULT_CONFIG: ExposureConfig = {
  ev: 1.0,
  min: 0.01,
  max: 10.0,
  targetBrightness: 0.18,
};

/** Reset state for testing. */
export function resetExposureStore(): void {
  _config = { ...DEFAULT_CONFIG };
}

let _config: ExposureConfig = { ...DEFAULT_CONFIG };

/**
 * Adjust the exposure value.
 * @param ev - Exposure value (EV). 0 = dark, 1.0 = normal, 2.0+ = bright.
 */
export function adjustExposure(ev: number): void {
  _config.ev = clamp(ev, _config.min, _config.max);
}

/**
 * Get the current exposure value.
 */
export function getExposure(): number {
  return _config.ev;
}

/**
 * Apply exposure adjustment to a linear color value.
 * @param value - Linear color component.
 * @returns Exposed color component.
 */
export function applyExposure(value: number): number {
  // Exposure: multiply by 2^EV
  return value * Math.pow(2, _config.ev);
}

/**
 * Apply exposure to an entire linear buffer.
 * @param buffer - Linear RGB buffer.
 * @returns Exposed buffer (0-255).
 */
export function applyExposureToBuffer(buffer: Float32Array): Uint8Array {
  const output = new Uint8Array(buffer.length);
  for (let i = 0; i < buffer.length; i += 4) {
    output[i] = clamp(Math.round(buffer[i] * 255), 0, 255);
    output[i + 1] = clamp(Math.round(buffer[i + 1] * 255), 0, 255);
    output[i + 2] = clamp(Math.round(buffer[i + 2] * 255), 0, 255);
    output[i + 3] = Math.round(buffer[i + 3] * 255);
  }
  return output;
}

/**
 * Compute average luminance of a buffer (for auto-exposure).
 * @param buffer - RGBA buffer (0-255).
 * @returns Average luminance.
 */
export function computeAverageLuminance(buffer: Uint8Array): number {
  let sum = 0;
  const count = buffer.length / 4;

  for (let i = 0; i < buffer.length; i += 4) {
    sum += 0.299 * buffer[i] + 0.587 * buffer[i + 1] + 0.114 * buffer[i + 2];
  }

  return (sum / count) / 255;
}

/**
 * Set the auto-exposure target brightness.
 * @param brightness - Target luminance (0-1).
 */
export function setTargetBrightness(brightness: number): void {
  _config.targetBrightness = clamp(brightness, 0, 1);
}

/**
 * Get the full exposure config.
 */
export function getExposureConfig(): ExposureConfig {
  return { ..._config };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
