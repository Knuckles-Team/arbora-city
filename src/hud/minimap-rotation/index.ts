// Minimap rotation HUD subsystem public API
// GAME-HUD-MINIMAP-ROTATION

export {
  toggleNorthUp,
  getNorthUpHeading,
  isNorthUpActive,
  NorthUpOptions,
} from './northup.ts';
export {
  rotateByHeading,
  getEntityRotation,
  calculateAngle,
  HeadingRotationOptions,
} from './heading.ts';
export {
  animateMapRotation,
  updateRotationAnimation,
  cancelRotationAnimation,
  RotationAnimation,
} from './animate.ts';
