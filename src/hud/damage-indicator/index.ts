// Damage indicator HUD subsystem public API
// GAME-HUD-DAMAGE-INDICATOR

export {
  flashDamageScreen,
  tickDamageFlash,
  isDamageFlashActive,
  createDamageIndicatorState,
  FlashOptions,
} from './flash.ts';
export {
  setDamageDirection,
  clearDamageDirection,
  hasDamageDirection,
  getDamageArrowAngle,
  DirectionOptions,
} from './direction.ts';
export {
  updateHealthOnDamage,
  getHealthPercentage,
  isCriticalHealth,
  DamageHealthOptions,
} from './health.ts';
export {
  startDamagePulse,
  tickDamagePulse,
  isDamagePulseActive,
  DamagePulseOptions,
} from './pulse.ts';
