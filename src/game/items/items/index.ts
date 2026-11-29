// GAME-ITEMS — Items module entry point
// spec: GAME-ITEMS-AMMO, GAME-ITEMS-HEALTH, GAME-ITEMS-CONSUMABLES, GAME-ITEMS-KEYS,
// GAME-ITEMS-MAPS, GAME-ITEMS-FLASHLIGHT, GAME-ITEMS-USE-ANIM, GAME-ITEMS-COOLDOWN,
// GAME-ITEMS-STACK-DISPLAY, GAME-ITEMS-DESTROY, GAME-ITEMS-TRADE, GAME-ITEMS-EQUIP-SLOT,
// GAME-ITEMS-UNSTACK, GAME-ITEMS-SEARCH

// Shared types
export * from './types.js';

// Ammo (GAME-ITEMS-AMMO)
export {
  defineAmmo,
  getAmmoDefinition,
  isAmmoCompatible,
  listAmmoTypes,
  getAmmoTypes,
  removeAmmoDefinition,
} from './ammo.js';

export { type PickupResult, pickupAmmo } from './ammo-pickup.js';

export { consumeAmmo, type ConsumeResult } from './ammo-consume.js';

export { type AmmoCountResult, getAmmoCount, hasEnoughAmmo } from './ammo-count.js';

export { type AmmoHUDDisplay, buildAmmoHUD, hideAmmoHUD, formatAmmoText } from './ammo-hud.js';

// Health (GAME-ITEMS-HEALTH)
export { type HealthUseResult, useHealthItem } from './health/use.js';

export {
  type RegenConfig,
  getDefaultRegenConfig,
  applyRegen,
  buildRegenSchedule,
  estimateRegenTime,
} from './health/regen.js';

export { type HealthHudDisplay, buildHealthHud, formatHealthText, toggleHealthHud } from './health/hud.js';

export { type CapResult, clampHealth, applyHealClamped, applyDamageClamped, isAtMaxHealth, isCritical } from './health/cap.js';

// Consumables (GAME-ITEMS-CONSUMABLES)
export { type BuffState, type ConsumableUseResult, useConsumable, stackBuff, getActiveBuffs, tickBuffs } from './consumables/use.js';

export {
  type DurationTickResult,
  tickDurations,
  getLongestDuration,
  getShortestDuration,
  expiringSoon,
} from './consumables/duration.js';

export { type BuffEndResult, endBuff, endAllExpired, clearAllBuffs } from './consumables/end.js';

export {
  type StackCheckResult,
  type StackApplyResult,
  canStack,
  applyStack,
  getStackedValue,
  getStackStatus,
  getTotalStacks,
} from './consumables/stack.js';

// Keys (GAME-ITEMS-KEYS)
export { type KeyPickupResult, pickupKey, hasAnyKey, listKeys } from './keys/pickup.js';

export { type KeyUseResult, useKey } from './keys/use.js';

export {
  type DoorState,
  type UnlockDoorResult,
  unlockDoor,
  lockDoor,
  isDoorLocked,
  listDoors,
} from './keys/unlock.js';

export { checkKeyCompatibility, canOpenAny, getOpenableDoors } from './keys/check.js';

export { type KeyHudDisplay, buildKeyHud, isKeyFragile, formatKeyText, toggleKeyHud } from './keys/hud.js';

// Maps (GAME-ITEMS-MAPS)
export {
  defineMap,
  getMapDefinition,
  listMaps,
  mapShowsEnemies,
  getMapsForArea,
  getMapsByDetailLevel,
} from './maps/define.js';

export {
  type MapViewState,
  openMap,
  isMapOpen,
  zoomIn,
  zoomOut,
  rotateMap,
} from './maps/open.js';

export { worldToMapCoords, updatePlayerOnMap, isInMapBounds, mapDistance } from './maps/player.js';

export { addMarker, removeMarker, toggleMarkerVisibility, listVisibleMarkers, addWaypoint } from './maps/marker.js';

export { type ItemMapIcon, showItemOnMap, hidePickedUpItem, listItemIcons } from './maps/items.js';

export { closeMap, closeAndClearMap, tryCloseMap } from './maps/close.js';

// Flashlight (GAME-ITEMS-FLASHLIGHT)
export {
  type ToggleResult,
  toggleFlashlight,
  forceOn,
  forceOff,
  getBatteryPercent,
  canUse,
} from './flashlight/toggle.js';

export { type LightSource, createFlashlightLight, updateLight, isLightActive, getVisibilityRadius } from './flashlight/light.js';

export {
  type BatteryDrainResult,
  drainBattery,
  secondsRemaining,
  minutesRemaining,
  isBatteryLow,
} from './flashlight/drain.js';

export { type RechargeResult, rechargeBattery, instantRecharge, isFullyCharged } from './flashlight/recharge.js';

// Use Animation (GAME-ITEMS-USE-ANIM)
export { type AnimationState, triggerAnimation, tickAnimation, canCancel, getProgress } from './use-anim/trigger.js';

export { type CancelResult, cancelAnimation, forceCancel, isFinished } from './use-anim/cancel.js';

// Cooldown (GAME-ITEMS-COOLDOWN)
export {
  type CooldownDisplay,
  buildCooldownDisplay,
  formatTime,
  tickCooldown,
  isCooldownReady,
  toggleCooldownVisibility,
  type CooldownState,
  tickCooldownForDisplay,
} from './cooldown/display.js';

export {
  type InterruptResult,
  interruptOnDamage,
  resetCooldown,
  setCooldown,
} from './cooldown/interrupt.js';

// Stack Display (GAME-ITEMS-STACK-DISPLAY)
export {
  type StackPositionResult,
  calculatePosition,
  shouldWarn,
  formatStackCount,
  buildStackDisplay,
} from './stack-display/position.js';

export {
  type OverflowWarning,
  checkOverflow,
  clampStack,
  buildWarningDisplay,
} from './stack-display/warn.js';

// Destroy (GAME-ITEMS-DESTROY)
export { type DestroyResult, destroyItem, destroyAllOfType } from './destroy/destroy.js';

export {
  type DestroyConfirmationState,
  createDestroyConfirmation,
  confirmDestroy,
  dismissDestroy,
  isDestroyPending,
  wasDestroyConfirmed,
} from './destroy/confirm.js';

export {
  type DestroyEffect,
  type PlayEffectResult,
  registerEffect,
  playDestroyEffect,
  tickEffect,
  isEffectPlaying,
} from './destroy/effect.js';

// Trade (GAME-ITEMS-TRADE)
export {
  type TradeSession,
  type InitiateTradeResult,
  initiateTrade,
  isTradeValid,
  addOfferItem,
  addRequestItem,
  cancelTrade,
} from './trade/initiate.js';

export {
  type TradeConfirmResult,
  confirmTrade,
  bothConfirmed,
  eitherConfirmed,
} from './trade/confirm.js';

export {
  type TradeCompletionResult,
  completeTrade,
  rollbackTrade,
} from './trade/complete.js';

// Equip Slot (GAME-ITEMS-EQUIP-SLOT)
export { switchSlot, getEquippedItem, listEquippedItems } from './equip-slot/switch.js';

export { type Validation, validateSlot, isSlotOccupied, isSlotAvailable } from './equip-slot/validate.js';

// Unstack (GAME-ITEMS-UNSTACK)
export { type SplitResult, splitStack, getMaxSplit, splitHalf, type LookupItemDefinition } from './unstack/split.js';

export {
  type SplitConfirmState,
  type ConfirmSplitResult,
  createSplitConfirmation,
  confirmSplit,
  dismissSplit,
  isSplitPending,
  wasSplitConfirmed,
} from './unstack/confirm.js';

export { type RemoveResult, removePartialStack, removeAfterSplit } from './unstack/remove.js';

// Search (GAME-ITEMS-SEARCH)
export {
  type SearchResult,
  type SearchConfig,
  searchByName,
  searchDefinitionsByName,
} from './search/name.js';

export {
  searchByCategory,
  searchByCategories,
  searchByRarity,
  searchByStackability,
} from './search/type.js';

export { type DisplayResults, formatResults, formatResultText, formatResultsText, groupByCategory } from './search/results.js';
