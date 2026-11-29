# GAME-VEHICLES-EMERGENCY — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-VEHICLES-EMERGENCY-R001` record type belongs in `src/game/vehicles/define.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-VEHICLES-EMERGENCY-R002` record type belongs in `src/game/vehicles/siren.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-VEHICLES-EMERGENCY-R003` record type belongs in `src/game/vehicles/deploy.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-VEHICLES-EMERGENCY-R004` record type belongs in `src/game/vehicles/pursue.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-VEHICLES-EMERGENCY-R005` record type belongs in `src/game/vehicles/block.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/vehicles/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
