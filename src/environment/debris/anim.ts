// GAME-ENVIRONMENT-DEBRIS-R003 — Debris animation

import { DebrisInstance } from '../types.ts';
import { getDebrisPlacer } from './place.ts';

/**
 * Update the animation state for all debris instances.
 * Debris that is wind-affected and animated will flutter.
 */
export function updateDebrisAnimation(
  debris: DebrisInstance,
  deltaTime: number,
  windStrength: number
): DebrisInstance {
  if (!debris.animated) return debris;

  // Increment animation phase based on delta time and wind
  const phaseSpeed = windStrength > 0.1 ? windStrength * 2 : 0.5;
  debris.phaseOffset += deltaTime * phaseSpeed;

  // Wrap phase to [0, 2π]
  if (debris.phaseOffset > Math.PI * 2) {
    debris.phaseOffset -= Math.PI * 2;
  }

  // Rotate slightly based on animation phase (flutter effect)
  debris.rotationY += Math.sin(debris.phaseOffset) * deltaTime * windStrength;

  return debris;
}

/**
 * Update all debris instances in the placer.
 * Returns the updated instances.
 */
export function animateAllDebris(deltaTime: number, windStrength: number): DebrisInstance[] {
  const placer = getDebrisPlacer();
  const instances = placer.getInstances();

  for (let i = 0; i < instances.length; i++) {
    const instance = instances[i];
    // Enable animation for wind-affected types
    if (instance.type === 'leaves' || instance.type === 'papers' || instance.type === 'petals') {
      instance.animated = true;
      updateDebrisAnimation(instance, deltaTime, windStrength);
    }
  }

  return Array.from(instances);
}

/**
 * Calculate the visual offset for a debris instance based on its animation phase.
 * Returns the offset vector for rendering.
 */
export function getDebrisVisualOffset(debris: DebrisInstance): { offsetX: number; offsetY: number } {
  if (!debris.animated) {
    return { offsetX: 0, offsetY: 0 };
  }

  // Flutter: small sinusoidal offset
  const flutterX = Math.sin(debris.phaseOffset) * 0.05 * debris.scale;
  const flutterY = Math.sin(debris.phaseOffset * 1.5) * 0.03 * debris.scale;

  return { offsetX: flutterX, offsetY: flutterY };
}
