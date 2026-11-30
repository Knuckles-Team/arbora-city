// Minimap objectives HUD subsystem public API
// GAME-HUD-MINIMAP-OBJECTIVES

export {
  placeWaypoint,
  getWaypoint,
  isAtWaypoint,
  WaypointOptions,
} from './place.ts';
export {
  navigateToWaypoint,
  getDirectionToWaypoint,
  NavigationResult,
  NavigateOptions,
} from './navigate.ts';
export {
  calculateWaypointProgress,
  WaypointProgress,
  ProgressOptions,
} from './progress.ts';
export {
  removeWaypoint,
  clearWaypoints,
  hasWaypoint,
  getActiveWaypointId,
} from './remove.ts';
