// Render health bar on the HUD
// GAME-HUD-HEALTH-R001

import { type HealthBarState, type Color } from '../types';

export interface HealthBarRenderOptions {
  position: { x: number; y: number };
  size: { width: number; height: number };
  color: Color;
  visible: boolean;
}

/**
 * Render the health bar based on the current state.
 * The game renders the health bar on the HUD.
 */
export function renderHealthBar(
  state: HealthBarState,
  options: HealthBarRenderOptions,
): { canvas: HTMLCanvasElement; dataUrl?: string } {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx || !options.visible) {
    return { canvas };
  }

  canvas.width = options.size.width;
  canvas.height = options.size.height;

  const fillRatio = state.current / state.maximum;

  // Background
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Health fill bar
  const fillColor = options.color;
  ctx.fillStyle = `rgba(${fillColor.r}, ${fillColor.g}, ${fillColor.b}, ${fillColor.a})`;
  ctx.fillRect(0, 0, canvas.width * fillRatio, canvas.height);

  // Border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, canvas.width, canvas.height);

  return { canvas };
}

/**
 * Compute the health bar color from the current percentage.
 */
export function getHealthBarColor(healthPercentage: number): Color {
  if (healthPercentage > 0.6) {
    return { r: 34, g: 255, b: 34, a: 1.0 };
  }
  if (healthPercentage > 0.3) {
    return { r: 255, g: 200, b: 34, a: 1.0 };
  }
  return { r: 255, g: 34, b: 34, a: 1.0 };
}
