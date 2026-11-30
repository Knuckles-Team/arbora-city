// Crosshair HUD subsystem public API
// GAME-HUD-CROSSHAIR

export {
  renderCrosshair,
  createCrosshairState,
  CrosshairRenderOptions,
} from './render.ts';
export {
  setCrosshairStyle,
  getAvailableStyles,
  isValidStyle,
  StyleChangeOptions,
} from './style.ts';
export {
  setCrosshairGap,
  getCrosshairGap,
  increaseGap,
  decreaseGap,
  GapOptions,
} from './gap.ts';
export {
  hideCrosshair,
  showCrosshair,
  toggleCrosshairVisibility,
} from './hide.ts';
export {
  adjustCrosshairOnMovement,
  isCrosshairWide,
  MovementOptions,
} from './move.ts';
