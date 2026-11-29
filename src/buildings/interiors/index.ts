// Buildings interiors subsystem public API
// GAME-BUILDINGS-INTERIORS

export { generateRooms, getRoomsForBuilding, countRooms, RoomLayout } from './rooms';
export {
  navigateBetweenRooms,
  NavigationResult,
  NavigateOptions,
} from './navigate';
export {
  placeFurniture,
  removeFurniture,
  countFurniture,
  getFurnitureByType,
  FurniturePlacement,
} from './furniture';
export {
  interactWithObject,
  getInteractableObjects,
  InteractionResult,
} from './interact';
export {
  openInteriorDoor,
  closeInteriorDoor,
  RoomDoorAction,
} from './doors';
export {
  lightInteriorRoom,
  turnOffLights,
  togglePointLight,
  dimRoom,
  LightConfig,
  PointLightConfig,
} from './lighting';
export {
  spawnInteriorNpc,
  removeInteriorNpc,
  countInteriorNpcs,
  getActiveNpcs,
  NpcSpawnConfig,
} from './npcs';
export {
  detectInteriorVisibility,
  VisibilityResult,
  VisibilityOptions,
} from './visibility';
