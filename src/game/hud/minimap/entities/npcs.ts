// Show NPCs on minimap
// GAME-HUD-MINIMAP-ENTITIES-R002

import { type MinimapEntity, type Vector2, type EntityType } from '../../types';

export interface NpcVisibilityOptions {
  visibleRange?: number;
  renderRadius?: number;
}

/**
 * Show NPC icons on the minimap.
 * The game shows NPC icons on the minimap.
 */
export function showNpcsOnMinimap(
  entities: MinimapEntity[],
  npcs: Array<{ id: string; position: Vector2; type?: EntityType }>,
  playerPosition: Vector2,
  options?: NpcVisibilityOptions,
): MinimapEntity[] {
  const { visibleRange = 150 } = options ?? {};

  for (const npc of npcs) {
    let npcEntity = entities.find((e) => e.id === npc.id && e.type === 'npc');

    if (!npcEntity) {
      npcEntity = {
        id: npc.id,
        type: npc.type ?? 'npc',
        position: { x: 0, y: 0 },
        heading: 0,
        visible: true,
      };
      entities.push(npcEntity);
    }

    npcEntity.position = { ...npc.position };
    npcEntity.visible = isWithinRange(npc.position, playerPosition, visibleRange);
  }

  return entities;
}

/**
 * Check if an entity is within the visible range.
 */
function isWithinRange(
  position: Vector2,
  playerPosition: Vector2,
  range: number,
): boolean {
  const dx = position.x - playerPosition.x;
  const dy = position.y - playerPosition.y;
  return Math.sqrt(dx * dx + dy * dy) <= range;
}
