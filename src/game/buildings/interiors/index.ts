// Buildings interiors subsystem public API
// GAME-BUILDINGS-INTERIORS

export { generateRooms, getRoomsForBuilding, countRooms, type RoomLayout } from './rooms';
export {
  navigateBetweenRooms,
  type NavigationResult,
  type NavigateOptions,
} from './navigate';
export {
  placeFurniture,
  removeFurniture,
  countFurniture,
  getFurnitureByType,
  type FurniturePlacement,
} from './furniture';
export {
  interactWithObject,
  getInteractableObjects,
  type InteractionResult,
} from './interact';
export {
  openInteriorDoor,
  closeInteriorDoor,
  type RoomDoorAction,
} from './doors';
export {
  lightInteriorRoom,
  turnOffLights,
  togglePointLight,
  dimRoom,
  type LightConfig,
  type PointLightConfig,
} from './lighting';
export {
  spawnInteriorNpc,
  removeInteriorNpc,
  countInteriorNpcs,
  getActiveNpcs,
  type NpcSpawnConfig,
} from './npcs';
export {
  detectInteriorVisibility,
  type VisibilityResult,
  type VisibilityOptions,
} from './visibility';
