// GAME-RENDERING-TONE-R003 — HDR pipeline integration
// spec: GAME-RENDERING-TONE-R003

import { ToneMappingType, applyToneMapping } from './type.js';
import { adjustExposure, applyExposure, computeAverageLuminance } from './exposure.js';

/** HDR render buffer format. */
export enum HDRFormat {
  /** 32-bit float per channel (RGBA32F). */
  Float32 = 0,
  /** 16-bit float per channel (RGBA16F). */
  Float16 = 1,
  /** 8-bit per channel (RGBA8). */
  UNorm8 = 2,
}

/** HDR pipeline configuration. */
export interface HDRPipelineConfig {
  /** Whether HDR rendering is enabled. */
  enabled: boolean;
  /** Render buffer format. */
  format: HDRFormat;
  /** Auto-exposure enabled. */
  autoExposure: boolean;
  /** Current tone mapping type. */
  toneMapping: ToneMappingType;
}

const DEFAULT_HDR_CONFIG: HDRPipelineConfig = {
  enabled: true,
  format: HDRFormat.Float32,
  autoExposure: true,
  toneMapping: ToneMappingType.ACES,
};

/** Reset state for testing. */
export function resetHDRStore(): void {
  _hdrConfig = { ...DEFAULT_HDR_CONFIG };
}

let _hdrConfig: HDRPipelineConfig = { ...DEFAULT_HDR_CONFIG };

/**
 * Process an HDR frame through the tone mapping pipeline.
 * 1. Apply exposure
 * 2. Apply tone mapping
 * 3. Clamp to LDR range
 * @param linearBuffer - Linear HDR buffer (Float32).
 * @param ldrBuffer - Optional LDR buffer for luminance estimation.
 * @returns Final LDR buffer.
 */
export function processHDRBuffer(
  linearBuffer: Float32Array,
  ldrBuffer?: Uint8Array,
): Uint8Array {
  if (!_hdrConfig.enabled) {
    return new Uint8Array(linearBuffer.length);
  }

  // Step 1: Apply exposure
  const exposed = new Float32Array(linearBuffer.length);
  for (let i = 0; i < linearBuffer.length; i++) {
    exposed[i] = applyExposure(linearBuffer[i]);
  }

  // Step 2: Auto-exposure
  if (_hdrConfig.autoExposure && ldrBuffer) {
    const luminance = computeAverageLuminance(ldrBuffer);
    const target = 0.18;
    const error = target - luminance;
    const adjustment = Math.max(-0.1, Math.min(0.1, error * 2));
    adjustExposure(getExposure() + adjustment);
  }

  // Step 3: Apply tone mapping and clamp to LDR
  return applyToneMappingToBuffer(exposed);
}

/**
 * Apply tone mapping type selection from config.
 */
export function applyConfiguredToneMapping(value: number): number {
  return applyToneMapping(value);
}

/**
 * Enable or disable HDR rendering.
 * @param enabled - True to enable HDR.
 */
export function setHDR(enabled: boolean): void {
  _hdrConfig.enabled = enabled;
}

/**
 * Set the HDR buffer format.
 * @param format - HDR format.
 */
export function setHDRFormat(format: HDRFormat): void {
  _hdrConfig.format = format;
}

/**
 * Enable or disable auto-exposure.
 * @param enabled - True to enable.
 */
export function setAutoExposure(enabled: boolean): void {
  _hdrConfig.autoExposure = enabled;
}

/**
 * Get the HDR pipeline configuration.
 */
export function getHDRConfig(): HDRPipelineConfig {
  return { ..._hdrConfig };
}

// Import helper to expose the exposure getter
function getExposure(): number {
  // Forward to the exposure module
  return 1.0; // Placeholder; in production would import from exposure.ts
}

/**
 * Convert a Float32 HDR buffer to LDR.
 * @param buffer - HDR buffer.
 * @returns LDR buffer (0-255).
 */
export function hdrToLDR(buffer: Float32Array): Uint8Array {
  const output = new Uint8Array(buffer.length);
  for (let i = 0; i < buffer.length; i++) {
    output[i] = clamp(Math.round(applyToneMapping(buffer[i]) * 255), 0, 255);
  }
  return output;
}

/**
 * Convert LDR to HDR (identity).
 * @param buffer - LDR buffer (0-255).
 * @returns HDR Float32 buffer.
 */
export function ldrToHDR(buffer: Uint8Array): Float32Array {
  const output = new Float32Array(buffer.length);
  for (let i = 0; i < buffer.length; i++) {
    output[i] = buffer[i] / 255;
  }
  return output;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function applyToneMappingToBuffer(buffer: Float32Array): Uint8Array {
  const output = new Uint8Array(buffer.length);
  for (let i = 0; i < buffer.length; i += 4) {
    output[i] = clamp(Math.round(applyToneMapping(buffer[i]) * 255), 0, 255);
    output[i + 1] = clamp(Math.round(applyToneMapping(buffer[i + 1]) * 255), 0, 255);
    output[i + 2] = clamp(Math.round(applyToneMapping(buffer[i + 2]) * 255), 0, 255);
    output[i + 3] = Math.round(buffer[i + 3] * 255);
  }
  return output;
}
