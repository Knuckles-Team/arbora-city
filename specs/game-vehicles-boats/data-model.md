# GAME-VEHICLES-BOATS — Data model

Types this spec's rows add or use, by the file that owns them.

- `BoatDefinition` (class) in `src/game/vehicles/vehicles/boats/define.ts`.
- `BoatType` (interface) in `src/game/vehicles/vehicles/boats/define.ts`.
- `BoatEnterSystem` (class) in `src/game/vehicles/vehicles/boats/enter.ts`.
- `BoatExitSystem` (class) in `src/game/vehicles/vehicles/boats/exit.ts`.
- `BoatSteerSystem` (class) in `src/game/vehicles/vehicles/boats/steer.ts`.
- `BoatThrottleSystem` (class) in `src/game/vehicles/vehicles/boats/throttle.ts`.
- `WaterResistanceSystem` (class) in `src/game/vehicles/vehicles/boats/resistance.ts`.
- `BoatPassengerSystem` (class) in `src/game/vehicles/vehicles/boats/passengers.ts`.
- `BoatCollisionSystem` (class) in `src/game/vehicles/vehicles/boats/collision.ts`.
- Every record is plain data owned by `src/game/vehicles/vehicles/boats/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
