// Render a crosshair on the screen
// GAME-HUD-CROSSHAIR-R001

import { type CrosshairState, type Vector2 } from '../types';

export interface CrosshairRenderOptions {
  position: Vector2;
  canvasWidth: number;
  canvasHeight: number;
}

/**
 * Render a crosshair on the screen.
 * The game renders a crosshair on the screen.
 */
export function renderCrosshair(
  state: CrosshairState,
  _options?: CrosshairRenderOptions,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx || !state.visible) {
    return canvas;
  }

  canvas.width = 40;
  canvas.height = 40;

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  const { gap = 4, size = 10 } = state;
  const color = state.color;

  ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
  ctx.lineWidth = 2;

  if (state.style === 'classic' || state.style === 'dynamic') {
    // Classic cross: four lines
    const halfGap = gap / 2;
    const halfSize = size / 2;

    // Top line
    ctx.beginPath();
    ctx.moveTo(cx, cy - halfGap - halfSize);
    ctx.lineTo(cx, cy - halfGap);
    ctx.stroke();

    // Bottom line
    ctx.beginPath();
    ctx.moveTo(cx, cy + halfGap);
    ctx.lineTo(cx, cy + halfGap + halfSize);
    ctx.stroke();

    // Left line
    ctx.beginPath();
    ctx.moveTo(cx - halfGap - halfSize, cy);
    ctx.lineTo(cx - halfGap, cy);
    ctx.stroke();

    // Right line
    ctx.beginPath();
    ctx.moveTo(cx + halfGap, cy);
    ctx.lineTo(cx + halfGap + halfSize, cy);
    ctx.stroke();
  } else if (state.style === 'dots') {
    // Dot cross: four dots
    const dotRadius = 2;
    const halfGap = gap / 2;
    const halfSize = size / 2;

    ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;

    ctx.beginPath();
    ctx.arc(cx, cy - halfGap - halfSize, dotRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy + halfGap + halfSize, dotRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx - halfGap - halfSize, cy, dotRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + halfGap + halfSize, cy, dotRadius, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.style === 'ring') {
    // Ring cross: circle at center
    ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Minimal cross: single dot
    ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

/**
 * Initialize crosshair state.
 */
export function createCrosshairState(): CrosshairState {
  return {
    visible: true,
    style: 'classic',
    gap: 4,
    size: 10,
    color: { r: 255, g: 255, b: 255, a: 1.0 },
    isWide: false,
  };
}
