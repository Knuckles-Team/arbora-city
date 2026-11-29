# GAME-PLANET-TYPE-VOLCANIC — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-PLANET-TYPE-VOLCANIC-R001` record type belongs in `src/game/planet/type-volcanic/define-volcanic-world.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-VOLCANIC-R002` record type belongs in `src/game/planet/type-volcanic/set-volcanic-world.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-VOLCANIC-R003` record type belongs in `src/game/planet/type-volcanic/set-volcanic-world.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-VOLCANIC-R004` record type belongs in `src/game/planet/type-volcanic/generate-volcanic-world.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-VOLCANIC-R005` record type belongs in `src/game/planet/type-volcanic/set-volcanic-world.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-VOLCANIC-R006` record type belongs in `src/game/planet/type-volcanic/set-volcanic-world.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/planet/type-volcanic/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
