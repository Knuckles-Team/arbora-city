// Minimap objectives HUD subsystem public API
// GAME-HUD-MINIMAP-OBJECTIVES

export {
  placeWaypoint,
  getWaypoint,
  isAtWaypoint,
  type WaypointOptions,
} from './place';
export {
  navigateToWaypoint,
  getDirectionToWaypoint,
  type NavigationResult,
  type NavigateOptions,
} from './navigate';
export {
  calculateWaypointProgress,
  type WaypointProgress,
  type ProgressOptions,
} from './progress';
export {
  removeWaypoint,
  clearWaypoints,
  hasWaypoint,
  getActiveWaypointId,
} from './remove';
