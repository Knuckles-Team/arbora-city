// Draw player icon on the minimap
// GAME-HUD-MINIMAP-R002

import { type MinimapEntity, type Vector2, type Color } from '../types';

export interface PlayerIconOptions {
  position: Vector2;
  heading: number;
  size: number;
  color: Color;
}

/**
 * Draw the player icon on the minimap.
 * The game draws the player icon on the minimap.
 */
export function drawPlayerIcon(
  ctx: CanvasRenderingContext2D,
  entity: MinimapEntity,
  zoom: number,
): void {
  if (entity.type !== 'player') return;

  const screenX = (entity.position.x / zoom) + (100 / zoom);
  const screenY = (entity.position.y / zoom) + (100 / zoom);
  const size = Math.max(4, 8 / zoom);

  // Draw player arrow (triangle)
  ctx.save();
  ctx.translate(screenX, screenY);
  ctx.rotate(entity.heading);

  ctx.fillStyle = '#00ff00';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.lineTo(-size * 0.5, -size * 0.5);
  ctx.lineTo(-size * 0.5, size * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Create a player minimap entity.
 */
export function createPlayerEntity(
  id: string,
  position: Vector2,
  heading: number,
): MinimapEntity {
  return {
    id,
    type: 'player',
    position,
    heading,
    visible: true,
  };
}
