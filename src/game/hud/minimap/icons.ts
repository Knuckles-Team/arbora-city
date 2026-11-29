// Draw entity icons on the minimap based on entity type
// GAME-HUD-MINIMAP-R006

import { type MinimapEntity, type EntityType, type Color } from '../types';

export interface EntityIconOptions {
  defaultColor: Color;
}

/**
 * Draw entity icons on the minimap based on entity type.
 * The game draws entity icons on the minimap based on entity type.
 */
export function drawEntityIcon(
  ctx: CanvasRenderingContext2D,
  entity: MinimapEntity,
  zoom: number,
): void {
  const screenX = (entity.position.x / zoom) + (100 / zoom);
  const screenY = (entity.position.y / zoom) + (100 / zoom);
  const size = Math.max(3, 6 / zoom);

  switch (entity.type) {
    case 'player': {
      ctx.fillStyle = '#00ff00';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(screenX + size, screenY);
      ctx.lineTo(screenX - size * 0.5, screenY - size * 0.5);
      ctx.lineTo(screenX - size * 0.5, screenY + size * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'npc': {
      ctx.fillStyle = '#ff6600';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'vehicle': {
      ctx.fillStyle = '#0066ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.fillRect(screenX - size * 0.6, screenY - size * 0.4, size * 1.2, size * 0.8);
      ctx.strokeRect(screenX - size * 0.6, screenY - size * 0.4, size * 1.2, size * 0.8);
      break;
    }
    case 'objective': {
      ctx.fillStyle = '#ffff00';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(screenX, screenY, size * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    default: {
      ctx.fillStyle = '#888888';
      ctx.beginPath();
      ctx.arc(screenX, screenY, size * 0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
}

/**
 * Get the color for an entity type.
 */
export function getIconColor(type: EntityType): Color {
  switch (type) {
    case 'player':
      return { r: 0, g: 255, b: 0, a: 1.0 };
    case 'npc':
      return { r: 255, g: 102, b: 0, a: 1.0 };
    case 'vehicle':
      return { r: 0, g: 102, b: 255, a: 1.0 };
    case 'objective':
      return { r: 255, g: 255, b: 0, a: 1.0 };
    default:
      return { r: 136, g: 136, b: 136, a: 1.0 };
  }
}
