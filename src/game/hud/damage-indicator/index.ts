// Damage indicator HUD subsystem public API
// GAME-HUD-DAMAGE-INDICATOR

export {
  flashDamageScreen,
  tickDamageFlash,
  isDamageFlashActive,
  createDamageIndicatorState,
  type FlashOptions,
} from './flash';
export {
  setDamageDirection,
  clearDamageDirection,
  hasDamageDirection,
  getDamageArrowAngle,
  type DirectionOptions,
} from './direction';
export {
  updateHealthOnDamage,
  getHealthPercentage,
  isCriticalHealth,
  type DamageHealthOptions,
} from './health';
export {
  startDamagePulse,
  tickDamagePulse,
  isDamagePulseActive,
  type DamagePulseOptions,
} from './pulse';
