// GAME-RENDERING-POSTPIPELINE-R004 — Pipeline rendering
// spec: GAME-RENDERING-POSTPIPELINE-R004

import { getSortedEffects } from './order.js';
import { getAllEffectConfigs, getPipelineConfig } from './configure.js';

/** Pipeline render result. */
export interface PipelineRenderResult {
  /** Final pixel buffer. */
  buffer: Uint8Array;
  /** Effects that were actually rendered. */
  renderedEffects: string[];
  /** Total render time in ms. */
  elapsedMs: number;
  /** Number of render passes performed. */
  passCount: number;
}

/** Effect render function signature. */
export type EffectRenderer = (
  buffer: Uint8Array,
  intensity: number,
  params: Record<string, number>,
) => Uint8Array;

/** Registered effect renderer. */
export interface RegisteredEffect {
  /** Effect name. */
  name: string;
  /** Render function. */
  render: EffectRenderer;
}

/** Reset state for testing. */
export function resetPipelineStore(): void {
  _registeredEffects.clear();
}

const _registeredEffects: Map<string, RegisteredEffect> = new Map();

/**
 * Register an effect renderer.
 * @param effect - Effect registration.
 */
export function registerEffectRenderer(effect: RegisteredEffect): void {
  _registeredEffects.set(effect.name, effect);
}

/**
 * Render the full post-processing pipeline.
 * Processes the source buffer through each enabled effect in order.
 * @param source - Source RGBA buffer.
 * @param width - Render width.
 * @param height - Render height.
 * @param previous - Previous frame buffer (for effects like motion blur).
 * @returns Render result.
 */
export function renderPipeline(
  source: Uint8Array,
  width: number,
  height: number,
  previous?: Uint8Array,
): PipelineRenderResult {
  const config = getPipelineConfig();
  if (!config.effects.length) {
    return {
      buffer: new Uint8Array(source),
      renderedEffects: [],
      elapsedMs: 0,
      passCount: 0,
    };
  }

  const sortedEffects = getSortedEffects(
    config.effects.map((e) => ({ name: e.name, priority: 0 })),
  );

  const startTime = performance.now?.() ?? 0;
  let buffer = new Uint8Array(source);
  const renderedEffects: string[] = [];
  let passCount = 0;

  for (const ordered of sortedEffects) {
    const effectConfig = config.effects.find((e) => e.name === ordered.name);
    if (!effectConfig || !effectConfig.enabled) continue;

    const renderer = _registeredEffects.get(ordered.name);
    if (!renderer) continue;

    buffer = renderer.render(buffer, effectConfig.intensity, effectConfig.params);
    renderedEffects.push(ordered.name);
    passCount++;
  }

  const elapsedMs = (performance.now?.() ?? 0) - startTime;

  return {
    buffer,
    renderedEffects,
    elapsedMs,
    passCount,
  };
}

/**
 * Get the number of registered effect renderers.
 */
export function getRegisteredEffectCount(): number {
  return _registeredEffects.size;
}

/**
 * Get the list of registered effect names.
 */
export function getRegisteredEffectNames(): string[] {
  return Array.from(_registeredEffects.keys());
}

/**
 * Remove a registered effect renderer.
 * @param name - Effect name.
 * @returns True if removed.
 */
export function unregisterEffect(name: string): boolean {
  return _registeredEffects.delete(name);
}
