// Buildings interiors subsystem public API
// GAME-BUILDINGS-INTERIORS

export { generateRooms, getRoomsForBuilding, countRooms, RoomLayout } from './rooms.ts';
export {
  navigateBetweenRooms,
  NavigationResult,
  NavigateOptions,
} from './navigate.ts';
export {
  placeFurniture,
  removeFurniture,
  countFurniture,
  getFurnitureByType,
  FurniturePlacement,
} from './furniture.ts';
export {
  interactWithObject,
  getInteractableObjects,
  InteractionResult,
} from './interact.ts';
export {
  openInteriorDoor,
  closeInteriorDoor,
  RoomDoorAction,
} from './doors.ts';
export {
  lightInteriorRoom,
  turnOffLights,
  togglePointLight,
  dimRoom,
  LightConfig,
  PointLightConfig,
} from './lighting.ts';
export {
  spawnInteriorNpc,
  removeInteriorNpc,
  countInteriorNpcs,
  getActiveNpcs,
  NpcSpawnConfig,
} from './npcs.ts';
export {
  detectInteriorVisibility,
  VisibilityResult,
  VisibilityOptions,
} from './visibility.ts';
