// Crosshair HUD subsystem public API
// GAME-HUD-CROSSHAIR

export {
  renderCrosshair,
  createCrosshairState,
  CrosshairRenderOptions,
} from './render';
export {
  setCrosshairStyle,
  getAvailableStyles,
  isValidStyle,
  StyleChangeOptions,
} from './style';
export {
  setCrosshairGap,
  getCrosshairGap,
  increaseGap,
  decreaseGap,
  GapOptions,
} from './gap';
export {
  hideCrosshair,
  showCrosshair,
  toggleCrosshairVisibility,
} from './hide';
export {
  adjustCrosshairOnMovement,
  isCrosshairWide,
  MovementOptions,
} from './move';
