// GAME-WEAPONS-MELEE — Public API

export {
  MELEE_DEFINITIONS,
  createMeleeInstance,
  getMeleeDefinitions,
  getMeleeDefinition,
  type MeleeHitResult,
} from './define.js';
export { switchToMelee, type SwitchResult } from './switch.js';
export {
  swingMelee,
  detectMeleeHit,
  applyMeleeDamage,
  meleeCombo,
  powerAttack,
  applyStagger,
  getMeleeComboCount,
  getComboCount,
} from './swing.js';
export type { MeleeSwingState } from '../types.js';
