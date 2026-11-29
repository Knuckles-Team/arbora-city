# GAME-ENVIRONMENT-DEBRIS — Data model

Types this spec's rows add or use, by the file that owns them.

- `DebrisTypeConfig` (interface) in `src/game/environment/debris/define.ts`.
- `DebrisTypeRegistry` (class) in `src/game/environment/debris/define.ts`.
- `DebrisPlacer` (class) in `src/game/environment/debris/place.ts`.
- `DebrisInteractionResult` (interface) in `src/game/environment/debris/interact.ts`.
- Every record is plain data owned by `src/game/environment/debris/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
