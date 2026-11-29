// Damage indicator HUD subsystem public API
// GAME-HUD-DAMAGE-INDICATOR

export {
  flashDamageScreen,
  tickDamageFlash,
  isDamageFlashActive,
  createDamageIndicatorState,
  FlashOptions,
} from './flash';
export {
  setDamageDirection,
  clearDamageDirection,
  hasDamageDirection,
  getDamageArrowAngle,
  DirectionOptions,
} from './direction';
export {
  updateHealthOnDamage,
  getHealthPercentage,
  isCriticalHealth,
  DamageHealthOptions,
} from './health';
export {
  startDamagePulse,
  tickDamagePulse,
  isDamagePulseActive,
  DamagePulseOptions,
} from './pulse';
