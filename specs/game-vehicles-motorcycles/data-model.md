# GAME-VEHICLES-MOTO — Data model

Types this spec's rows add or use, by the file that owns them.

- `MotoDefinition` (class) in `src/game/vehicles/vehicles/motorcycles/define.ts`.
- `MotoType` (interface) in `src/game/vehicles/vehicles/motorcycles/define.ts`.
- `MotoEnterSystem` (class) in `src/game/vehicles/vehicles/motorcycles/enter.ts`.
- `MotoLeanSystem` (class) in `src/game/vehicles/vehicles/motorcycles/lean.ts`.
- `MotoWheelieSystem` (class) in `src/game/vehicles/vehicles/motorcycles/wheelie.ts`.
- Every record is plain data owned by `src/game/vehicles/vehicles/motorcycles/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
