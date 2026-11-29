// Filter minimap entities by type
// GAME-HUD-MINIMAP-ENTITIES-R004

import { type MinimapEntity, type EntityType } from '../../types';

export interface FilterOptions {
  types?: EntityType[];
  excludeTypes?: EntityType[];
}

/**
 * Filter minimap entities by type.
 * The game filters minimap entities by type.
 */
export function filterMinimapEntities(
  entities: MinimapEntity[],
  options: FilterOptions,
): MinimapEntity[] {
  const { types, excludeTypes } = options;

  let filtered = entities;

  if (types && types.length > 0) {
    filtered = filtered.filter((e) => types.includes(e.type));
  }

  if (excludeTypes && excludeTypes.length > 0) {
    filtered = filtered.filter(
      (e) => !excludeTypes.includes(e.type),
    );
  }

  // Only return visible entities
  return filtered.filter((e) => e.visible);
}

/**
 * Count entities by type.
 */
export function countByType(
  entities: MinimapEntity[],
  type: EntityType,
): number {
  return entities.filter((e) => e.type === type).length;
}

/**
 * Get all unique types present.
 */
export function getUniqueTypes(entities: MinimapEntity[]): EntityType[] {
  const types = new Set<EntityType>();
  entities.forEach((e) => types.add(e.type));
  return Array.from(types);
}
