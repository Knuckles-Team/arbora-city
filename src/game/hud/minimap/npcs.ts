// Draw NPC icons on the minimap
// GAME-HUD-MINIMAP-R003

import { type MinimapEntity, type Vector2, type EntityType } from '../types';

/**
 * Draw NPC icons on the minimap based on entity type.
 * The game draws NPC icons on the minimap.
 */
export function drawNpcIcon(
  ctx: CanvasRenderingContext2D,
  entity: MinimapEntity,
  zoom: number,
): void {
  if (entity.type !== 'npc') return;

  const screenX = (entity.position.x / zoom) + (100 / zoom);
  const screenY = (entity.position.y / zoom) + (100 / zoom);
  const size = Math.max(3, 6 / zoom);

  ctx.fillStyle = '#ff6600';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;

  // Draw circle for NPC
  ctx.beginPath();
  ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/**
 * Create an NPC minimap entity.
 */
export function createNpcEntity(
  id: string,
  position: Vector2,
  type: EntityType = 'npc',
): MinimapEntity {
  return {
    id,
    type,
    position,
    heading: 0,
    visible: true,
  };
}

/**
 * Batch draw multiple NPC entities.
 */
export function drawNpcEntities(
  ctx: CanvasRenderingContext2D,
  entities: MinimapEntity[],
  zoom: number,
): void {
  for (const entity of entities) {
    if (entity.type === 'npc' || entity.type === 'vehicle' || entity.type === 'unknown') {
      drawNpcIcon(ctx, entity, zoom);
    }
  }
}
