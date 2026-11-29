// GAME-CITY-PARKS-R002

import { type CityPark, ParkType } from './place.js';

/** Park object type. */
export const ParkObjectType = {
  Bench: 0,
  Fountain: 1,
  Tree: 2,
  FlowerBed: 3,
  Statue: 4,
  PlaygroundEquipment: 5,
  LampPost: 6,
} as const;
export type ParkObjectType = (typeof ParkObjectType)[keyof typeof ParkObjectType];

/** A park object placed within a park. */
export interface ParkObject {
  /** Unique object ID. */
  id: number;
  /** Object type. */
  type: ParkObjectType;
  /** Tile index where the object is placed. */
  tileIndex: number;
  /** Owning park ID. */
  parkId: number;
  /** Health 0..100. */
  health: number;
  /** Whether the object is interactive. */
  interactive: boolean;
}

/**
 * Add park objects (benches, fountains, trees) to a park.
 * @param park - The park to add objects to.
 * @param count - Number of objects to add.
 * @param idStart - Starting ID for objects.
 * @returns Array of created ParkObjects.
 */
export function addParkObjects(
  park: CityPark,
  count: number = 5,
  idStart: number = 0,
): ParkObject[] {
  const objects: ParkObject[] = [];

  // Determine which object types are appropriate for this park type
  const allowedTypes = getTypesForPark(park.type);

  for (let i = 0; i < count; i++) {
    const type = allowedTypes[i % allowedTypes.length];
    objects.push({
      id: idStart + i,
      type,
      tileIndex: park.tileIndex,
      parkId: park.id,
      health: 100,
      interactive: type === ParkObjectType.Fountain || type === ParkObjectType.PlaygroundEquipment,
    });
  }

  park.objectCount += count;
  return objects;
}

/**
 * Get the allowed object types for a park type.
 */
function getTypesForPark(parkType: ParkType): ParkObjectType[] {
  switch (parkType) {
    case ParkType.Playground:
      return [ParkObjectType.PlaygroundEquipment, ParkObjectType.Bench, ParkObjectType.Tree];
    case ParkType.Garden:
      return [ParkObjectType.FlowerBed, ParkObjectType.Tree, ParkObjectType.Bench];
    case ParkType.SportsField:
      return [ParkObjectType.Bench, ParkObjectType.LampPost];
    case ParkType.LakePark:
      return [ParkObjectType.Fountain, ParkObjectType.Bench, ParkObjectType.Tree, ParkObjectType.Statue];
    case ParkType.Forest:
      return [ParkObjectType.Tree, ParkObjectType.LampPost];
    default:
      return [ParkObjectType.Bench, ParkObjectType.Tree];
  }
}

/**
 * Add a single interactive object to a park.
 */
export function addInteractiveObject(park: CityPark, id: number, type: ParkObjectType): ParkObject {
  const obj: ParkObject = {
    id,
    type,
    tileIndex: park.tileIndex,
    parkId: park.id,
    health: 100,
    interactive: true,
  };
  park.objectCount++;
  return obj;
}

/**
 * Remove an object from a park.
 */
export function removeObject(park: CityPark, _objectId: number): boolean {
  park.objectCount = Math.max(0, park.objectCount - 1);
  return true;
}
