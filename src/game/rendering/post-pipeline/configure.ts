// GAME-RENDERING-POSTPIPELINE-R002 — Pipeline configuration
// spec: GAME-RENDERING-POSTPIPELINE-R002

import { type PostEffect } from './order.js';

/** Effect-specific configuration. */
export interface EffectConfig {
  /** Effect name. */
  name: PostEffect;
  /** Whether the effect is enabled. */
  enabled: boolean;
  /** Intensity (0-1). */
  intensity: number;
  /** Custom parameters. */
  params: Record<string, number>;
}

/** Full pipeline configuration. */
export interface PipelineConfig {
  /** Per-effect configurations. */
  effects: EffectConfig[];
  /** Maximum render passes. */
  maxPasses: number;
  /** Output resolution scale (0-1). */
  resolutionScale: number;
}

const DEFAULT_EFFECTS: EffectConfig[] = [
  { name: 'bloom', enabled: true, intensity: 0.5, params: {} },
  { name: 'motionBlur', enabled: true, intensity: 0.4, params: {} },
  { name: 'dof', enabled: false, intensity: 0.5, params: {} },
  { name: 'colorGrading', enabled: true, intensity: 0.3, params: {} },
  { name: 'vignette', enabled: true, intensity: 0.3, params: {} },
  { name: 'chromaticAberration', enabled: false, intensity: 0.2, params: {} },
  { name: 'tonemap', enabled: true, intensity: 0.5, params: {} },
  { name: 'aa', enabled: true, intensity: 0.5, params: {} },
];

const _config: PipelineConfig = {
  effects: DEFAULT_EFFECTS.map((e) => ({ ...e, params: { ...e.params } })),
  maxPasses: 8,
  resolutionScale: 1.0,
};

/**
 * Configure a specific effect in the pipeline.
 * @param name - Effect name.
 * @param enabled - Whether to enable it.
 * @param intensity - Intensity (0-1).
 * @param params - Additional parameters.
 */
export function configureEffect(
  name: PostEffect,
  options: { enabled?: boolean; intensity?: number; params?: Record<string, number> },
): boolean {
  const effect = _config.effects.find((e) => e.name === name);
  if (!effect) return false;

  if (options.enabled !== undefined) effect.enabled = options.enabled;
  if (options.intensity !== undefined) {
    effect.intensity = clamp(options.intensity, 0, 1);
  }
  if (options.params) {
    effect.params = { ...effect.params, ...options.params };
  }

  return true;
}

/**
 * Get the configuration for a specific effect.
 * @param name - Effect name.
 * @returns Effect config, or undefined.
 */
export function getEffectConfig(name: PostEffect): EffectConfig | undefined {
  return _config.effects.find((e) => e.name === name);
}

/**
 * Get all effect configurations.
 */
export function getAllEffectConfigs(): EffectConfig[] {
  return _config.effects.map((e) => ({ ...e, params: { ...e.params } }));
}

/**
 * Set the pipeline resolution scale.
 * @param scale - Scale factor (0.25 to 1.0).
 */
export function setPipelineResolution(scale: number): void {
  _config.resolutionScale = clamp(scale, 0.25, 1.0);
}

/**
 * Get the pipeline resolution scale.
 */
export function getPipelineResolution(): number {
  return _config.resolutionScale;
}

/**
 * Set maximum render passes.
 * @param max - Maximum passes (1-16).
 */
export function setMaxPasses(max: number): void {
  _config.maxPasses = Math.max(1, Math.min(16, max));
}

/**
 * Get the full pipeline config.
 */
export function getPipelineConfig(): PipelineConfig {
  return {
    ..._config,
    effects: _config.effects.map((e) => ({ ...e, params: { ...e.params } })),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
