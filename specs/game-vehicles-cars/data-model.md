# GAME-VEHICLES-CARS — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-VEHICLES-CARS-R001` record type belongs in `src/game/vehicles/define.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-VEHICLES-CARS-R002` record type belongs in `src/game/vehicles/enter.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-VEHICLES-CARS-R003` record type belongs in `src/game/vehicles/drive.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-VEHICLES-CARS-R004` record type belongs in `src/game/vehicles/steer.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-VEHICLES-CARS-R005` record type belongs in `src/game/vehicles/collision.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-VEHICLES-CARS-R006` record type belongs in `src/game/vehicles/crash.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/vehicles/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
