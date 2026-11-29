// GAME-ITEMS-MAPS-R001 — Define a map item with area and detail level
// spec: GAME-ITEMS-MAPS-R001

import { type MapDefinition } from '../types.js';

const mapRegistry: Map<string, MapDefinition> = new Map();

/** Define a map item with area and detail level. */
export function defineMap(
  id: string,
  areaId: string,
  detailLevel: 1 | 2 | 3,
  name: string,
  showsEnemies: boolean,
  showsItems: boolean,
  showsObjectives: boolean,
  description = `${name} map`,
): MapDefinition {
  if (detailLevel < 1 || detailLevel > 3) {
    throw new Error(`Invalid detail level: ${detailLevel}. Must be 1, 2, or 3.`);
  }

  const definition: MapDefinition = {
    id,
    name,
    description,
    category: 'map',
    stackable: false,
    stackSize: 1,
    maxDurability: 0,
    icon: `icons/maps/${areaId}.png`,
    rarity: detailLevel === 3 ? 'rare' : detailLevel === 2 ? 'uncommon' : 'common',
    areaId,
    detailLevel,
    showsEnemies,
    showsItems,
    showsObjectives,
  };

  mapRegistry.set(id, definition);
  return definition;
}

/** Look up a map by ID. */
export function getMapDefinition(id: string): MapDefinition | undefined {
  return mapRegistry.get(id);
}

/** List all defined maps. */
export function listMaps(): MapDefinition[] {
  return Array.from(mapRegistry.values());
}

/** Check if a map can show enemies. */
export function mapShowsEnemies(mapId: string): boolean {
  const map = mapRegistry.get(mapId);
  return map?.showsEnemies ?? false;
}

/** Get maps for a specific area. */
export function getMapsForArea(areaId: string): MapDefinition[] {
  return listMaps().filter(m => m.areaId === areaId);
}

/** Get maps matching a detail level threshold. */
export function getMapsByDetailLevel(minLevel: 1 | 2 | 3): MapDefinition[] {
  return listMaps().filter(m => m.detailLevel >= minLevel);
}
