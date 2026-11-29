// Crosshair HUD subsystem public API
// GAME-HUD-CROSSHAIR

export {
  renderCrosshair,
  createCrosshairState,
  type CrosshairRenderOptions,
} from './render';
export {
  setCrosshairStyle,
  getAvailableStyles,
  isValidStyle,
  type StyleChangeOptions,
} from './style';
export {
  setCrosshairGap,
  getCrosshairGap,
  increaseGap,
  decreaseGap,
  type GapOptions,
} from './gap';
export {
  hideCrosshair,
  showCrosshair,
  toggleCrosshairVisibility,
} from './hide';
export {
  adjustCrosshairOnMovement,
  isCrosshairWide,
  type MovementOptions,
} from './move';
