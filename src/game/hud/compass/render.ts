// Render the compass on the HUD
// GAME-HUD-COMPASS-R001

import { type CompassState, type Color } from '../types';

export interface CompassRenderOptions {
  width: number;
  height: number;
  backgroundColor: Color;
  textColor: Color;
  borderColor: Color;
}

/**
 * Render the compass on the HUD.
 * The game renders the compass on the HUD.
 */
export function renderCompass(
  state: CompassState,
  options: CompassRenderOptions,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return canvas;
  }

  canvas.width = options.width;
  canvas.height = options.height;

  // Background
  ctx.fillStyle = `rgba(${options.backgroundColor.r}, ${options.backgroundColor.g}, ${options.backgroundColor.b}, ${options.backgroundColor.a})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border
  ctx.strokeStyle = `rgba(${options.borderColor.r}, ${options.borderColor.g}, ${options.borderColor.b}, ${options.borderColor.a})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, canvas.width, canvas.height);

  // Draw compass arc
  drawCompassArc(ctx, state, options);

  return canvas;
}

/**
 * Initialize compass state.
 */
export function createCompassState(): CompassState {
  return {
    visible: true,
    heading: 0,
    objectiveMarker: null,
    directions: [
      { label: 'N', angle: 0, visible: true },
      { label: 'S', angle: 180, visible: true },
      { label: 'E', angle: 90, visible: true },
      { label: 'W', angle: 270, visible: true },
    ],
  };
}

/**
 * Draw the compass arc on canvas.
 */
function drawCompassArc(
  ctx: CanvasRenderingContext2D,
  state: CompassState,
  options: CompassRenderOptions,
): void {
  const centerX = options.width / 2;
  const centerY = options.height / 2;
  const radius = Math.min(centerX, centerY) - 5;

  // Draw arc
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(${options.textColor.r}, ${options.textColor.g}, ${options.textColor.b}, ${options.textColor.a})`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Draw direction markers
  for (const dir of state.directions) {
    const rad = (dir.angle - state.heading) * (Math.PI / 180);
    const x = centerX + Math.sin(rad) * (radius - 10);
    const y = centerY - Math.cos(rad) * (radius - 10);

    ctx.fillStyle = `rgba(${options.textColor.r}, ${options.textColor.g}, ${options.textColor.b}, ${options.textColor.a})`;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dir.label, x, y);
  }
}
