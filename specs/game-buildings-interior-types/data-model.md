# GAME-BUILDINGS-INTERIOR-TYPES — Data model

Types this spec's rows add or use, by the file that owns them.

- `InteriorRoomType` (type) in `src/game/buildings/interior-types.ts`.
- `RoomTypeDefinition` (interface) in `src/game/buildings/interior-types.ts`.
- `RoomConnection` (interface) in `src/game/buildings/interior-types.ts`.
- `RoomFurnishingConfig` (interface) in `src/game/buildings/interior-types.ts`.
- `RoomInteractiveConfig` (interface) in `src/game/buildings/interior-types.ts`.
- Every record is plain data owned by `src/game/buildings/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
