// Compass HUD subsystem public API
// GAME-HUD-COMPASS

export {
  renderCompass,
  createCompassState,
  CompassRenderOptions,
} from './render.ts';
export {
  getCompassDirections,
  getDirectionByLabel,
  isDirectionVisible,
} from './directions.ts';
export {
  updateCompassHeading,
  getCardinalDirection,
} from './heading.ts';
export {
  setObjectiveMarker,
  clearObjectiveMarker,
  getObjectiveAngle,
} from './marker.ts';
