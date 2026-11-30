// GAME-ENVIRONMENT-FOG-R004 — Fog color setting

import { Color3 } from '../types.ts';
import { getFogTypeController } from './type.ts';

/**
 * Set the fog color.
 * @param color - The RGB(A) color for fog
 */
export function setFogColor(color: Color3): void {
  const controller = getFogTypeController();
  const config = controller.getConfig();

  config.color = {
    r: Math.max(0, Math.min(1, color.r)),
    g: Math.max(0, Math.min(1, color.g)),
    b: Math.max(0, Math.min(1, color.b)),
    a: color.a ?? 1.0,
  };
}

/**
 * Get the current fog color.
 */
export function getFogColor(): Color3 {
  return getFogTypeController().getConfig().color;
}

/**
 * Set fog to a common preset.
 */
export function setFogPreset(preset: 'default' | 'warm' | 'cool' | 'dark'): void {
  switch (preset) {
    case 'default':
      setFogColor({ r: 0.8, g: 0.8, b: 0.8 });
      break;
    case 'warm':
      setFogColor({ r: 0.95, g: 0.85, b: 0.7 });
      break;
    case 'cool':
      setFogColor({ r: 0.7, g: 0.75, b: 0.9 });
      break;
    case 'dark':
      setFogColor({ r: 0.3, g: 0.3, b: 0.35 });
      break;
  }
}
