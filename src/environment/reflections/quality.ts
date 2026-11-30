// GAME-ENVIRONMENT-REFLECTIONS-R002 — Reflection quality setting

import { getReflectionTypeController } from './type.ts';

/**
 * Set the reflection quality level.
 * @param quality - Quality from 0 (lowest) to 1 (highest)
 */
export function setReflectionQuality(quality: number): boolean {
  const controller = getReflectionTypeController();
  const config = controller.getConfig();

  if (quality < 0 || quality > 1) return false;

  config.quality = Math.round(quality * 10) / 10;

  // Map quality to resolution
  switch (config.quality) {
    case 0: config.resolution = 128; break;
    case 1: config.resolution = 256; break;
    case 2: config.resolution = 512; break;
    case 3: config.resolution = 512; break;
    case 4: config.resolution = 1024; break;
    default: config.resolution = 256; break;
  }

  return true;
}

/**
 * Get the current reflection quality.
 */
export function getReflectionQuality(): number {
  return getReflectionTypeController().getConfig().quality;
}
