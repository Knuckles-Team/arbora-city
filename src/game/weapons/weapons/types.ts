// GAME-WEAPONS-ATTACHMENTS-R001
// GAME-WEAPONS-BALLISTICS-R001
// GAME-WEAPONS-MAGAZINE-R001
// GAME-WEAPONS-COMBO-R001
// GAME-WEAPONS-KILL-COUNT-R001
// GAME-WEAPONS-KILLSTREAK-R001
// GAME-WEAPONS-KILL-XP-R001

// ===== Legacy weapon types (used by existing pistol, rifle, etc. code) =====

/** Hit zone for damage application */
export type HitZone = 'head' | 'chest' | 'gut' | 'limb' | 'arm';

/** Damage type for weapons */
export type DamageType = 'bullet' | 'explosive' | 'fire' | 'melee' | 'arrow' | 'energy';

/** Weapon fire mode */
export type FireMode = 'single' | 'burst' | 'full-auto' | 'semi-auto' | 'pump' | 'bolt-action';

/** Weapon state */
export type WeaponState =
  | 'idle'
  | 'firing'
  | 'reloading'
  | 'zoomed'
  | 'drawing'
  | 'broken'
  | 'overheated'
  | 'jammed';

/** Base weapon definition shared across all weapon types */
export interface WeaponDefinition {
  id: string;
  name: string;
  category: string;
  stats: {
    damage: number;
    fireRate: number;
    magazineCapacity: number;
    reloadTime: number;
    recoilPattern: number;
    spread: number;
    range: number;
    moveSpeedPenalty: number;
    weight: number;
    soundLevel: number;
  };
  fireModes: FireMode[];
  defaultFireMode: FireMode;
  ammoType: string;
  baseRecoilPattern: number[];
  defaultAttachments: Record<string, string>;
}

/** Weapon instance (runtime state) */
export interface WeaponInstance {
  definition: WeaponDefinition;
  currentMagazine: number;
  reserveAmmo: number;
  attachments: Record<string, WeaponAttachment>;
  durability: number;
  maxDurability: number;
  state: WeaponState;
  overheated: boolean;
  heat: number;
  jammed: boolean;
  currentFireMode: FireMode;
  killCount: number;
  xpEarned: number;
  xpAccumulated: number;
  lastFireTime: number;
  lastReloadTime: number;
  lastJamCheck: number;
  overheatTimer: number;
}

/** Weapon attachment */
export interface WeaponAttachment {
  id: string;
  name: string;
  type: string;
  slot: string;
  modifications: {
    damageMultiplier?: number;
    spreadReduction?: number;
    moveSpeedPenalty?: number;
    fireRateMultiplier?: number;
    magazineBonus?: number;
    reloadTimeReduction?: number;
    rangeBonus?: number;
    recoilMultiplier?: number;
    stabilityBonus?: number;
    soundLevel?: number;
  };
  compatibleWeapons: string[];
}

/** Bullet projectile */
export interface BulletProjectile {
  id: string;
  type: 'standard' | 'tracer' | 'incendiary' | 'armor-piercing';
  damage: number;
  velocity: number;
  position: { x: number; y: number; z: number };
  direction: { x: number; y: number; z: number };
  tracerVisible: boolean;
  incendiary: boolean;
  penetrateArmor: boolean;
  trailPoints: { x: number; y: number; z: number }[];
}

/** Arrow projectile state */
export interface ArrowState {
  id: string;
  startX: number;
  startY: number;
  startZ: number;
  velocity: { x: number; y: number; z: number };
  damage: number;
  stuckInSurface: boolean;
}

/** Reload state */
export interface ReloadState {
  active: boolean;
  startTime: number;
  duration: number;
  interrupted: boolean;
  progress: number;
  quickReload: boolean;
}

// ===== New game weapon types (for our implementation) =====

/** Unique identifier for a weapon definition */
export type WeaponTypeId = string;

/** Unique identifier for an attachment */
export type AttachmentId = string;

/** Unique identifier for a magazine type */
export type MagazineTypeId = string;

/** Weapon rarity for visual display */
export type WeaponRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

/** Killfeed kill type */
export type KillfeedKillType =
  | 'headshot'
  | 'melee'
  | 'explosion'
  | 'arrow'
  | 'turret'
  | 'molotov'
  | 'smoke'
  | 'normal';

/** Kill type for color coding */
export type KillColorType = 'friendly' | 'enemy' | 'suicide' | 'misc';

/** Weapon stat modifiers applied by attachments */
export interface AttachmentModifier {
  damage?: number;
  fireRate?: number;
  magazineCapacity?: number;
  reloadSpeed?: number;
  recoil?: number;
  accuracy?: number;
  range?: number;
  mobility?: number;
  sound?: number;
  /** Change to pellet/bullet spread (negative tightens). */
  spread?: number;
}

/** An attachment definition */
export interface AttachmentDef {
  id: AttachmentId;
  name: string;
  slot: AttachmentSlot;
  weaponTypes: WeaponType[];
  modifiers: AttachmentModifier;
  description: string;
  rarity?: WeaponRarity;
}

/** Weapon type string */
export type WeaponType = 'pistol' | 'rifle' | 'shotgun' | 'smg' | 'sniper' | 'bow' | 'melee' | 'explosive' | 'turret';

/** Attachment slot type */
export type AttachmentSlot =
  | 'muzzle'
  | 'barrel'
  | 'sight'
  | 'scope'
  | 'grip'
  | 'stock'
  | 'magazine'
  | 'laser'
  | 'underbarrel';

/** Base weapon definition shared across all weapon types */
export interface WeaponDef {
  id: WeaponTypeId;
  name: string;
  type: WeaponType;
  damage: number;
  fireRate: number; // shots per second
  magazineCapacity: number;
  reloadTime: number; // seconds
  range: number; // effective range in game units
  spread: number; // base bullet spread in radians
  recoil: number; // base recoil magnitude
  accuracy: number; // base accuracy (0-1, 1 is perfect)
  mobility: number; // movement speed multiplier when equipped (0-1)
  soundVolume: number; // 0-1 base sound volume
  fireMode: FireMode;
  damageType: DamageType;
  rarity: WeaponRarity;
  attachments: AttachmentSlot[];
  stats: Record<string, number>;
}

/** Active weapon state on the player */
export interface WeaponStateNew {
  typeId: WeaponTypeId;
  ammoInMagazine: number;
  reserveAmmo: number;
  isReloading: boolean;
  reloadProgress: number;
  lastFiredAt: number;
  recoilCurrent: number;
  activeAttachments: Map<AttachmentSlot, AttachmentId>;
  modifiers: AttachmentModifier;
  isHolstered: boolean;
  equippedOrder: number;
}

/** Magazine state */
export interface MagazineState {
  capacity: number;
  currentAmmo: number;
  reserveAmmo: number;
  ammoTypeId: string;
  swapProgress: number;
  isSwapping: boolean;
}

/** Combo state */
export interface ComboState {
  count: number;
  startTime: number;
  windowMs: number;
  lastHitTime: number;
  isActive: boolean;
}

/** Kill count state */
export interface KillCountState {
  totalKills: number;
  weaponKills: Map<WeaponTypeId, number>;
  headshotKills: number;
  meleeKills: number;
  explosiveKills: number;
  lastKillAt: number;
}

/** Killstreak state */
export interface KillstreakState {
  currentStreak: number;
  maxStreak: number;
  multiplier: number;
  lastKillAt: number;
  streakWindowMs: number;
  thresholds: Map<number, { multiplier: number; reward: number }>;
}

/** Kill XP state */
export interface KillXpState {
  weaponXp: Map<WeaponTypeId, number>;
  totalXp: number;
  weaponLevels: Map<WeaponTypeId, number>;
  xpPerKill: Map<WeaponTypeId, number>;
  levelThresholds: number[];
  lastAwardAt: number;
}

/** Killfeed entry */
export interface KillfeedEntry {
  id: string;
  attacker: string;
  victim: string;
  weaponType: string;
  killType: KillfeedKillType;
  isHeadshot: boolean;
  text: string;
  icon: string;
  color: string;
  createdAt: number;
  expiresAt: number;
}

/** Killfeed text configuration */
export interface KillfeedTextConfig {
  defaultText: string;
  headshotText: string;
  meleeText: string;
  explosiveText: string;
  arrowText: string;
  colors: Record<string, string>;
  icons: Record<string, string>;
}

/** Ballistics result from a shot */
export interface BallisticsResult {
  hit: boolean;
  distance: number;
  damage: number;
  bulletDrop: number;
  windDrift: number;
  ricochet: boolean;
  ricochetNormal?: { x: number; y: number; z: number };
  penetrationLevel: number;
  finalSpread: number;
}

/** Turret deployment state */
export interface TurretDeployState {
  deployed: boolean;
  position: { x: number; y: number };
  target?: string;
  health: number;
  maxHealth: number;
  lastFiredAt: number;
  ammoInMagazine: number;
  fireRate: number;
  owner: string;
}

/** Bow draw state */
export interface BowDrawState {
  drawn: boolean;
  drawPower: number;
  drawStartTime: number;
  maxDrawTime: number;
}

/** Explosion state */
export interface ExplosionState {
  position: { x: number; y: number; z: number };
  blastRadius: number;
  maxDamage: number;
  falloffRate: number;
  active: boolean;
  createdAt: number;
  duration: number;
  effectType: 'normal' | 'smoke' | 'fire';
}

/** Melee swing state */
export interface MeleeSwingState {
  active: boolean;
  progress: number;
  swingType: 'light' | 'heavy' | 'combo';
  comboIndex: number;
  comboWindowMs: number;
  lastComboAt: number;
  damage: number;
  range: number;
}

/** Weapon switch state */
export interface WeaponSwitchState {
  isSwitching: boolean;
  switchProgress: number;
  switchTime: number;
  fromWeapon: WeaponTypeId | null;
  toWeapon: WeaponTypeId | null;
}

/** Reload state (new) */
export interface ReloadStateNew {
  isReloading: boolean;
  progress: number;
  startTime: number;
  duration: number;
  magazineBeforeReload: number;
  ammoUsed: number;
  canInterrupt: boolean;
}
