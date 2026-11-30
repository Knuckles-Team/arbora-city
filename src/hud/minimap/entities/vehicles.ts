// Show vehicles on minimap
// GAME-HUD-MINIMAP-ENTITIES-R003

import { MinimapEntity, Vector2, EntityType } from '../../types.ts';

export interface VehicleOptions {
  visibleRange?: number;
  renderRadius?: number;
}

/**
 * Show vehicle icons on the minimap.
 * The game shows vehicle icons on the minimap.
 */
export function showVehiclesOnMinimap(
  entities: MinimapEntity[],
  vehicles: Array<{ id: string; position: Vector2; heading: number }>,
  playerPosition: Vector2,
  options?: VehicleOptions,
): MinimapEntity[] {
  const { visibleRange = 200 } = options ?? {};

  for (const vehicle of vehicles) {
    let vehicleEntity = entities.find(
      (e) => e.id === vehicle.id && e.type === 'vehicle',
    );

    if (!vehicleEntity) {
      vehicleEntity = {
        id: vehicle.id,
        type: 'vehicle',
        position: { x: 0, y: 0 },
        heading: 0,
        visible: true,
      };
      entities.push(vehicleEntity);
    }

    vehicleEntity.position = { ...vehicle.position };
    vehicleEntity.heading = vehicle.heading;
    vehicleEntity.visible = isWithinRange(
      vehicle.position,
      playerPosition,
      visibleRange,
    );
  }

  return entities;
}

/**
 * Check if a vehicle is within visible range.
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
