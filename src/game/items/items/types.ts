// GAME-ITEMS-AMMO-R001
// GAME-ITEMS-CONSUMABLES-R001
// GAME-ITEMS-HEALTH-R001
// GAME-ITEMS-KEYS-R001
// GAME-ITEMS-MAPS-R001
// Shared type definitions for the items system.

/** Unique identifier for an item. */
export type ItemId = string;

/** Unique identifier for an item instance in inventory. */
export type ItemInstanceId = string;

/** Base item definition. */
export interface ItemDefinition {
  id: ItemId;
  name: string;
  description: string;
  category: ItemCategory;
  stackable: boolean;
  stackSize: number;
  maxDurability: number;
  icon: string;
  rarity: ItemRarity;
}

/** Category of an item. */
export type ItemCategory =
  | 'weapon'
  | 'ammo'
  | 'consumable'
  | 'health'
  | 'key'
  | 'map'
  | 'tool'
  | 'quest'
  | 'misc';

/** Item rarity level. */
export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

/** An item in the player's inventory (stackable or single). */
export interface InventoryItem {
  instanceId: ItemInstanceId;
  definitionId: ItemId;
  quantity: number; // for stackable items
  durability: number;
  customData: Record<string, unknown>;
  equipped: boolean;
  slotType: string | null;
}

/** Ammunition item definition. */
export interface AmmoDefinition extends ItemDefinition {
  category: 'ammo';
  ammoType: AmmoType;
  compatibleWeapons: ItemId[];
  damagePerShot: number;
}

/** Type of ammunition. */
export type AmmoType =
  | 'pistol'
  | 'smg'
  | 'rifle'
  | 'shotgun'
  | 'sniper'
  | 'rocket'
  | 'smoke'
  | 'flechette';

/** Consumable item definition. */
export interface ConsumableDefinition extends ItemDefinition {
  category: 'consumable';
  effectId: string | null;
  effectDuration: number;
  effectValue: number;
  useAnimation?: string;
  canStack: boolean;
}

/** Health item definition. */
export interface HealthItemDefinition extends ItemDefinition {
  category: 'health';
  healAmount: number;
  healType: 'instant' | 'overTime';
  healPerSecond?: number;
  healDuration?: number;
  maxHealCap: number;
}

/** Key item definition. */
export interface KeyDefinition extends ItemDefinition {
  category: 'key';
  doorIds: string[]; // doors this key can open
  isMasterKey: boolean;
  durability: number;
  breaksOnUse: boolean;
}

/** Map item definition. */
export interface MapDefinition extends ItemDefinition {
  category: 'map';
  areaId: string;
  detailLevel: number; // 1-3
  showsEnemies: boolean;
  showsItems: boolean;
  showsObjectives: boolean;
}

/** Equipment slot for items. */
export interface EquipSlot {
  slotType: string;
  itemId: ItemId | null;
  compatibleTypes: ItemCategory[];
  priority: number; // 0 = highest priority
}

/** Stack display configuration. */
export interface StackDisplay {
  itemId: ItemId;
  quantity: number;
  position: { x: number; y: number };
  overflowWarning: boolean;
  fontSize: number;
  color: string;
}

/** Trade offer between players. */
export interface TradeOffer {
  offererId: string;
  receiverId: string;
  offerItems: ItemInstanceId[];
  requestItems: ItemInstanceId[];
  confirmed: boolean;
  accepted: boolean;
  expiresAt: number;
}

/** Animation for item use. */
export interface UseAnimation {
  animationId: string;
  itemId: ItemId;
  duration: number; // seconds
  canCancel: boolean;
  cancelableAt: number; // fraction of animation where cancel is possible
  onTrigger?: string;
  onCancel?: string;
}

/** Cooldown state for item use. */
export interface ItemCooldown {
  itemId: ItemId;
  duration: number; // seconds
  startTime: number;
  remaining: number;
  interrupted: boolean;
  interruptible: boolean;
}

/** Flashlight state. */
export interface FlashlightState {
  itemId: ItemId;
  isOn: boolean;
  battery: number; // 0-100
  drainRate: number; // per second
  rechargeRate: number; // per second when off
  lightRadius: number;
}

/** Destruction confirmation state. */
export interface DestroyConfirmation {
  itemId: ItemId;
  instanceId: ItemInstanceId;
  quantity: number;
  confirmed: boolean;
  effectPlayed: boolean;
  destroyed: boolean;
}

/** Player position for map display. */
export interface PlayerPosition {
  x: number;
  y: number;
  heading: number; // degrees
}

/** Map marker on the HUD. */
export interface MapMarker {
  id: string;
  position: { x: number; y: number };
  icon: string;
  label: string;
  visible: boolean;
}

/** Search result for an item. */
export interface SearchResult {
  item: InventoryItem;
  definition: ItemDefinition;
  relevance: number;
}
