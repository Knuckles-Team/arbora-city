# GAME-VEHICLES-HELI — Data model

Types this spec's rows add or use, by the file that owns them.

- `HeliDefinition` (class) in `src/game/vehicles/vehicles/helicopters/define.ts`.
- `HeliType` (interface) in `src/game/vehicles/vehicles/helicopters/define.ts`.
- `HeliEnterSystem` (class) in `src/game/vehicles/vehicles/helicopters/enter.ts`.
- `HeliTakeoffSystem` (class) in `src/game/vehicles/vehicles/helicopters/takeoff.ts`.
- `HeliLandSystem` (class) in `src/game/vehicles/vehicles/helicopters/land.ts`.
- `HeliRotateSystem` (class) in `src/game/vehicles/vehicles/helicopters/rotate.ts`.
- `WeaponImpact` (interface) in `src/game/vehicles/vehicles/helicopters/fire.ts`.
- `HeliWeaponsSystem` (class) in `src/game/vehicles/vehicles/helicopters/fire.ts`.
- Every record is plain data owned by `src/game/vehicles/vehicles/helicopters/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
