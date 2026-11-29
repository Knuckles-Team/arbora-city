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

export { PickupResult, pickupAmmo } from './ammo-pickup.js';

export { consumeAmmo, ConsumeResult } from './ammo-consume.js';

export { AmmoCountResult, getAmmoCount, hasEnoughAmmo } from './ammo-count.js';

export { AmmoHUDDisplay, buildAmmoHUD, hideAmmoHUD, formatAmmoText } from './ammo-hud.js';

// Health (GAME-ITEMS-HEALTH)
export { HealthUseResult, useHealthItem } from './health/use.js';

export {
  RegenConfig,
  getDefaultRegenConfig,
  applyRegen,
  buildRegenSchedule,
  estimateRegenTime,
} from './health/regen.js';

export { HealthHudDisplay, buildHealthHud, formatHealthText, toggleHealthHud } from './health/hud.js';

export { CapResult, clampHealth, applyHealClamped, applyDamageClamped, isAtMaxHealth, isCritical } from './health/cap.js';

// Consumables (GAME-ITEMS-CONSUMABLES)
export { BuffState, ConsumableUseResult, useConsumable, stackBuff, getActiveBuffs, tickBuffs } from './consumables/use.js';

export {
  DurationTickResult,
  tickDurations,
  getLongestDuration,
  getShortestDuration,
  expiringSoon,
} from './consumables/duration.js';

export { BuffEndResult, endBuff, endAllExpired, clearAllBuffs } from './consumables/end.js';

export {
  StackCheckResult,
  StackApplyResult,
  canStack,
  applyStack,
  getStackedValue,
  getStackStatus,
  getTotalStacks,
} from './consumables/stack.js';

// Keys (GAME-ITEMS-KEYS)
export { KeyPickupResult, pickupKey, hasAnyKey, listKeys } from './keys/pickup.js';

export { KeyUseResult, useKey } from './keys/use.js';

export {
  DoorState,
  UnlockDoorResult,
  unlockDoor,
  lockDoor,
  isDoorLocked,
  listDoors,
} from './keys/unlock.js';

export { checkKeyCompatibility, canOpenAny, getOpenableDoors } from './keys/check.js';

export { KeyHudDisplay, buildKeyHud, isKeyFragile, formatKeyText, toggleKeyHud } from './keys/hud.js';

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
  MapViewState,
  openMap,
  isMapOpen,
  zoomIn,
  zoomOut,
  rotateMap,
} from './maps/open.js';

export { worldToMapCoords, updatePlayerOnMap, isInMapBounds, mapDistance } from './maps/player.js';

export { addMarker, removeMarker, toggleMarkerVisibility, listVisibleMarkers, addWaypoint } from './maps/marker.js';

export { ItemMapIcon, showItemOnMap, hidePickedUpItem, listItemIcons } from './maps/items.js';

export { closeMap, closeAndClearMap, tryCloseMap } from './maps/close.js';

// Flashlight (GAME-ITEMS-FLASHLIGHT)
export {
  ToggleResult,
  toggleFlashlight,
  forceOn,
  forceOff,
  getBatteryPercent,
  canUse,
} from './flashlight/toggle.js';

export { LightSource, createFlashlightLight, updateLight, isLightActive, getVisibilityRadius } from './flashlight/light.js';

export {
  BatteryDrainResult,
  drainBattery,
  secondsRemaining,
  minutesRemaining,
  isBatteryLow,
} from './flashlight/drain.js';

export { RechargeResult, rechargeBattery, instantRecharge, isFullyCharged } from './flashlight/recharge.js';

// Use Animation (GAME-ITEMS-USE-ANIM)
export { AnimationState, triggerAnimation, tickAnimation, canCancel, getProgress } from './use-anim/trigger.js';

export { CancelResult, cancelAnimation, forceCancel, isFinished } from './use-anim/cancel.js';

// Cooldown (GAME-ITEMS-COOLDOWN)
export {
  CooldownDisplay,
  buildCooldownDisplay,
  formatTime,
  tickCooldown,
  isCooldownReady,
  toggleCooldownVisibility,
  CooldownState,
  tickCooldownForDisplay,
} from './cooldown/display.js';

export {
  InterruptResult,
  interruptOnDamage,
  resetCooldown,
  setCooldown,
} from './cooldown/interrupt.js';

// Stack Display (GAME-ITEMS-STACK-DISPLAY)
export {
  StackPositionResult,
  calculatePosition,
  shouldWarn,
  formatStackCount,
  buildStackDisplay,
} from './stack-display/position.js';

export {
  OverflowWarning,
  checkOverflow,
  clampStack,
  buildWarningDisplay,
} from './stack-display/warn.js';

// Destroy (GAME-ITEMS-DESTROY)
export { DestroyResult, destroyItem, destroyAllOfType } from './destroy/destroy.js';

export {
  DestroyConfirmationState,
  createDestroyConfirmation,
  confirmDestroy,
  dismissDestroy,
  isDestroyPending,
  wasDestroyConfirmed,
} from './destroy/confirm.js';

export {
  DestroyEffect,
  PlayEffectResult,
  registerEffect,
  playDestroyEffect,
  tickEffect,
  isEffectPlaying,
} from './destroy/effect.js';

// Trade (GAME-ITEMS-TRADE)
export {
  TradeSession,
  InitiateTradeResult,
  initiateTrade,
  isTradeValid,
  addOfferItem,
  addRequestItem,
  cancelTrade,
} from './trade/initiate.js';

export {
  TradeConfirmResult,
  confirmTrade,
  bothConfirmed,
  eitherConfirmed,
} from './trade/confirm.js';

export {
  TradeCompletionResult,
  completeTrade,
  rollbackTrade,
} from './trade/complete.js';

// Equip Slot (GAME-ITEMS-EQUIP-SLOT)
export { switchSlot, getEquippedItem, listEquippedItems } from './equip-slot/switch.js';

export { Validation, validateSlot, isSlotOccupied, isSlotAvailable } from './equip-slot/validate.js';

// Unstack (GAME-ITEMS-UNSTACK)
export { SplitResult, splitStack, getMaxSplit, splitHalf, LookupItemDefinition } from './unstack/split.js';

export {
  SplitConfirmState,
  ConfirmSplitResult,
  createSplitConfirmation,
  confirmSplit,
  dismissSplit,
  isSplitPending,
  wasSplitConfirmed,
} from './unstack/confirm.js';

export { RemoveResult, removePartialStack, removeAfterSplit } from './unstack/remove.js';

// Search (GAME-ITEMS-SEARCH)
export {
  SearchResult,
  SearchConfig,
  searchByName,
  searchDefinitionsByName,
} from './search/name.js';

export {
  searchByCategory,
  searchByCategories,
  searchByRarity,
  searchByStackability,
} from './search/type.js';

export { DisplayResults, formatResults, formatResultText, formatResultsText, groupByCategory } from './search/results.js';
