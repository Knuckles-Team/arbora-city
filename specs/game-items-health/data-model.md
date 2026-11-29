# GAME-ITEMS-HEALTH — Data model

Types this spec's rows add or use, by the file that owns them.

- `ItemId` (type) in `src/game/items/items/types.ts`.
- `ItemInstanceId` (type) in `src/game/items/items/types.ts`.
- `ItemDefinition` (interface) in `src/game/items/items/types.ts`.
- `ItemCategory` (type) in `src/game/items/items/types.ts`.
- `ItemRarity` (type) in `src/game/items/items/types.ts`.
- `InventoryItem` (interface) in `src/game/items/items/types.ts`.
- `AmmoDefinition` (interface) in `src/game/items/items/types.ts`.
- `AmmoType` (type) in `src/game/items/items/types.ts`.
- `ConsumableDefinition` (interface) in `src/game/items/items/types.ts`.
- `HealthItemDefinition` (interface) in `src/game/items/items/types.ts`.
- `KeyDefinition` (interface) in `src/game/items/items/types.ts`.
- `MapDefinition` (interface) in `src/game/items/items/types.ts`.
- `EquipSlot` (interface) in `src/game/items/items/types.ts`.
- `StackDisplay` (interface) in `src/game/items/items/types.ts`.
- `TradeOffer` (interface) in `src/game/items/items/types.ts`.
- `UseAnimation` (interface) in `src/game/items/items/types.ts`.
- `ItemCooldown` (interface) in `src/game/items/items/types.ts`.
- `FlashlightState` (interface) in `src/game/items/items/types.ts`.
- `DestroyConfirmation` (interface) in `src/game/items/items/types.ts`.
- `PlayerPosition` (interface) in `src/game/items/items/types.ts`.
- `MapMarker` (interface) in `src/game/items/items/types.ts`.
- `SearchResult` (interface) in `src/game/items/items/types.ts`.
- `HealthUseResult` (interface) in `src/game/items/items/health/use.ts`.
- `RegenConfig` (interface) in `src/game/items/items/health/regen.ts`.
- `HealthHudDisplay` (interface) in `src/game/items/items/health/hud.ts`.
- `CapResult` (interface) in `src/game/items/items/health/cap.ts`.
- Every record is plain data owned by `src/game/items/items/health/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
