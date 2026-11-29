// Define room types for interiors
// GAME-BUILDINGS-INTERIOR-TYPES-R001

export type InteriorRoomType =
  | 'office'
  | 'residential'
  | 'commercial'
  | 'storage'
  | 'medical'
  | 'industrial'
  | 'security'
  | 'lobby'
  | 'parking'
  | 'rooftop'
  | 'basement'
  | 'default';

export interface RoomTypeDefinition {
  type: InteriorRoomType;
  minSize: number;
  maxSize: number;
  defaultFurniture: string[];
  hasInteractiveObjects: boolean;
  lightIntensity: number;
  color: { r: number; g: number; b: number };
}

/**
 * Define room types.
 * The game defines room types for interiors.
 */
export function defineRoomType(type: InteriorRoomType): RoomTypeDefinition {
  const definitions: Record<string, RoomTypeDefinition> = {
    office: {
      type: 'office',
      minSize: 20,
      maxSize: 50,
      defaultFurniture: ['desk', 'chair', 'computer', 'bookshelf'],
      hasInteractiveObjects: true,
      lightIntensity: 1.0,
      color: { r: 200, g: 200, b: 220 },
    },
    residential: {
      type: 'residential',
      minSize: 25,
      maxSize: 60,
      defaultFurniture: ['bed', 'wardrobe', 'table', 'chair'],
      hasInteractiveObjects: true,
      lightIntensity: 0.8,
      color: { r: 220, g: 200, b: 180 },
    },
    commercial: {
      type: 'commercial',
      minSize: 30,
      maxSize: 80,
      defaultFurniture: ['counter', 'shelf', 'display'],
      hasInteractiveObjects: true,
      lightIntensity: 1.0,
      color: { r: 210, g: 210, b: 210 },
    },
    storage: {
      type: 'storage',
      minSize: 15,
      maxSize: 40,
      defaultFurniture: ['shelf', 'crate'],
      hasInteractiveObjects: true,
      lightIntensity: 0.5,
      color: { r: 180, g: 170, b: 160 },
    },
    medical: {
      type: 'medical',
      minSize: 20,
      maxSize: 45,
      defaultFurniture: ['bed', 'medicine_cabinet', 'desk'],
      hasInteractiveObjects: true,
      lightIntensity: 1.2,
      color: { r: 230, g: 240, b: 250 },
    },
    industrial: {
      type: 'industrial',
      minSize: 35,
      maxSize: 100,
      defaultFurniture: ['machine', 'conveyor', 'workbench'],
      hasInteractiveObjects: true,
      lightIntensity: 0.7,
      color: { r: 170, g: 170, b: 180 },
    },
    security: {
      type: 'security',
      minSize: 15,
      maxSize: 30,
      defaultFurniture: ['desk', 'computer', 'camera_monitor'],
      hasInteractiveObjects: true,
      lightIntensity: 0.6,
      color: { r: 160, g: 170, b: 190 },
    },
    lobby: {
      type: 'lobby',
      minSize: 40,
      maxSize: 80,
      defaultFurniture: ['reception_desk', 'chair', 'plant'],
      hasInteractiveObjects: false,
      lightIntensity: 1.0,
      color: { r: 220, g: 215, b: 200 },
    },
    parking: {
      type: 'parking',
      minSize: 50,
      maxSize: 200,
      defaultFurniture: [],
      hasInteractiveObjects: false,
      lightIntensity: 0.4,
      color: { r: 150, g: 150, b: 150 },
    },
    rooftop: {
      type: 'rooftop',
      minSize: 30,
      maxSize: 100,
      defaultFurniture: ['antenna', 'hvac_unit'],
      hasInteractiveObjects: true,
      lightIntensity: 0.9,
      color: { r: 190, g: 190, b: 190 },
    },
    basement: {
      type: 'basement',
      minSize: 20,
      maxSize: 60,
      defaultFurniture: ['pipe', 'generator', 'storage_shelf'],
      hasInteractiveObjects: true,
      lightIntensity: 0.3,
      color: { r: 140, g: 135, b: 130 },
    },
    default: {
      type: 'default',
      minSize: 15,
      maxSize: 40,
      defaultFurniture: [],
      hasInteractiveObjects: false,
      lightIntensity: 0.7,
      color: { r: 180, g: 180, b: 180 },
    },
  };

  return definitions[type] ?? definitions.default;
}

/**
 * Get a list of all room types.
 */
export function getAllRoomTypes(): InteriorRoomType[] {
  return [
    'office', 'residential', 'commercial', 'storage',
    'medical', 'industrial', 'security', 'lobby',
    'parking', 'rooftop', 'basement', 'default',
  ];
}

// ============================================================
// Room connections (GAME-BUILDINGS-INTERIOR-TYPES-R002)
// ============================================================

export interface RoomConnection {
  fromRoomType: string;
  toRoomType: string;
  connectionType: 'door' | 'corridor' | 'staircase' | 'elevator';
  probability: number;
}

/**
 * Connect rooms within a building.
 * The game connects rooms within a building.
 */
export function connectRooms(
  fromType: string,
  toType: string,
  connectionType: RoomConnection['connectionType'],
  probability: number = 1.0,
): RoomConnection {
  return {
    fromRoomType: fromType,
    toRoomType: toType,
    connectionType,
    probability,
  };
}

/**
 * Get valid connections for a room type.
 */
export function getValidConnections(
  roomType: string,
  allConnections: RoomConnection[],
): RoomConnection[] {
  return allConnections.filter(
    (c) => c.fromRoomType === roomType && c.probability > 0,
  );
}

/**
 * Check if two room types can be connected.
 */
export function canConnect(
  fromType: string,
  toType: string,
  allConnections: RoomConnection[],
): boolean {
  return allConnections.some(
    (c) =>
      (c.fromRoomType === fromType && c.toRoomType === toType) ||
      (c.fromRoomType === toType && c.toRoomType === fromType),
  );
}

// ============================================================
// Room furnishing (GAME-BUILDINGS-INTERIOR-TYPES-R003)
// ============================================================

export interface RoomFurnishingConfig {
  type: InteriorRoomType;
  furnitureList: string[];
  count: number;
}

/**
 * Furnish a room with objects.
 * The game furnishes a room with objects.
 */
export function furnishRoom(
  roomType: InteriorRoomType,
  count: number,
): string[] {
  const definition = defineRoomType(roomType);
  const available = definition.defaultFurniture;

  if (available.length === 0) {
    return [];
  }

  // If count > available, cycle through
  const furniture: string[] = [];
  for (let i = 0; i < Math.min(count, available.length); i++) {
    furniture.push(available[i % available.length]);
  }
  return furniture;
}

/**
 * Get default furniture for a room type.
 */
export function getDefaultFurniture(
  roomType: InteriorRoomType,
): string[] {
  const definition = defineRoomType(roomType);
  return [...definition.defaultFurniture];
}

// ============================================================
// Room interactivity (GAME-BUILDINGS-INTERIOR-TYPES-R004)
// ============================================================

export interface RoomInteractiveConfig {
  type: InteriorRoomType;
  interactiveObjects: string[];
  requiresKey: boolean;
  requiresCode: boolean;
}

/**
 * Make a room interactable.
 * The game makes a room interactable.
 */
export function makeRoomInteractive(
  roomType: InteriorRoomType,
  config?: Partial<RoomInteractiveConfig>,
): RoomInteractiveConfig {
  const definition = defineRoomType(roomType);

  return {
    type: roomType,
    interactiveObjects: config?.interactiveObjects
      ?? (definition.hasInteractiveObjects
        ? ['desk', 'computer', 'locker', 'safe']
        : []),
    requiresKey: config?.requiresKey ?? false,
    requiresCode: config?.requiresCode ?? false,
  };
}

/**
 * Check if a room type is interactive.
 */
export function isInteractiveRoomType(roomType: InteriorRoomType): boolean {
  const definition = defineRoomType(roomType);
  return definition.hasInteractiveObjects;
}
