// Show player on minimap
// GAME-HUD-MINIMAP-ENTITIES-R001

import { MinimapEntity, Vector2 } from '../../types.ts';

export interface PlayerVisibilityOptions {
  visibleRange?: number;
  renderRadius?: number;
}

/**
 * Show the player icon on the minimap.
 * The game shows the player icon on the minimap.
 */
export function showPlayerOnMinimap(
  entities: MinimapEntity[],
  playerId: string,
  position: Vector2,
  heading: number,
  options?: PlayerVisibilityOptions,
): MinimapEntity[] {
  const { visibleRange = 200, renderRadius = 150 } = options ?? {};

  // Find existing player entity or create new one
  let playerEntity = entities.find((e) => e.id === playerId && e.type === 'player');

  if (!playerEntity) {
    playerEntity = {
      id: playerId,
      type: 'player',
      position: { x: 0, y: 0 },
      heading,
      visible: true,
    };
    entities.push(playerEntity);
  }

  playerEntity.position = position;
  playerEntity.heading = heading;
  playerEntity.visible = true;

  // Check visibility based on distance
  const distance = Math.sqrt(
    position.x * position.x + position.y * position.y,
  );
  playerEntity.visible = distance < visibleRange;

  return entities;
}

/**
 * Get the player position in minimap coordinates.
 */
export function getPlayerMinimapPosition(
  worldPosition: Vector2,
  minimapCenter: Vector2,
  zoom: number,
): Vector2 {
  return {
    x: (worldPosition.x - minimapCenter.x) * zoom,
    y: (worldPosition.y - minimapCenter.y) * zoom,
  };
}
