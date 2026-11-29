// GAME-CRAFTING-EFFECTS index
// Public API for the crafting effects module.

export {
  defineEffect,
  getEffect,
  removeEffect,
  getAllEffects,
  getEffectsByType,
  canStackWith,
} from './define.js';

export {
  setDuration,
  getRemainingDuration,
  isActive,
  updateDurations,
  getActiveDurations,
  clearAllDurations,
} from './duration.js';

export {
  canStack,
  registerActive,
  getStackCount,
  unregisterActive,
  getActiveEffectIds,
  clearAllActive,
  hasStacking,
} from './stack.js';

export {
  applyEffect,
  removeEffect as removeAppliedEffect,
  getEffectValue,
  getPlayerEffects,
  tickEffects,
  getTotalEffectValue,
} from './apply.js';
