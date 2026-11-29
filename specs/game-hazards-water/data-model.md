# GAME-HAZARDS-WATER — Data model

Types this spec's rows add or use, by the file that owns them.

- `WaterZoneType` (type) in `src/game/hazards/water/water.ts`.
- `WaterZone` (interface) in `src/game/hazards/water/water.ts`.
- `DrowningState` (interface) in `src/game/hazards/water/water.ts`.
- `SwimExhaustion` (interface) in `src/game/hazards/water/water.ts`.
- `WaterHazardManager` (class) in `src/game/hazards/water/water.ts`.
- Every record is plain data owned by `src/game/hazards/water/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
