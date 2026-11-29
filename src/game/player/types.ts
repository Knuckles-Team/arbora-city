// <SPEC-ID>-R000

/** Unique identifier for a player */
export type PlayerId = string;

/** A valid name that follows the game's name policy */
export type PlayerName = string;

/** An avatar color in hex format */
export type AvatarColor = string;

/** An avatar part identifier */
export type AvatarPart = string;

/** Equipment slot type identifier */
export type EquipmentSlotType = string;

/** An item identifier */
export type ItemId = string;

/** A stat name key */
export type StatKey = string;

/** A stat value (integer or float) */
export type StatValue = number;

/** Direction the player is facing in degrees (0-360) */
export type FacingDirection = number;

/** A coordinate on the 2D game map */
export interface Position {
  x: number;
  y: number;
}

/** Player profile data stored in memory */
export interface PlayerProfile {
  id: PlayerId;
  name: PlayerName;
  avatarColor: AvatarColor;
  avatarParts: AvatarPart[];
  bio: string;
  badgeId: string | null;
  blockedPlayers: PlayerId[];
  createdAt: number;
  updatedAt: number;
}

/** A stat entry in the player's statistics record */
export interface StatEntry {
  key: StatKey;
  value: StatValue;
}

/** Complete player statistics record */
export interface PlayerStatistics {
  playerId: PlayerId;
  stats: StatEntry[];
  playTimeSeconds: number;
  updatedAt: number;
}

/** An item in the player's inventory */
export interface InventoryItem {
  id: ItemId;
  slotIndex: number;
  equipped: boolean;
  quantity: number;
}

/** A piece of equipment assigned to a slot */
export interface EquippedItem {
  itemId: ItemId;
  slotType: EquipmentSlotType;
  compatible: boolean;
}

/** A loadout preset with equipment assignments */
export interface LoadoutPreset {
  id: string;
  name: string;
  equipment: Record<EquipmentSlotType, ItemId>;
}

/** Health regeneration state */
export interface HealthRegenState {
  ratePerSecond: number;
  paused: boolean;
  pausedUntil: number;
  lastUpdate: number;
}

/** A dodge roll in progress */
export interface DodgeState {
  active: boolean;
  invincible: boolean;
  cooldownRemaining: number;
  lastDodgeAt: number;
}

/** Stamina state for a player */
export interface StaminaState {
  current: number;
  maximum: number;
  regenerationRate: number;
  lastRegenAt: number;
}

/** An XP progression record */
export interface XpRecord {
  playerId: PlayerId;
  totalXp: number;
  level: number;
  levelHistory: number[];
  createdAt: number;
  updatedAt: number;
}
