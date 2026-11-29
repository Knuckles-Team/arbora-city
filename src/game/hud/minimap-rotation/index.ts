// Minimap rotation HUD subsystem public API
// GAME-HUD-MINIMAP-ROTATION

export {
  toggleNorthUp,
  getNorthUpHeading,
  isNorthUpActive,
  type NorthUpOptions,
} from './northup';
export {
  rotateByHeading,
  getEntityRotation,
  calculateAngle,
  type HeadingRotationOptions,
} from './heading';
export {
  animateMapRotation,
  updateRotationAnimation,
  cancelRotationAnimation,
  type RotationAnimation,
} from './animate';
