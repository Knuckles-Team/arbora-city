// GAME-WEAPONS-PISTOLS-R001
// GAME-WEAPONS-RIFLES-R001
// GAME-WEAPONS-SHOTGUNS-R001
// GAME-WEAPONS-SMGS-R001
// GAME-WEAPONS-SNIPERS-R001
// GAME-WEAPONS-BOWS-R001
// GAME-WEAPONS-MELEE-R001
// GAME-WEAPONS-ATTACHMENTS-R001
// GAME-WEAPONS-BALLISTICS-R001
// GAME-WEAPONS-MAGAZINE-R001
// GAME-WEAPONS-COMBO-R001
// GAME-WEAPONS-KILL-COUNT-R001
// GAME-WEAPONS-KILLSTREAK-R001
// GAME-WEAPONS-KILL-XP-R001

// ===== Core types =====
export type {
  WeaponTypeId,
  AttachmentId,
  MagazineTypeId,
  FireMode,
  DamageType,
  HitZone,
  AttachmentSlot,
  WeaponRarity,
  WeaponState,
  KillfeedKillType,
  KillColorType,
  WeaponDef,
  WeaponDefinition,
  WeaponInstance,
  WeaponAttachment,
  BulletProjectile,
  ArrowState,
  ReloadState,
  MagazineState,
  ComboState,
  KillCountState,
  KillstreakState,
  KillXpState,
  KillfeedEntry,
  KillfeedTextConfig,
  BallisticsResult,
  AttachmentModifier,
  AttachmentDef,
  TurretDeployState,
  ExplosionState,
  WeaponSwitchState,
} from './types.js';

// ===== Ballistics engine =====
export {
  BallisticsEngine,
  calculateTrajectory,
  applyBulletDrop,
  calculateDamageFalloff,
  applyArmorPenetration,
  handleRicochet,
  calculateMuzzleVelocity,
  calculateBulletSpread,
  calculateWindDrift,
  getTimeOfFlight,
  calculateDropCurve,
  getDamageAtDistance,
  calculateArmorDamage,
  setWind,
  getWind,
} from './ballistics/index.js';

// ===== Attachments =====
export {
  AttachmentEngine,
  registerDefaultAttachments,
  registerAttachment,
  equipAttachment,
  unequipAttachment,
  swapAttachments,
  validateCompatibility,
  validateCompat,
  getActiveAttachments,
  applyAttachmentModifiers,
  getEffectiveStats,
  filterAttachmentsBySlot,
  getAttachmentDisplayInfo,
} from './attachments/index.js';

// ===== Magazine =====
export {
  getMagazineCapacity,
  defineMagazine,
  initMagazine,
  getMagazine,
  registerMagazine,
  trackMagazineAmmo,
  getMagazineAmmo,
  getReserveAmmo,
  getMagazinePercent,
  refillFromReserve,
  addReserveAmmo,
  showMagazineHud,
  swapMagazines,
  replaceMagazine,
} from './magazine/index.js';

// ===== Mag Swap =====
export {
  startMagazineSwap,
  getSwapProgress,
  isMagazineSwapping,
  interruptMagazineSwap,
  completeMagazineSwap,
  updateAllReloadStates,
} from './mag-swap/index.js';

// ===== Combo =====
export {
  startCombo,
  extendCombo,
  getComboBonus,
  checkComboTimeout,
  getComboCount,
  getComboState,
  updateAllCombos,
  bonusDamage,
  resetCombo,
} from './combo/index.js';

// ===== Kill Count =====
export {
  incrementKillCount,
  storeKillStats,
  getKillCount,
  displayKillCount,
  getKillStats,
  store,
  getStore,
  displayKillCountDisplay,
} from './kill-count/index.js';

// ===== Killstreak =====
export {
  incrementKillstreak,
  applyKillstreakMultiplier,
  grantKillstreakReward,
  getKillstreakMultiplier,
  getKillstreakCount,
  resetKillstreak,
  getMultiplier,
  applyMultiplier,
  grantReward,
} from './killstreak/index.js';

// ===== Kill XP =====
export {
  awardKillXp,
  displayXpGain,
  accumulateWeaponXp,
  getWeaponXp,
  getWeaponLevel,
  getTotalXp,
  getXpToNextLevel,
  displayXp,
  accumulateXp,
} from './kill-xp/index.js';

// ===== Killfeed Text =====
export {
  setKillfeedText,
  getKillfeedText,
  getKillfeedIcon,
  getKillfeedColor,
  generateKillfeedEntry,
} from './killfeed-text/index.js';

// ===== Pistols =====
export {
  PISTOL_DEFINITIONS,
  createPistolInstance,
  getPistolDefinitions,
  getPistolDefinition,
  switchToPistol,
  firePistol,
  getReloadState,
  startPistolReload,
  completePistolReload,
  PISTOL_ATTACHMENTS,
  equipGrip,
  equipLaser,
  equipSuppressor,
  equipExtendedMagazine,
  getEffectivePistolStats,
} from './pistols/index.js';

// ===== Rifles =====
export {
  RIFLE_DEFINITIONS,
  createRifleInstance,
  getRifleDefinitions,
  getRifleDefinition,
  switchToRifle,
  fireRifle,
  getReloadState as getRifleReloadState,
  startRifleReload,
  completeRifleReload,
  RIFLE_ATTACHMENTS,
  equipExtendedBarrel,
  equipScope,
  equipBipod,
  getEffectiveRifleStats,
} from './rifles/index.js';

// ===== Shotguns =====
export {
  SHOTGUN_DEFINITIONS,
  createShotgunInstance,
  getShotgunDefinitions,
  getShotgunDefinition,
  switchToShotgun,
  fireShotgun,
  getReloadState as getShotgunReloadState,
  startShotgunReload,
  completeShotgunReload,
  SHOTGUN_ATTACHMENTS,
  equipChoke,
  equipExtendedBarrel as equipShotgunBarrel,
  equipStock as equipShotgunStock,
  equipExtendedMagazine as equipShotgunMag,
  pumpShotgun,
  isPumpAction,
} from './shotguns/index.js';

// ===== SMGs =====
export {
  SMG_DEFINITIONS,
  createSmgInstance,
  getSmgDefinitions,
  getSmgDefinition,
  switchToSmg,
  fireSmg,
  getReloadState as getSmgReloadState,
  startSmgReload,
  completeSmgReload,
  SMG_ATTACHMENTS,
  equipExtendedBarrel as equipSmgBarrel,
  equipSight,
  equipStock as equipSmgStock,
  equipExtendedMagazine as equipSmgMag,
} from './smgs/index.js';

// ===== Snipers =====
export {
  SNIPER_DEFINITIONS,
  createSniperInstance,
  getSniperDefinitions,
  getSniperDefinition,
  switchToSniper,
  fireSniper,
  getReloadState as getSniperReloadState,
  startSniperReload,
  completeSniperReload,
  hasScope,
  zoomSniperScope,
  unzoomSniperScope,
  isBoltAction,
  operateBolt,
  calculateBulletDrop,
  SNIPER_ATTACHMENTS,
  attachScope,
  attachCompensator,
  attachBipod,
  attachExtendedMagazine,
} from './snipers/index.js';

// ===== Bows =====
export {
  BOW_DEFINITIONS,
  createBowInstance,
  getBowDefinitions,
  getBowDefinition,
  drawBow,
  fireBow,
  getReloadState as getBowReloadState,
  startBowReload,
  completeBowReload,
  BOW_ATTACHMENTS,
  attachBowSight,
  attachBowGrip,
  attachBowString,
  attachBowStabilizer,
} from './bows/index.js';

// ===== Explosives =====
export {
  EXPLOSIVE_DEFINITIONS,
  createExplosiveInstance,
  getExplosiveDefinitions,
  getExplosiveDefinition,
  getExplosionProps,
  throwHandGrenade,
  throwFragGrenade,
  fireRocket,
  explode,
  calculateBlastDamage,
  getDamageForEntities,
  destroyDestructibles,
  isInBlastRadius,
  createSmokeEffect,
  getSmokeVisibility,
  createMolotovEffect,
  getFireDamageAt,
  isFireActive,
  getActiveExplosions,
  type ExplosionProps,
  type DestructibleObject,
} from './explosives/index.js';

// ===== Turrets =====
export {
  TURRET_DEFINITIONS,
  createTurretInstance,
  getTurretDefinitions,
  getTurretDefinition,
  deployTurret,
} from './turrets/deploy.js';
export { aimTurret as deployAimTurret, aimTurret, getTarget } from './turrets/aim.js';
export { fireTurretAttack } from './turrets/fire.js';
export { pickUpTurret, removeDeployedTurret, isTurretDeployed } from './turrets/pickup.js';
export { remove as removeDeployed, deployed as isDeployed } from './turrets/remove.js';

// ===== Melee =====
export {
  MELEE_DEFINITIONS,
  createMeleeInstance,
  getMeleeDefinitions,
  getMeleeDefinition,
  switchToMelee,
  swingMelee,
  detectMeleeHit,
  applyMeleeDamage,
  meleeCombo,
  powerAttack,
  applyStagger,
  getComboCount as getMeleeComboCount,
  type MeleeHitResult,
} from './melee/index.js';

// ===== Core damage =====
export { applyDamage, getHitZoneMultiplier } from './core/damage.js';
export {
  calculateSpread,
  createBulletProjectile,
} from './core/ballistics.js';
