// GAME-RENDERING-TONE-R001 — Tone mapping type selection
// spec: GAME-RENDERING-TONE-R001

/** Tone mapping algorithm type. */
export const ToneMappingType = {
  /** Reinhard (simple, slightly desaturated). */
  Reinhard: 0,
  /** ACES (filmic, wide dynamic range). */
  ACES: 1,
  /** Linear (no mapping, clamps). */
  Linear: 2,
  /** Hable (filmic, preserves highlights). */
  Hable: 3,
} as const;
export type ToneMappingType = (typeof ToneMappingType)[keyof typeof ToneMappingType];

/** Tone mapping configuration. */
export interface ToneMappingConfig {
  /** Algorithm type. */
  type: ToneMappingType;
  /** Exposure value (EV). */
  exposure: number;
  /** Contrast adjustment. */
  contrast: number;
}

const DEFAULT_CONFIG: ToneMappingConfig = {
  type: ToneMappingType.ACES,
  exposure: 1.0,
  contrast: 1.0,
};

const _config: ToneMappingConfig = { ...DEFAULT_CONFIG };

/**
 * Select the tone mapping algorithm.
 * @param type - Tone mapping type.
 */
export function selectToneMappingType(type: ToneMappingType): void {
  _config.type = type;
}

/**
 * Get the current tone mapping type.
 */
export function getToneMappingType(): ToneMappingType {
  return _config.type;
}

/**
 * Apply the selected tone mapping to a linear color value.
 * @param value - Linear color component (0+).
 * @returns Mapped value (0-1).
 */
export function applyToneMapping(value: number): number {
  switch (_config.type) {
    case ToneMappingType.Reinhard:
      return reinhard(value);
    case ToneMappingType.ACES:
      return aces(value);
    case ToneMappingType.Hable:
      return hable(value);
    case ToneMappingType.Linear:
    default:
      return clamp(value, 0, 1);
  }
}

/**
 * Apply tone mapping to an entire linear RGBA buffer.
 * @param buffer - Linear RGBA buffer (float-like values scaled).
 * @returns Mapped buffer (0-255).
 */
export function applyToneMappingToBuffer(buffer: Float32Array): Uint8Array {
  const output = new Uint8Array(buffer.length);
  for (let i = 0; i < buffer.length; i += 4) {
    output[i] = clamp(Math.round(applyToneMapping(buffer[i]) * 255), 0, 255);
    output[i + 1] = clamp(Math.round(applyToneMapping(buffer[i + 1]) * 255), 0, 255);
    output[i + 2] = clamp(Math.round(applyToneMapping(buffer[i + 2]) * 255), 0, 255);
    output[i + 3] = Math.round(buffer[i + 3] * 255);
  }
  return output;
}

// --- Tone mapping curves ---

function reinhard(value: number): number {
  return value / (1 + value);
}

function aces(value: number): number {
  const a = 2.51;
  const b = 0.03;
  const c = 2.43;
  const d = 0.59;
  const e = 0.14;
  return clamp((value * (a * value + b)) / (value * (c * value + d) + e), 0, 1);
}

function hable(value: number): number {
  const A = 0.15;
  const B = 0.50;
  const C = 0.10;
  const D = 0.20;
  const E = 0.02;
  const F = 0.30;
  const W = 11.2;

  const exposed = value * (A + B * value);
  const whiteScale = 1.0 / ((W * (A * W + C * W + E)) / (W * (A * W + B * W + D) + E) - F);
  const mapped = (exposed * (C * value + D) + E) / (exposed * (A * value + B) + D) - F;

  return clamp(mapped * whiteScale, 0, 1);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Get the full tone mapping config.
 */
export function getToneMappingConfig(): ToneMappingConfig {
  return { ..._config };
}
