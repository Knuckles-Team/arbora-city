// GAME-WEAPONS-COMBO — Public API

export {
  startCombo,
  extendCombo,
  getComboBonus,
  checkComboTimeout,
  getComboCount,
  getComboState,
  updateAllCombos,
} from './start.js';
export { getComboBonus as bonusDamage } from './bonus.js';
export { resetCombo } from './reset.js';
