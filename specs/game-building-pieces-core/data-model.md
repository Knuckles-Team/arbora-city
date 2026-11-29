# GAME-BUILDING-PIECES-CORE — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-BUILDING-PIECES-CORE-R001` record type belongs in `src/game/building/pieces-core/define-piece-type.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-BUILDING-PIECES-CORE-R002` record type belongs in `src/game/building/pieces-core/register-connection-points.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-BUILDING-PIECES-CORE-R003` record type belongs in `src/game/building/pieces-core/set-piece-dimensions.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-BUILDING-PIECES-CORE-R004` record type belongs in `src/game/building/pieces-core/mark-structural-support.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-BUILDING-PIECES-CORE-R005` record type belongs in `src/game/building/pieces-core/set-utility-port.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-BUILDING-PIECES-CORE-R006` record type belongs in `src/game/building/pieces-core/set-weatherproof-flag.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/building/pieces-core/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
