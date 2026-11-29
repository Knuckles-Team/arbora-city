// Compass HUD subsystem public API
// GAME-HUD-COMPASS

export {
  renderCompass,
  createCompassState,
  type CompassRenderOptions,
} from './render';
export {
  getCompassDirections,
  getDirectionByLabel,
  isDirectionVisible,
} from './directions';
export {
  updateCompassHeading,
  getCardinalDirection,
} from './heading';
export {
  setObjectiveMarker,
  clearObjectiveMarker,
  getObjectiveAngle,
} from './marker';
