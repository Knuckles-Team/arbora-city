# GAME-PLANET-TYPE-ROCKY — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-PLANET-TYPE-ROCKY-R001` record type belongs in `src/game/planet/type-rocky/define-rocky-planet.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-ROCKY-R002` record type belongs in `src/game/planet/type-rocky/set-rocky-atmosphere.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-ROCKY-R003` record type belongs in `src/game/planet/type-rocky/set-rocky-gravity.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-ROCKY-R004` record type belongs in `src/game/planet/type-rocky/generate-rocky-topography.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-ROCKY-R005` record type belongs in `src/game/planet/type-rocky/set-rocky-resources.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-PLANET-TYPE-ROCKY-R006` record type belongs in `src/game/planet/type-rocky/set-rocky-habitability.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/planet/type-rocky/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
