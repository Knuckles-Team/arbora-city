// Render minimap on the HUD
// GAME-HUD-MINIMAP-R001

import { MinimapState, Vector2, Color } from '../types.ts';
import { drawEntityIcon } from './icons.ts';

export interface MinimapRenderOptions {
  canvasSize: { width: number; height: number };
  backgroundColor: Color;
  gridColor: Color;
  border?: Color;
}

/**
 * Render the minimap on the HUD.
 * The game renders the minimap on the HUD.
 */
export function renderMinimap(
  state: MinimapState,
  options: MinimapRenderOptions,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return canvas;
  }

  canvas.width = options.canvasSize.width;
  canvas.height = options.canvasSize.height;

  // Background
  ctx.fillStyle = `rgba(${options.backgroundColor.r}, ${options.backgroundColor.g}, ${options.backgroundColor.b}, ${options.backgroundColor.a})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw grid lines
  ctx.strokeStyle = `rgba(${options.gridColor.r}, ${options.gridColor.g}, ${options.gridColor.b}, ${options.gridColor.a})`;
  ctx.lineWidth = 0.5;

  const gridSize = 20;
  for (let x = 0; x < canvas.width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Draw entities
  for (const entity of state.entities) {
    if (!entity.visible) continue;
    drawEntityIcon(ctx, entity, state.zoom);
  }

  return canvas;
}

/**
 * Initialize minimap state.
 */
export function createMinimapState(): MinimapState {
  return {
    visible: true,
    zoom: 1.0,
    rotation: 0,
    northUp: false,
    entities: [],
    canvasSize: { x: 0, y: 0, width: 200, height: 200 },
  };
}
